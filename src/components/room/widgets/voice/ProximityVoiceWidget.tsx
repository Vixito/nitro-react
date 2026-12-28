import { RoomObjectCategory } from '@nitrots/nitro-renderer';
import { Participant, RemoteParticipant, RemoteTrack, RemoteTrackPublication, Room, RoomEvent, Track } from 'livekit-client';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { GetOwnRoomObject, GetRoomEngine, GetSessionDataManager } from '../../../../api';
import { useRoom } from '../../../../hooks';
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
    gain: GainNode;
    panner: StereoPannerNode | null;
}

interface VoicePeerItem
{
    identity: string;
    userId: number;
    username: string;
    isSpeaking: boolean;
    distanceTiles: number | null;
    inRange: boolean;
    isLocalMuted: boolean;
    isRoomMuted: boolean;
}

function parseUserIdFromIdentity(identity: string): number
{
    const m = /^user_(\d+)$/.exec(identity || '');
    return m ? Number.parseInt(m[1], 10) : 0;
}

export const ProximityVoiceWidget: FC<{}> = () =>
{
    const { roomSession = null } = useRoom();
    const roomId = roomSession ? roomSession.roomId : 0;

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

    const lkRoomRef = useRef<Room | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const pipelinesRef = useRef<Map<string, RemoteAudioPipeline>>(new Map());
    const activeSpeakersRef = useRef<Set<string>>(new Set());
    const localMutedRef = useRef<Set<number>>(new Set());
    const roomMutedRef = useRef<Set<number>>(new Set());
    const maxDistanceRef = useRef<number>(8);
    const roomSessionRef = useRef(roomSession);
    const micEnabledRef = useRef(false);

    useEffect(() => { roomSessionRef.current = roomSession; }, [ roomSession ]);
    useEffect(() => { localMutedRef.current = new Set(localMutedIds); }, [ localMutedIds ]);
    useEffect(() => { roomMutedRef.current = new Set(roomMutedIds); }, [ roomMutedIds ]);
    useEffect(() => { maxDistanceRef.current = maxDistance; }, [ maxDistance ]);
    useEffect(() => { micEnabledRef.current = micEnabled; }, [ micEnabled ]);

    const detachPipeline = useCallback((identity: string) =>
    {
        const pipe = pipelinesRef.current.get(identity);
        if(!pipe) return;
        try
        {
            pipe.source.disconnect();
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
        setPeers([]);
    }, [ detachPipeline ]);

    const fetchVoiceStatus = useCallback(async (targetRoomId: number) =>
    {
        if(!targetRoomId || targetRoomId <= 0)
        {
            setStatus(null);
            return;
        }
        try
        {
            const res = await fetch(`/api/voice/status?roomId=${targetRoomId}`, {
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
        const gain = ctx.createGain();
        gain.gain.value = 0;

        let panner: StereoPannerNode | null = null;
        if(typeof ctx.createStereoPanner === 'function')
        {
            panner = ctx.createStereoPanner();
            panner.pan.value = 0;
            source.connect(gain);
            gain.connect(panner);
            panner.connect(ctx.destination);
        }
        else
        {
            source.connect(gain);
            gain.connect(ctx.destination);
        }

        pipelinesRef.current.set(identity, {
            userId: parseUserIdFromIdentity(identity),
            audioEl,
            source,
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
                body: JSON.stringify({ roomId })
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

            // Attach already subscribed audio tracks if any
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
            setErrorMsg(err?.message || 'Error al conectar con el servidor de voz.');
            await disconnectVoice();
        }
    }, [ roomId, connecting, connected, attachRemoteAudioTrack, detachPipeline, disconnectVoice ]);

    const toggleMicrophone = useCallback(async () =>
    {
        const room = lkRoomRef.current;
        if(!room || !connected) return;
        setErrorMsg('');
        const target = !micEnabledRef.current;
        if(target && status?.isMutedInRoom)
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
    }, [ connected, status ]);

    // Push-to-Talk with V key when connected and not typing in an input
    useEffect(() =>
    {
        if(!connected) return;
        const isTypingTarget = (el: EventTarget | null) =>
        {
            if(!(el instanceof HTMLElement)) return false;
            const tag = el.tagName.toLowerCase();
            return tag === 'input' || tag === 'textarea' || el.isContentEditable;
        };

        const onKeyDown = (e: KeyboardEvent) =>
        {
            if(e.repeat || e.key.toLowerCase() !== 'v' || e.ctrlKey || e.metaKey || e.altKey) return;
            if(isTypingTarget(e.target) || micEnabledRef.current || status?.isMutedInRoom) return;
            const room = lkRoomRef.current;
            if(!room) return;
            setPttActive(true);
            room.localParticipant.setMicrophoneEnabled(true, {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            }).catch(() => setPttActive(false));
        };

        const onKeyUp = (e: KeyboardEvent) =>
        {
            if(e.key.toLowerCase() !== 'v') return;
            if(!pttActive) return;
            setPttActive(false);
            if(!micEnabledRef.current && lkRoomRef.current)
            {
                lkRoomRef.current.localParticipant.setMicrophoneEnabled(false).catch(() => {});
            }
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () =>
        {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, [ connected, pttActive, status ]);

    // Real-time spatial proximity calculation loop (every 120ms)
    useEffect(() =>
    {
        if(!connected) return;

        const timer = window.setInterval(() =>
        {
            const room = lkRoomRef.current;
            const sess = roomSessionRef.current;
            if(!room || !sess) return;

            const ownObj = GetOwnRoomObject();
            const myLoc = ownObj ? ownObj.getLocation() : null;
            const limit = maxDistanceRef.current || 8;
            const ctx = audioCtxRef.current;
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

                nextPeers.push({
                    identity,
                    userId: uid,
                    username: participant.name || `Usuario #${uid}`,
                    isSpeaking: activeSpeakersRef.current.has(identity) && gainVal > 0.02,
                    distanceTiles: dist !== null ? Math.round(dist * 10) / 10 : null,
                    inRange: dist !== null && dist < limit,
                    isLocalMuted,
                    isRoomMuted
                });
            });

            nextPeers.sort((a, b) => (a.distanceTiles ?? 999) - (b.distanceTiles ?? 999));
            setPeers(nextPeers);
        }, 120);

        return () => window.clearInterval(timer);
    }, [ connected ]);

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
    if(!status.roomEnabled && !canManage) return null;

    const ownName = GetSessionDataManager()?.userName || 'Tú';
    const speakingNow = connected && (micEnabled || pttActive);

    return (
        <div className="habbten-voice-widget">
            <div className="habbten-voice-bar">
                <button
                    type="button"
                    className={ `habbten-voice-btn ${connected ? 'is-connected' : ''} ${speakingNow ? 'is-speaking' : ''}` }
                    onClick={ () => setExpanded(prev => !prev) }
                    title="Chat de voz de proximidad"
                >
                    <span className={ `habbten-voice-dot ${connected ? (speakingNow ? 'speaking' : 'live') : (status.roomEnabled ? 'ready' : 'off')}` } />
                    <span>{ connected ? `Voz (${peers.length + 1})` : (status.roomEnabled ? 'Voz' : 'Voz (OFF)') }</span>
                </button>

                { connected && (
                    <>
                        <button
                            type="button"
                            className={ `habbten-voice-icon-btn ${speakingNow ? 'mic-on' : 'mic-off'}` }
                            onClick={ toggleMicrophone }
                            title={ speakingNow ? 'Silenciar micrófono' : 'Activar micrófono (o mantén V)' }
                        >
                            { speakingNow ? 'MIC ON' : 'MUTE' }
                        </button>
                        <button
                            type="button"
                            className="habbten-voice-icon-btn leave"
                            onClick={ disconnectVoice }
                            title="Salir del chat de voz"
                        >
                            Salir
                        </button>
                    </>
                ) }
            </div>

            { expanded && (
                <div className="habbten-voice-panel">
                    <div className="habbten-voice-header">
                        <span>Voz de Proximidad</span>
                        <span className="habbten-voice-range">{ maxDistance } casillas</span>
                    </div>

                    { errorMsg && <div className="habbten-voice-error">{ errorMsg }</div> }

                    { !connected ? (
                        <div className="habbten-voice-actions">
                            { status.roomEnabled ? (
                                <button
                                    type="button"
                                    className="habbten-voice-primary"
                                    disabled={ connecting }
                                    onClick={ connectVoice }
                                >
                                    { connecting ? 'Conectando...' : 'Unirse al chat de voz' }
                                </button>
                            ) : (
                                <div className="habbten-voice-hint">El chat de voz está desactivado en esta sala.</div>
                            ) }
                            <div className="habbten-voice-subhint">Entras con micrófono silenciado. Mantén <b>V</b> para hablar.</div>
                        </div>
                    ) : (
                        <div className="habbten-voice-list">
                            <div className={ `habbten-voice-peer is-self ${speakingNow ? 'speaking' : ''}` }>
                                <span className="peer-name">{ ownName } (Tú)</span>
                                <span className="peer-meta">{ speakingNow ? 'Hablando' : 'Silenciado' }</span>
                            </div>
                            { peers.length === 0 ? (
                                <div className="habbten-voice-hint">Nadie más conectado a voz en esta sala.</div>
                            ) : peers.map(peer => (
                                <div key={ peer.identity } className={ `habbten-voice-peer ${peer.isSpeaking ? 'speaking' : ''}` }>
                                    <div className="peer-info">
                                        <span className="peer-name">{ peer.username }</span>
                                        <span className="peer-meta">
                                            { peer.isLocalMuted
                                                ? 'Silenciado por ti'
                                                : (peer.distanceTiles === null
                                                    ? 'En sala'
                                                    : (peer.inRange ? `${peer.distanceTiles} casillas` : 'Lejos')) }
                                        </span>
                                    </div>
                                    <div className="peer-controls">
                                        <button
                                            type="button"
                                            className={ `peer-ctrl-btn ${peer.isLocalMuted ? 'active' : ''}` }
                                            onClick={ () => toggleLocalMute(peer.userId) }
                                            title={ peer.isLocalMuted ? 'Volver a escuchar' : 'Silenciar para mí' }
                                        >
                                            { peer.isLocalMuted ? 'Oír' : 'Silenciar' }
                                        </button>
                                        { canManage && (
                                            <button
                                                type="button"
                                                className={ `peer-ctrl-btn mod ${peer.isRoomMuted ? 'active' : ''}` }
                                                onClick={ () => moderateUser(peer.userId, !peer.isRoomMuted) }
                                                title={ peer.isRoomMuted ? 'Permitir hablar en sala' : 'Silenciar en sala (Moderación)' }
                                            >
                                                { peer.isRoomMuted ? 'Desmutear' : 'Mutear Sala' }
                                            </button>
                                        ) }
                                    </div>
                                </div>
                            )) }
                        </div>
                    ) }

                    { canManage && (
                        <div className="habbten-voice-admin">
                            <div className="habbten-voice-admin-row">
                                <span>Voz en esta sala</span>
                                <button
                                    type="button"
                                    disabled={ savingSettings }
                                    className={ `habbten-voice-toggle ${status.roomEnabled ? 'on' : 'off'}` }
                                    onClick={ () => toggleRoomSettings(!status.roomEnabled) }
                                >
                                    { status.roomEnabled ? 'Activada' : 'Desactivada' }
                                </button>
                            </div>
                            <div className="habbten-voice-admin-row">
                                <span>Alcance ({ maxDistance })</span>
                                <input
                                    type="range"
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
                </div>
            ) }
        </div>
    );
};
