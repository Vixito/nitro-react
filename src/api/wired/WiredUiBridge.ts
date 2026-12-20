import { RoomUnitChatComposer } from '@nitrots/nitro-renderer';
import { useEffect, useState } from 'react';
import { SendMessageComposer } from '../nitro';

export interface WiredCustomContextItem
{
    roomId: number;
    buttonId: string;
    buttonText: string;
    targetMask: number;
}

export interface WiredTraxSoundPreset
{
    id: string;
    label: string;
    pack: string;
}

export const WIRED_TRAX_SOUNDS: WiredTraxSoundPreset[] = [
    { id: 'game_coin', label: 'Moneda / Punto', pack: 'Game SFX' },
    { id: 'game_win', label: 'Victoria Fanfarria', pack: 'Game SFX' },
    { id: 'game_lose', label: 'Derrota / Fallo', pack: 'Game SFX' },
    { id: 'game_countdown', label: 'Cuenta regresiva', pack: 'Game SFX' },
    { id: 'game_start', label: 'Inicio de partida', pack: 'Game SFX' },
    { id: 'game_jump', label: 'Salto arcade', pack: 'Game SFX' },
    { id: 'game_laser', label: 'Disparo láser', pack: 'Sci-Fi Trax' },
    { id: 'game_portal', label: 'Portal dimensional', pack: 'Sci-Fi Trax' },
    { id: 'game_alarm', label: 'Alarma de sala', pack: 'Alertas' },
    { id: 'game_doorbell', label: 'Timbre clásico', pack: 'Alertas' },
    { id: 'trax_funk_groove', label: 'Trax: Funk Groove', pack: 'Habbo Trax' },
    { id: 'trax_habbo_club', label: 'Trax: Club Synth', pack: 'Habbo Trax' },
    { id: 'trax_battle_ball', label: 'Trax: Battle Beat', pack: 'Habbo Trax' },
    { id: 'trax_snowstorm', label: 'Trax: Ventisca', pack: 'Habbo Trax' }
];

let contextMenuItems: WiredCustomContextItem[] = [];
const contextListeners = new Set<() => void>();

function notifyContextListeners(): void
{
    contextListeners.forEach(fn =>
    {
        try { fn(); } catch { /* noop */ }
    });
}

export function upsertWiredContextMenuItem(item: WiredCustomContextItem): void
{
    const next = contextMenuItems.filter(x => !(x.roomId === item.roomId && x.buttonId.toLowerCase() === item.buttonId.toLowerCase()));
    next.push(item);
    contextMenuItems = next.slice(-16);
    notifyContextListeners();
}

export function removeWiredContextMenuItem(roomId: number, buttonId: string): void
{
    contextMenuItems = contextMenuItems.filter(x => !(x.roomId === roomId && x.buttonId.toLowerCase() === buttonId.toLowerCase()));
    notifyContextListeners();
}

export function clearWiredContextMenuItems(): void
{
    if(!contextMenuItems.length) return;
    contextMenuItems = [];
    notifyContextListeners();
}

export function useWiredContextMenuItems(roomId: number, targetBit: number = 1): WiredCustomContextItem[]
{
    const [ , setTick ] = useState(0);

    useEffect(() =>
    {
        const listener = () => setTick(t => t + 1);
        contextListeners.add(listener);
        return () => { contextListeners.delete(listener); };
    }, []);

    return contextMenuItems.filter(item =>
        (roomId <= 0 || item.roomId === roomId) && ((item.targetMask & targetBit) !== 0)
    );
}

export function sendWiredUiInput(inputId: string): void
{
    const cleaned = (inputId || '').trim().replace(/[^a-zA-Z0-9_>:\- ]/g, '').slice(0, 64);
    if(!cleaned) return;
    SendMessageComposer(new RoomUnitChatComposer(`__wui:${ cleaned }`));
}

// Synthesized low-latency Trax & Game SFX playback via WebAudio
let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null
{
    try
    {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if(!Ctx) return null;
        if(!sharedAudioCtx) sharedAudioCtx = new Ctx();
        if(sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
        return sharedAudioCtx;
    }
    catch
    {
        return null;
    }
}

export function playWiredTraxSound(soundId: string, volumePct: number = 80): void
{
    const ctx = getAudioCtx();
    if(!ctx) return;
    const vol = Math.max(0.03, Math.min(0.45, (volumePct / 100) * 0.35));
    const now = ctx.currentTime;

    const note = (freq: number, start: number, dur: number, type: OscillatorType = 'square', gainScale: number = 1) =>
    {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol * gainScale, now + start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
    };

    switch(soundId)
    {
        case 'game_coin':
            note(987.77, 0, 0.08, 'square');
            note(1318.51, 0.08, 0.22, 'square');
            break;
        case 'game_win':
            note(523.25, 0, 0.12, 'triangle');
            note(659.25, 0.11, 0.12, 'triangle');
            note(783.99, 0.22, 0.12, 'triangle');
            note(1046.5, 0.34, 0.36, 'triangle');
            break;
        case 'game_lose':
            note(392.0, 0, 0.16, 'sawtooth', 0.8);
            note(349.23, 0.16, 0.16, 'sawtooth', 0.8);
            note(311.13, 0.32, 0.32, 'sawtooth', 0.7);
            break;
        case 'game_countdown':
            note(660, 0, 0.12, 'sine');
            break;
        case 'game_start':
            note(523.25, 0, 0.1, 'square');
            note(783.99, 0.12, 0.1, 'square');
            note(1046.5, 0.24, 0.28, 'square');
            break;
        case 'game_jump':
        {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(240, now);
            osc.frequency.exponentialRampToValueAtTime(760, now + 0.16);
            gain.gain.setValueAtTime(vol * 0.8, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.2);
            break;
        }
        case 'game_laser':
        {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(1100, now);
            osc.frequency.exponentialRampToValueAtTime(180, now + 0.18);
            gain.gain.setValueAtTime(vol * 0.7, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
            break;
        }
        case 'game_portal':
            note(330, 0, 0.18, 'sine');
            note(495, 0.08, 0.2, 'sine');
            note(660, 0.16, 0.28, 'sine');
            note(990, 0.26, 0.32, 'sine');
            break;
        case 'game_alarm':
            note(880, 0, 0.14, 'sawtooth', 0.7);
            note(620, 0.16, 0.14, 'sawtooth', 0.7);
            note(880, 0.32, 0.14, 'sawtooth', 0.7);
            break;
        case 'game_doorbell':
            note(784, 0, 0.24, 'sine');
            note(659, 0.24, 0.38, 'sine');
            break;
        case 'trax_funk_groove':
            [ 146.8, 174.6, 220, 196, 146.8, 220, 261.6, 220 ].forEach((f, idx) => note(f, idx * 0.12, 0.11, 'sawtooth', 0.75));
            break;
        case 'trax_habbo_club':
            [ 261.6, 329.6, 392, 523.2, 392, 329.6, 440, 523.2 ].forEach((f, idx) => note(f, idx * 0.11, 0.1, 'triangle', 0.9));
            break;
        case 'trax_battle_ball':
            [ 330, 392, 494, 587, 494, 659 ].forEach((f, idx) => note(f, idx * 0.09, 0.09, 'square', 0.75));
            break;
        case 'trax_snowstorm':
            [ 523.2, 659.2, 784, 1046.5, 784, 659.2 ].forEach((f, idx) => note(f, idx * 0.1, 0.14, 'sine', 0.85));
            break;
        default:
            note(740, 0, 0.14, 'triangle');
            break;
    }
}
