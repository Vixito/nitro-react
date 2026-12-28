import { ILinkEventTracker, RoomObjectCategory } from '@nitrots/nitro-renderer';
import { Participant, RemoteParticipant, RemoteTrack, RemoteTrackPublication, Room, RoomEvent, Track } from 'livekit-client';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { FaMicrophone, FaMicrophoneSlash, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { AddEventLinkTracker, GetOwnRoomObject, GetRoomEngine, GetSessionDataManager, RemoveLinkEventTracker } from '../../../../api';
import { NitroCardContentView, NitroCardHeaderView, NitroCardView } from '../../../../common';
import { useRoom } from '../../../../hooks';
import { useIsMobile } from '../../../../hooks/mobile/useIsMobile';
import { isRoleplayMode } from '../../../roleplay/RoleplayService';
import { AvatarVoiceIndicator } from './AvatarVoiceIndicator';
import { PixelMicIcon } from './PixelMicIcon';
import './ProximityVoiceWidget.scss';

interface VoiceStatusResponse
{
    success: boolean;
    configured: boolean;
    roomId: number;
    roomEnabled: boolean;
    maxDistance: number;
    isRoomOwner: boolean;
    isStaff: boolean;
    isMutedInRoom: boolean;
    mutedUserIds: number[];
}

interface RemoteAudioPipeline
{
    userId: number;
    audioEl: HTMLAudioElement;
    source: MediaStreamAudioSourceNode;
    analyser: AnalyserNode;
    analyserBuf: Uint8Array;
    gain: GainNode;
    panner: StereoPannerNode | null;
}

interface LocalAudioMeter
{
    trackId: string;
    source: MediaStreamAudioSourceNode;
    analyser: AnalyserNode;
    analyserBuf: Uint8Array;
}

interface VoicePeerItem
{
    identity: string;
    userId: number;
    username: string;
    isSpeaking: boolean;
    isMicMuted: boolean;
    levelSteps: number;
    distanceTiles: number | null;
    inRange: boolean;
    isLocalMuted: boolean;
    isRoomMuted: boolean;
}

function measureAnalyserLevel(analyser: AnalyserNode, buf: Uint8Array): number
{
    try
    {
        analyser.getByteTimeDomainData(buf as any);
        let sumSq = 0;
        for(let i = 0; i < buf.length; i++)
        {
            const centered = (buf[i] - 128) / 128;
            sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / buf.length);
        return Math.min(1, Math.max(0, (rms - 0.012) * 5.8));
    }
    catch(_)
    {
        return 0;
    }
}

function levelToSteps(level: number): number
{
    if(level <= 0.02) return 0;
    return Math.min(8, Math.max(1, Math.round(level * 8)));
}

const PTT_STORAGE_KEY = 'habbten_voice_ptt_key';

const PTT_KEY_OPTIONS: { code: string; label: string }[] = [
    { code: 'F2', label: 'F2' },
    { code: 'F4', label: 'F4' },
    { code: 'AltLeft', label: 'Alt Izq.' },
    { code: 'ControlRight', label: 'Ctrl Der.' },
    { code: 'CapsLock', label: 'Bloq Mayús' }
];

function loadSavedPttKey(): string
{
    try
    {
        const saved = window.localStorage.getItem(PTT_STORAGE_KEY);
        if(saved && PTT_KEY_OPTIONS.some(opt => opt.code === saved)) return saved;
    }
    catch(_) {}
    return 'F2';
}

function getPttKeyLabel(code: string): string
{
    return PTT_KEY_OPTIONS.find(opt => opt.code === code)?.label || 'F2';
}

function formatFriendlyVoiceError(err: any): string
{
    const raw = String(err?.message || err || '').toLowerCase();
    if(!raw) return 'No se pudo conectar al chat de voz en este momento. Inténtalo de nuevo más tarde.';
    if(raw.includes('notallowed') || raw.includes('permission denied') || raw.includes('microphone') || raw.includes('audio'))
    {
        return 'No se pudo acceder a tu micrófono. Permite el uso del micrófono en tu navegador.';
    }
    if(raw.includes('notfound') || raw.includes('requested device not found'))
    {
        return 'No se detectó ningún micrófono disponible en tu dispositivo.';
    }
    if(raw.includes('invalid token') || raw.includes('unauthorized') || raw.includes('401') || raw.includes('403'))
    {
        return 'El servicio de voz no pudo validar tu acceso en este momento. Inténtalo más tarde.';
    }
    if(raw.includes('429') || raw.includes('quota') || raw.includes('limit'))
    {
        return 'El chat de voz alcanzó su capacidad temporal. Inténtalo nuevamente en unos minutos.';
    }
    if(raw.includes('signal') || raw.includes('network') || raw.includes('timeout') || raw.includes('fetch') || raw.includes('websocket') || raw.includes('ice'))
    {
        return 'No fue posible conectar con el servidor de voz. Comprueba tu conexión e inténtalo de nuevo.';
    }
    return 'No se pudo conectar al chat de voz en este momento. Inténtalo de nuevo más tarde.';
}

function parseUserIdFromIdentity(identity: string): number
{
    const m = /^user_(\d+)$/.exec(identity || '');
    return m ? Number.parseInt(m[1], 10) : 0;
}

function notifyParentVoiceState(payload: {
    inRoom: boolean;
    configured: boolean;
    roomEnabled: boolean;
    canManage: boolean;
    connected: boolean;
    speaking: boolean;
    micEnabled: boolean;
    localLevel: number;
    peerCount: number;
    expanded: boolean;
})
{
    try
    {
        if(window.parent && window.parent !== window)
        {
            window.parent.postMessage({ type: 'habbten-voice-state', ...payload }, '*');
        }
        window.dispatchEvent(new CustomEvent('habbten-voice-ui-state', { detail: payload }));
    }
    catch(_) {}
}

export const ProximityVoiceWidget: FC<{}> = () =>
{
    const { roomSession = null } = useRoom();
    const isMobile = useIsMobile();
    const rpMode = isRoleplayMode();
    const voiceModeParam = rpMode ? 'rp' : 'classic';
    const roomId = roomSession ? roomSession.roomId : 0;
    const hasParentTopBar = (typeof window !== 'undefined' && window.parent && window.parent !== window) && !rpMode;

    const [ status, setStatus ] = useState<VoiceStatusResponse | null>(null);
    const [ expanded, setExpanded ] = useState(false);
    const [ connecting, setConnecting ] = useState(false);
    const [ connected, setConnected ] = useState(false);
    const [ micEnabled, setMicEnabled ] = useState(false);
    const [ pttActive, setPttActive ] = useState(false);
    const [ errorMsg, setErrorMsg ] = useState('');
    const [ peers, setPeers ] = useState<VoicePeerItem[]>([]);
    const [ localMutedIds, setLocalMutedIds ] = useState<number[]>([]);
    const [ roomMutedIds, setRoomMutedIds ] = useState<number[]>([]);
    const [ maxDistance, setMaxDistance ] = useState(8);
    const [ savingSettings, setSavingSettings ] = useState(false);
    const [ pttKey, setPttKey ] = useState<string>(() => loadSavedPttKey());
    const [ localLevelSteps, setLocalLevelSteps ] = useState(0);

    const lkRoomRef = useRef<Room | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const pipelinesRef = useRef<Map<string, RemoteAudioPipeline>>(new Map());
    const localMeterRef = useRef<LocalAudioMeter | null>(null);
    const activeSpeakersRef = useRef<Set<string>>(new Set());
    const localMutedRef = useRef<Set<number>>(new Set());
    const roomMutedRef = useRef<Set<number>>(new Set());
    const maxDistanceRef = useRef<number>(8);
    const roomSessionRef = useRef(roomSession);
    const micEnabledRef = useRef(false);
    const connectedRef = useRef(false);
    const statusRef = useRef<VoiceStatusResponse | null>(null);
    const pttKeyRef = useRef<string>(pttKey);
    const pttActiveRef = useRef(false);

    useEffect(() => { roomSessionRef.current = roomSession; }, [ roomSession ]);
    useEffect(() => { localMutedRef.current = new Set(localMutedIds); }, [ localMutedIds ]);
    useEffect(() => { roomMutedRef.current = new Set(roomMutedIds); }, [ roomMutedIds ]);
    useEffect(() => { maxDistanceRef.current = maxDistance; }, [ maxDistance ]);
    useEffect(() => { micEnabledRef.current = micEnabled; }, [ micEnabled ]);
    useEffect(() => { connectedRef.current = connected; }, [ connected ]);
    useEffect(() => { statusRef.current = status; }, [ status ]);
    useEffect(() => { pttKeyRef.current = pttKey; }, [ pttKey ]);
    useEffect(() => { pttActiveRef.current = pttActive; }, [ pttActive ]);

    const updatePttKey = (nextCode: string) =>
    {
        if(!PTT_KEY_OPTIONS.some(opt => opt.code === nextCode)) return;
        setPttKey(nextCode);
        try { window.localStorage.setItem(PTT_STORAGE_KEY, nextCode); } catch(_) {}
    };

    const detachLocalMeter = useCallback(() =>
    {
        const meter = localMeterRef.current;
        localMeterRef.current = null;
        if(!meter) return;
        try
        {
            meter.source.disconnect();
            meter.analyser.disconnect();
        }
        catch(_) {}
    }, []);

    const detachPipeline = useCallback((identity: string) =>
    {
        const pipe = pipelinesRef.current.get(identity);
        if(!pipe) return;
        try
        {
            pipe.source.disconnect();
            pipe.analyser.disconnect();
            pipe.gain.disconnect();
            if(pipe.panner) pipe.panner.disconnect();
            pipe.audioEl.srcObject = null;
            pipe.audioEl.remove();
        }
        catch(_) {}
        pipelinesRef.current.delete(identity);
    }, []);

    const disconnectVoice = useCallback(async () =>
    {
        const existing = lkRoomRef.current;
        lkRoomRef.current = null;
        detachLocalMeter();
        for(const key of Array.from(pipelinesRef.current.keys()))
        {
            detachPipeline(key);
        }
        if(existing)
        {
            try { await existing.disconnect(); } catch(_) {}
        }
        if(audioCtxRef.current)
        {
            try { await audioCtxRef.current.close(); } catch(_) {}
            audioCtxRef.current = null;
        }
        activeSpeakersRef.current.clear();
        setConnected(false);
        setConnecting(false);
        setMicEnabled(false);
        setPttActive(false);
        setLocalLevelSteps(0);
        setPeers([]);
    }, [ detachLocalMeter, detachPipeline ]);

    const fetchVoiceStatus = useCallback(async (targetRoomId: number) =>
    {
        if(!targetRoomId || targetRoomId <= 0)
        {
            setStatus(null);
            return;
        }
        try
        {
            const res = await fetch(`/api/voice/status?roomId=${targetRoomId}&mode=${voiceModeParam}`, {
                credentials: 'include',
                cache: 'no-store'
            });
            if(!res.ok)
            {
                setStatus(null);
                return;
            }
            const data: VoiceStatusResponse = await res.json();
            if(data && data.success)
            {
                setStatus(data);
                setMaxDistance(data.maxDistance || 8);
                setRoomMutedIds(Array.isArray(data.mutedUserIds) ? data.mutedUserIds : []);
            }
        }
        catch(_)
        {
            setStatus(null);
        }
    }, []);

    useEffect(() =>
    {
        disconnectVoice();
        setErrorMsg('');
        setExpanded(false);
        if(roomId > 0)
        {
            fetchVoiceStatus(roomId);
        }
        else
        {
            setStatus(null);
        }
        return () =>
        {
            disconnectVoice();
        };
    }, [ roomId, disconnectVoice, fetchVoiceStatus ]);

    // Reset parent bar state when component unmounts (leaving room)
    useEffect(() =>
    {
        return () =>
        {
            notifyParentVoiceState({
                inRoom: false,
                configured: false,
                roomEnabled: false,
                canManage: false,
                connected: false,
                speaking: false,
                micEnabled: false,
                localLevel: 0,
                peerCount: 0,
                expanded: false
            });
        };
    }, []);

    // Sync state to parent client top bar
    useEffect(() =>
    {
        const canManage = Boolean(status && (status.isRoomOwner || status.isStaff));
        notifyParentVoiceState({
            inRoom: Boolean(roomSession && roomId > 0),
            configured: Boolean(status && status.configured),
            roomEnabled: Boolean(status && status.roomEnabled),
            canManage,
            connected,
            speaking: connected && (micEnabled || pttActive),
            micEnabled,
            localLevel: connected && (micEnabled || pttActive) ? localLevelSteps : 0,
            peerCount: connected ? peers.length + 1 : 0,
            expanded
        });
    }, [ roomSession, roomId, status, connected, micEnabled, pttActive, localLevelSteps, peers.length, expanded ]);

    const attachRemoteAudioTrack = useCallback((track: RemoteTrack, participant: RemoteParticipant) =>
    {
        if(track.kind !== Track.Kind.Audio) return;
        const identity = participant.identity;
        detachPipeline(identity);

        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if(!AudioCtx) return;
        if(!audioCtxRef.current)
        {
            audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if(ctx.state === 'suspended')
        {
            ctx.resume().catch(() => {});
        }

        const stream = new MediaStream([ track.mediaStreamTrack ]);
        const audioEl = document.createElement('audio');
        audioEl.autoplay = true;
        audioEl.muted = true;
        audioEl.srcObject = stream;
        audioEl.play().catch(() => {});

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.55;
        const analyserBuf = new Uint8Array(analyser.fftSize);
        const gain = ctx.createGain();
        gain.gain.value = 0;

        let panner: StereoPannerNode | null = null;
        if(typeof ctx.createStereoPanner === 'function')
        {
            panner = ctx.createStereoPanner();
            panner.pan.value = 0;
            source.connect(analyser);
            analyser.connect(gain);
            gain.connect(panner);
            panner.connect(ctx.destination);
        }
        else
        {
            source.connect(analyser);
            analyser.connect(gain);
            gain.connect(ctx.destination);
        }

        pipelinesRef.current.set(identity, {
            userId: parseUserIdFromIdentity(identity),
            audioEl,
            source,
            analyser,
            analyserBuf,
            gain,
            panner
        });
    }, [ detachPipeline ]);

    const connectVoice = useCallback(async () =>
    {
        if(!roomId || connecting || connected) return;
        setErrorMsg('');
        setConnecting(true);
        try
        {
            const res = await fetch('/api/voice/token', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ roomId, mode: voiceModeParam })
            });
            const data = await res.json();
            if(!res.ok || !data.success || !data.token || !data.url)
            {
                setErrorMsg(data.error || 'No se pudo conectar al chat de voz.');
                setConnecting(false);
                return;
            }

            if(data.maxDistance) setMaxDistance(data.maxDistance);

            const room = new Room({
                adaptiveStream: false,
                dynacast: false,
                audioCaptureDefaults: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            room.on(RoomEvent.TrackSubscribed, (track: RemoteTrack, _pub: RemoteTrackPublication, participant: RemoteParticipant) =>
            {
                attachRemoteAudioTrack(track, participant);
            });

            room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, _pub: RemoteTrackPublication, participant: RemoteParticipant) =>
            {
                detachPipeline(participant.identity);
            });

            room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) =>
            {
                detachPipeline(participant.identity);
                activeSpeakersRef.current.delete(participant.identity);
            });

            room.on(RoomEvent.ActiveSpeakersChanged, (speakers: Participant[]) =>
            {
                activeSpeakersRef.current = new Set(speakers.map(s => s.identity));
            });

            room.on(RoomEvent.ParticipantPermissionsChanged, (_prev, participant) =>
            {
                if(participant.isLocal && participant.permissions && !participant.permissions.canPublish)
                {
                    room.localParticipant.setMicrophoneEnabled(false).catch(() => {});
                    setMicEnabled(false);
                    setErrorMsg('Has sido silenciado en esta sala.');
                }
            });

            room.on(RoomEvent.Disconnected, () =>
            {
                disconnectVoice();
            });

            await room.connect(data.url, data.token);
            lkRoomRef.current = room;

            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if(AudioCtx && !audioCtxRef.current)
            {
                audioCtxRef.current = new AudioCtx();
            }

            room.remoteParticipants.forEach(p =>
            {
                p.audioTrackPublications.forEach(pub =>
                {
                    if(pub.track) attachRemoteAudioTrack(pub.track as RemoteTrack, p);
                });
            });

            setConnected(true);
            setConnecting(false);
            setMicEnabled(false);
            setExpanded(true);
        }
        catch(err: any)
        {
            console.warn('[HabbtenVoice] connect error:', err);
            setErrorMsg(formatFriendlyVoiceError(err));
            await disconnectVoice();
        }
    }, [ roomId, connecting, connected, attachRemoteAudioTrack, detachPipeline, disconnectVoice ]);

    const toggleMicrophone = useCallback(async () =>
    {
        const room = lkRoomRef.current;
        if(!room || !connectedRef.current) return;
        setErrorMsg('');
        const target = !micEnabledRef.current;
        if(target && statusRef.current?.isMutedInRoom)
        {
            setErrorMsg('Estás silenciado en esta sala.');
            return;
        }
        try
        {
            if(audioCtxRef.current && audioCtxRef.current.state === 'suspended')
            {
                await audioCtxRef.current.resume();
            }
            await room.localParticipant.setMicrophoneEnabled(target, {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            });
            setMicEnabled(target);
        }
        catch(_)
        {
            setErrorMsg('Permite el acceso al micrófono en tu navegador.');
            setMicEnabled(false);
        }
    }, []);

    // Listen for parent top-bar postMessage commands & Nitro link events
    useEffect(() =>
    {
        const onMessage = (event: MessageEvent) =>
        {
            const data = event.data;
            if(!data || typeof data !== 'object') return;
            if(data.type === 'habbten-voice-toggle')
            {
                const cur = statusRef.current;
                if(!cur || !cur.configured) return;
                setExpanded(prev => !prev);
            }
            else if(data.type === 'habbten-voice-toggle-mic')
            {
                if(connectedRef.current) toggleMicrophone();
            }
            else if(data.type === 'habbten-voice-disconnect')
            {
                if(connectedRef.current) disconnectVoice();
            }
        };

        const tracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const parts = url.split('/');
                if(parts.length < 2) return;
                if(parts[1] === 'toggle') setExpanded(prev => !prev);
                else if(parts[1] === 'open' || parts[1] === 'show') setExpanded(true);
                else if(parts[1] === 'close' || parts[1] === 'hide') setExpanded(false);
            },
            eventUrlPrefix: 'habbten-voice/'
        };

        window.addEventListener('message', onMessage);
        AddEventLinkTracker(tracker);
        return () =>
        {
            window.removeEventListener('message', onMessage);
            RemoveLinkEventTracker(tracker);
        };
    }, [ toggleMicrophone, disconnectVoice ]);

    // Push-to-Talk with non-printable key (default F2) in capture phase so it never types in room chat
    useEffect(() =>
    {
        if(!connected) return;

        const releasePtt = () =>
        {
            if(!pttActiveRef.current) return;
            pttActiveRef.current = false;
            setPttActive(false);
            if(!micEnabledRef.current && lkRoomRef.current)
            {
                lkRoomRef.current.localParticipant.setMicrophoneEnabled(false).catch(() => {});
            }
        };

        const onKeyDown = (e: KeyboardEvent) =>
        {
            if(e.code !== pttKeyRef.current) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            if(e.repeat || micEnabledRef.current || statusRef.current?.isMutedInRoom) return;
            const room = lkRoomRef.current;
            if(!room) return;
            pttActiveRef.current = true;
            setPttActive(true);
            room.localParticipant.setMicrophoneEnabled(true, {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            }).catch(() =>
            {
                pttActiveRef.current = false;
                setPttActive(false);
            });
        };

        const onKeyUp = (e: KeyboardEvent) =>
        {
            if(e.code !== pttKeyRef.current) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            releasePtt();
        };

        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('keyup', onKeyUp, true);
        window.addEventListener('blur', releasePtt);
        return () =>
        {
            window.removeEventListener('keydown', onKeyDown, true);
            window.removeEventListener('keyup', onKeyUp, true);
            window.removeEventListener('blur', releasePtt);
        };
    }, [ connected ]);

    // Real-time spatial proximity + live voice volume meter loop (every 80ms)
    useEffect(() =>
    {
        if(!connected) return;

        const timer = window.setInterval(() =>
        {
            const room = lkRoomRef.current;
            const sess = roomSessionRef.current;
            if(!room || !sess) return;

            const ctx = audioCtxRef.current;
            if(ctx && ctx.state === 'suspended')
            {
                ctx.resume().catch(() => {});
            }

            // Measure local mic loudness (never routed to destination -> zero echo)
            const localActive = micEnabledRef.current || pttActiveRef.current;
            if(localActive && ctx)
            {
                const micPub = room.localParticipant.getTrackPublication(Track.Source.Microphone);
                const mediaTrack = micPub?.track?.mediaStreamTrack || null;
                if(mediaTrack && mediaTrack.readyState === 'live')
                {
                    if(!localMeterRef.current || localMeterRef.current.trackId !== mediaTrack.id)
                    {
                        detachLocalMeter();
                        try
                        {
                            const stream = new MediaStream([ mediaTrack ]);
                            const source = ctx.createMediaStreamSource(stream);
                            const analyser = ctx.createAnalyser();
                            analyser.fftSize = 256;
                            analyser.smoothingTimeConstant = 0.55;
                            source.connect(analyser);
                            localMeterRef.current = {
                                trackId: mediaTrack.id,
                                source,
                                analyser,
                                analyserBuf: new Uint8Array(analyser.fftSize)
                            };
                        }
                        catch(_) {}
                    }
                    const rmsLevel = localMeterRef.current
                        ? measureAnalyserLevel(localMeterRef.current.analyser, localMeterRef.current.analyserBuf)
                        : 0;
                    const lkLevel = typeof room.localParticipant.audioLevel === 'number' ? room.localParticipant.audioLevel : 0;
                    const combined = Math.max(rmsLevel, lkLevel);
                    setLocalLevelSteps(levelToSteps(combined));
                }
                else
                {
                    const lkLevel = typeof room.localParticipant.audioLevel === 'number' ? room.localParticipant.audioLevel : 0;
                    setLocalLevelSteps(levelToSteps(lkLevel));
                }
            }
            else
            {
                if(localMeterRef.current) detachLocalMeter();
                setLocalLevelSteps(0);
            }

            const ownObj = GetOwnRoomObject();
            const myLoc = ownObj ? ownObj.getLocation() : null;
            const limit = maxDistanceRef.current || 8;
            const now = ctx ? ctx.currentTime : 0;

            const nextPeers: VoicePeerItem[] = [];

            room.remoteParticipants.forEach((participant: RemoteParticipant) =>
            {
                const identity = participant.identity;
                const uid = parseUserIdFromIdentity(identity);
                const isLocalMuted = localMutedRef.current.has(uid);
                const isRoomMuted = roomMutedRef.current.has(uid);
                let dist: number | null = null;
                let gainVal = 0;
                let panVal = 0;

                if(myLoc && uid > 0)
                {
                    const uData = sess.userDataManager.getUserData(uid);
                    if(uData)
                    {
                        const rObj = GetRoomEngine().getRoomObject(sess.roomId, uData.roomIndex, RoomObjectCategory.UNIT);
                        const loc = rObj ? rObj.getLocation() : null;
                        if(loc)
                        {
                            const dx = loc.x - myLoc.x;
                            const dy = loc.y - myLoc.y;
                            dist = Math.hypot(dx, dy);
                            if(!isLocalMuted && dist < limit)
                            {
                                if(dist <= 1.5)
                                {
                                    gainVal = 1;
                                }
                                else
                                {
                                    const norm = (dist - 1.5) / Math.max(0.5, limit - 1.5);
                                    gainVal = Math.max(0, Math.min(1, Math.pow(1 - norm, 1.6)));
                                }
                                const isoX = (dx - dy) / Math.max(1, limit);
                                panVal = Math.max(-0.75, Math.min(0.75, isoX));
                            }
                        }
                    }
                }

                const pipe = pipelinesRef.current.get(identity);
                if(pipe && ctx)
                {
                    pipe.gain.gain.setTargetAtTime(gainVal, now, 0.06);
                    if(pipe.panner)
                    {
                        pipe.panner.pan.setTargetAtTime(panVal, now, 0.06);
                    }
                }

                const micPub = participant.getTrackPublication(Track.Source.Microphone);
                const remoteMicMuted = !participant.isMicrophoneEnabled || Boolean(micPub?.isMuted) || isRoomMuted;
                const rawAnalyserLevel = pipe ? measureAnalyserLevel(pipe.analyser, pipe.analyserBuf) : 0;
                const lkRemoteLevel = typeof participant.audioLevel === 'number' ? participant.audioLevel : 0;
                const audibleScale = isLocalMuted ? 0 : (gainVal > 0.02 ? Math.max(0.35, gainVal) : 0.25);
                const effectiveLevel = remoteMicMuted ? 0 : Math.max(rawAnalyserLevel, lkRemoteLevel) * audibleScale;
                const steps = levelToSteps(effectiveLevel);

                nextPeers.push({
                    identity,
                    userId: uid,
                    username: participant.name || `Usuario #${uid}`,
                    isSpeaking: !remoteMicMuted && (steps > 0 || (activeSpeakersRef.current.has(identity) && gainVal > 0.02)),
                    isMicMuted: remoteMicMuted,
                    levelSteps: steps,
                    distanceTiles: dist !== null ? Math.round(dist * 10) / 10 : null,
                    inRange: dist !== null && dist < limit,
                    isLocalMuted,
                    isRoomMuted
                });
            });

            nextPeers.sort((a, b) => (a.distanceTiles ?? 999) - (b.distanceTiles ?? 999));
            setPeers(nextPeers);
        }, 80);

        return () => window.clearInterval(timer);
    }, [ connected, detachLocalMeter ]);

    const toggleLocalMute = (uid: number) =>
    {
        setLocalMutedIds(prev => prev.includes(uid) ? prev.filter(id => id !== uid) : [ ...prev, uid ]);
    };

    const toggleRoomSettings = async (nextEnabled: boolean, nextDist?: number) =>
    {
        if(!roomId || savingSettings) return;
        setSavingSettings(true);
        setErrorMsg('');
        try
        {
            const res = await fetch('/api/voice/room-settings', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    roomId,
                    mode: voiceModeParam,
                    enabled: nextEnabled,
                    maxDistance: nextDist ?? maxDistance
                })
            });
            const data = await res.json();
            if(data.success)
            {
                setStatus(prev => prev ? { ...prev, roomEnabled: data.roomEnabled, maxDistance: data.maxDistance } : prev);
                setMaxDistance(data.maxDistance);
                if(!data.roomEnabled && connected)
                {
                    await disconnectVoice();
                }
            }
            else
            {
                setErrorMsg(data.error || 'No se pudo guardar la configuración.');
            }
        }
        catch(_)
        {
            setErrorMsg('Error al guardar la configuración.');
        }
        finally
        {
            setSavingSettings(false);
        }
    };

    const moderateUser = async (targetUserId: number, shouldMute: boolean) =>
    {
        if(!roomId || !targetUserId) return;
        try
        {
            const res = await fetch('/api/voice/moderate', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    roomId,
                    mode: voiceModeParam,
                    targetUserId,
                    action: shouldMute ? 'mute' : 'unmute'
                })
            });
            const data = await res.json();
            if(data.success)
            {
                setRoomMutedIds(prev => shouldMute
                    ? (prev.includes(targetUserId) ? prev : [ ...prev, targetUserId ])
                    : prev.filter(id => id !== targetUserId)
                );
            }
        }
        catch(_) {}
    };

    if(!roomSession || !status || !status.configured) return null;

    const canManage = status.isRoomOwner || status.isStaff;
    // En Classic Desktop vive en la barra superior de la radio; en RP vive en .rp-top-right-tools;
    // en Classic Mobile / standalone mostramos una píldora nativa de Habbo Mobile arriba a la izquierda.
    const showMobilePill = !hasParentTopBar && !rpMode && (status.roomEnabled || canManage);
    const ownUserId = GetSessionDataManager()?.userId || 0;
    const ownName = GetSessionDataManager()?.userName || 'Tú';
    const speakingNow = connected && (micEnabled || pttActive);
    const pttLabel = getPttKeyLabel(pttKey);

    return (
        <>
            {/* Pixel-art voice indicators floating above avatars connected to voice */}
            { connected && ownUserId > 0 && (
                <AvatarVoiceIndicator
                    userId={ ownUserId }
                    muted={ !speakingNow }
                    speaking={ speakingNow && localLevelSteps > 0 }
                    levelSteps={ localLevelSteps }
                    roomMuted={ Boolean(status.isMutedInRoom) }
                />
            ) }
            { connected && peers.map(peer => (
                <AvatarVoiceIndicator
                    key={ `avatar-voice-${peer.identity}` }
                    userId={ peer.userId }
                    muted={ peer.isMicMuted || peer.isLocalMuted }
                    speaking={ peer.isSpeaking }
                    levelSteps={ peer.levelSteps }
                    dimmed={ !peer.inRange || peer.isLocalMuted }
                    roomMuted={ peer.isRoomMuted }
                />
            )) }

            { showMobilePill && (
                <div className="hmob-voice-dock">
                    <button
                        type="button"
                        className={ `hmob-voice-pill ${connected ? 'is-connected' : ''} ${speakingNow ? 'is-speaking' : ''}` }
                        onClick={ () => setExpanded(prev => !prev) }
                        title="Voz de proximidad"
                    >
                        <PixelMicIcon
                            size={ 22 }
                            state={ speakingNow ? 'speaking' : (connected ? 'connected' : (status.roomEnabled ? 'idle' : 'muted')) }
                        />
                        <span>{ connected ? `Voz (${peers.length + 1})` : 'Voz' }</span>
                    </button>
                    { connected && (
                        <button
                            type="button"
                            className={ `hmob-voice-quick-mic ${speakingNow ? 'is-on' : ''}` }
                            onClick={ toggleMicrophone }
                            title={ speakingNow ? 'Silenciar micrófono' : 'Activar micrófono' }
                        >
                            { speakingNow ? <FaMicrophone /> : <FaMicrophoneSlash /> }
                        </button>
                    ) }
                </div>
            ) }

            { expanded && (
                <NitroCardView
                    uniqueKey="nitro-proximity-voice"
                    theme="primary-slim"
                    classNames={ [ 'nitro-proximity-voice', 'no-resize' ] }
                >
                    <NitroCardHeaderView
                        headerText="Voz de Proximidad"
                        onCloseClick={ () => setExpanded(false) }
                    />
                    <NitroCardContentView className="voice-card-content">
                        <div className="voice-summary-bar">
                            <div className="voice-summary-status">
                                <span className={ `voice-status-dot ${connected ? (speakingNow ? 'speaking' : 'live') : (status.roomEnabled ? 'ready' : 'off')}` } />
                                <span className="voice-summary-label">
                                    { connected
                                        ? (speakingNow ? 'Micrófono activo' : 'Conectado (silenciado)')
                                        : (status.roomEnabled ? 'Disponible en sala' : 'Desactivada en sala') }
                                </span>
                            </div>
                            <span className="voice-range-pill">{ maxDistance } casillas</span>
                        </div>

                        { errorMsg && (
                            <div className="voice-error-box">{ errorMsg }</div>
                        ) }

                        { !connected ? (
                            <div className="voice-section-box">
                                { status.roomEnabled ? (
                                    <button
                                        type="button"
                                        className="btn btn-success btn-sm w-100 voice-main-btn"
                                        disabled={ connecting }
                                        onClick={ connectVoice }
                                    >
                                        { connecting ? 'Conectando...' : 'Unirse al chat de voz' }
                                    </button>
                                ) : (
                                    <div className="voice-empty-note">
                                        { canManage
                                            ? 'El chat de voz está desactivado en esta sala.'
                                            : 'El dueño de esta sala tiene el chat de voz desactivado.' }
                                    </div>
                                ) }
                                { (status.roomEnabled || canManage) && (
                                    <div className="voice-subhint">
                                        { isMobile
                                            ? 'Entras con el micrófono silenciado. Toca el botón de micrófono para hablar.'
                                            : <>Entras con el micrófono silenciado. Mantén <b>{ pttLabel }</b> para hablar sin escribir en el chat.</> }
                                    </div>
                                ) }
                            </div>
                        ) : (
                            <div className="voice-section-box">
                                <div className="voice-live-controls">
                                    <button
                                        type="button"
                                        className={ `btn btn-sm flex-grow-1 voice-ctrl-btn ${speakingNow ? 'btn-success' : 'btn-secondary'}` }
                                        onClick={ toggleMicrophone }
                                        title={ speakingNow ? 'Silenciar micrófono' : (isMobile ? 'Activar micrófono' : `Activar micrófono (o mantén ${pttLabel})`) }
                                    >
                                        { speakingNow ? <FaMicrophone /> : <FaMicrophoneSlash /> }
                                        <span>{ speakingNow ? 'Micrófono ON' : (isMobile ? 'Toca para hablar' : `Silenciado (${pttLabel})`) }</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm voice-ctrl-btn"
                                        onClick={ disconnectVoice }
                                        title="Salir del chat de voz"
                                    >
                                        Salir
                                    </button>
                                </div>

                                <div className="voice-peer-list">
                                    <div className={ `voice-peer-row is-self ${speakingNow ? 'is-speaking' : ''}` }>
                                        <div className="voice-peer-info">
                                            <span className="voice-peer-name">{ ownName } (Tú)</span>
                                            <span className="voice-peer-meta">
                                                { speakingNow ? 'Hablando' : 'En silencio' }
                                            </span>
                                        </div>
                                        <span className={ `voice-peer-badge ${speakingNow ? 'live' : ''}` }>
                                            { speakingNow ? <FaVolumeUp /> : <FaMicrophoneSlash /> }
                                        </span>
                                    </div>

                                    { peers.length === 0 ? (
                                        <div className="voice-empty-note">
                                            Nadie más conectado a voz en esta sala.
                                        </div>
                                    ) : peers.map(peer => (
                                        <div key={ peer.identity } className={ `voice-peer-row ${peer.isSpeaking ? 'is-speaking' : ''}` }>
                                            <div className="voice-peer-info">
                                                <span className="voice-peer-name">{ peer.username }</span>
                                                <span className="voice-peer-meta">
                                                    { peer.isLocalMuted
                                                        ? 'Silenciado por ti'
                                                        : (peer.distanceTiles === null
                                                            ? 'En sala'
                                                            : (peer.inRange ? `${peer.distanceTiles} casillas` : 'Fuera de alcance')) }
                                                </span>
                                            </div>
                                            <div className="voice-peer-actions">
                                                <button
                                                    type="button"
                                                    className={ `btn btn-sm voice-mini-btn ${peer.isLocalMuted ? 'btn-primary' : 'btn-secondary'}` }
                                                    onClick={ () => toggleLocalMute(peer.userId) }
                                                    title={ peer.isLocalMuted ? 'Volver a escuchar' : 'Silenciar para mí' }
                                                >
                                                    { peer.isLocalMuted ? <FaVolumeUp /> : <FaVolumeMute /> }
                                                </button>
                                                { !isMobile && (status.roomEnabled || canManage) && (
                            <div className="voice-ptt-row">
                                <span>Tecla para hablar</span>
                                <select
                                    className="voice-ptt-select"
                                    value={ pttKey }
                                    onChange={ e => updatePttKey(e.target.value) }
                                    title="Tecla de pulsar para hablar (no escribe en el chat)"
                                >
                                    { PTT_KEY_OPTIONS.map(opt => (
                                        <option key={ opt.code } value={ opt.code }>{ opt.label }</option>
                                    )) }
                                </select>
                            </div>
                        ) }

                        { canManage && (
                                                    <button
                                                        type="button"
                                                        className={ `btn btn-sm voice-mini-btn ${peer.isRoomMuted ? 'btn-danger' : 'btn-secondary'}` }
                                                        onClick={ () => moderateUser(peer.userId, !peer.isRoomMuted) }
                                                        title={ peer.isRoomMuted ? 'Permitir hablar en sala' : 'Silenciar en sala (Moderación)' }
                                                    >
                                                        { peer.isRoomMuted ? 'Desmutear' : 'Mutear' }
                                                    </button>
                                                ) }
                                            </div>
                                        </div>
                                    )) }
                                </div>
                            </div>
                        ) }

                        { !isMobile && (status.roomEnabled || canManage) && (
                            <div className="voice-ptt-row">
                                <span>Tecla para hablar</span>
                                <select
                                    className="voice-ptt-select"
                                    value={ pttKey }
                                    onChange={ e => updatePttKey(e.target.value) }
                                    title="Tecla de pulsar para hablar (no escribe en el chat)"
                                >
                                    { PTT_KEY_OPTIONS.map(opt => (
                                        <option key={ opt.code } value={ opt.code }>{ opt.label }</option>
                                    )) }
                                </select>
                            </div>
                        ) }

                        { canManage && (
                            <div className="voice-admin-box">
                                <div className="voice-admin-title">Ajustes de la sala</div>
                                <div className="voice-admin-row">
                                    <span>Voz en esta sala</span>
                                    <button
                                        type="button"
                                        disabled={ savingSettings }
                                        className={ `btn btn-sm voice-toggle-btn ${status.roomEnabled ? 'btn-success' : 'btn-secondary'}` }
                                        onClick={ () => toggleRoomSettings(!status.roomEnabled) }
                                    >
                                        { status.roomEnabled ? 'Activada' : 'Desactivada' }
                                    </button>
                                </div>
                                <div className="voice-admin-row">
                                    <span>Alcance ({ maxDistance } casillas)</span>
                                    <input
                                        type="range"
                                        className="voice-range-input"
                                        min={ 4 }
                                        max={ 14 }
                                        value={ maxDistance }
                                        onChange={ e => setMaxDistance(Number(e.target.value)) }
                                        onMouseUp={ () => toggleRoomSettings(status.roomEnabled, maxDistance) }
                                        onTouchEnd={ () => toggleRoomSettings(status.roomEnabled, maxDistance) }
                                    />
                                </div>
                            </div>
                        ) }
                    </NitroCardContentView>
                </NitroCardView>
            ) }
        </>
    );
};
