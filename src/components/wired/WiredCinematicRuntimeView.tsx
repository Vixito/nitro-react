import { NitroPoint, NotificationDialogMessageEvent, RoomSessionEvent } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { GetRoomEngine } from '../../api';
import { sendWiredUiInput } from '../../api/wired/WiredUiBridge';
import { useMessageEvent, useRoomSessionManagerEvent } from '../../hooks';
import './WiredCinematicRuntimeView.scss';

interface CineSpeechState
{
    speaker: string;
    text: string;
}

interface VarFxEntry
{
    itemId: number;
    mode: string;
    label: string;
    value: number;
    maxValue: number;
}

function getRoomCanvasElement(): HTMLElement | null
{
    return (document.querySelector('#room-canvas-container') as HTMLElement)
        || (document.querySelector('.nitro-room-component canvas') as HTMLElement)
        || (document.querySelector('canvas') as HTMLElement);
}

export const WiredCinematicRuntimeView: FC<{}> = () =>
{
    const [ controlled, setControlled ] = useState<boolean>(false);
    const [ letterbox, setLetterbox ] = useState<boolean>(false);
    const [ allowSkip, setAllowSkip ] = useState<boolean>(false);
    const [ speech, setSpeech ] = useState<CineSpeechState | null>(null);
    const [ darkness, setDarkness ] = useState<{ opacity: number; radius: number }>({ opacity: 0, radius: 35 });
    const [ fxState, setFxState ] = useState<{ type: string; intensity: number }>({ type: 'none', intensity: 0 });
    const [ varFxList, setVarFxList ] = useState<VarFxEntry[]>([]);

    const speechTimerRef = useRef<number | null>(null);
    const shakeTimerRef = useRef<number | null>(null);
    const fxTimerRef = useRef<number | null>(null);
    const zoomRafRef = useRef<number | null>(null);
    const moveRafRef = useRef<number | null>(null);
    const currentZoomRef = useRef<number>(1);
    const currentOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

    const cancelCameraAnims = useCallback(() =>
    {
        if(zoomRafRef.current)
        {
            window.cancelAnimationFrame(zoomRafRef.current);
            zoomRafRef.current = null;
        }
        if(moveRafRef.current)
        {
            window.cancelAnimationFrame(moveRafRef.current);
            moveRafRef.current = null;
        }
    }, []);

    const clearAll = useCallback(() =>
    {
        cancelCameraAnims();
        currentZoomRef.current = 1;
        currentOffsetRef.current = { x: 0, y: 0 };
        setControlled(false);
        setLetterbox(false);
        setAllowSkip(false);
        setSpeech(null);
        setDarkness({ opacity: 0, radius: 35 });
        setFxState({ type: 'none', intensity: 0 });
        setVarFxList([]);
        if(speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
        if(shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        if(fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
        const el = getRoomCanvasElement();
        if(el)
        {
            el.classList.remove('wired-cine-shake-active');
            el.style.filter = '';
        }
    }, [ cancelCameraAnims ]);

    useRoomSessionManagerEvent<RoomSessionEvent>(RoomSessionEvent.ENDED, clearAll);

    useEffect(() => clearAll, [ clearAll ]);

    const applyCanvasFilter = useCallback((type: string, intensity: number) =>
    {
        const el = getRoomCanvasElement();
        if(!el) return;
        const pct = Math.max(0, Math.min(100, intensity)) / 100;
        switch(type)
        {
            case 'grayscale': el.style.filter = `grayscale(${ pct })`; break;
            case 'sepia': el.style.filter = `sepia(${ pct })`; break;
            case 'blur': el.style.filter = `blur(${ (pct * 6).toFixed(1) }px)`; break;
            case 'invert': el.style.filter = `invert(${ pct })`; break;
            default: el.style.filter = ''; break;
        }
    }, []);

    useMessageEvent<NotificationDialogMessageEvent>(NotificationDialogMessageEvent, event =>
    {
        const parser = event.getParser();
        if(!parser) return;
        const type = (parser.type || '').toLowerCase();
        const params = parser.parameters;

        if(type === 'wired.varfx.update')
        {
            const itemId = parseInt(params.get('itemId') || '0', 10) || 0;
            const mode = (params.get('mode') || 'number').toLowerCase();
            const label = params.get('label') || mode.toUpperCase();
            const value = parseInt(params.get('value') || '0', 10) || 0;
            const maxValue = Math.max(1, parseInt(params.get('maxValue') || '100', 10) || 100);
            setVarFxList(prev =>
            {
                const next = prev.filter(x => x.itemId !== itemId);
                next.push({ itemId, mode, label, value, maxValue });
                return next.slice(-6);
            });
            return;
        }

        if(type !== 'wired.cine.event') return;

        const action = (params.get('action') || '').toLowerCase();
        const roomId = parseInt(params.get('roomId') || '0', 10) || GetRoomEngine().activeRoomId;

        if(action === 'control')
        {
            setControlled(true);
            setLetterbox(params.get('letterbox') !== '0');
            setAllowSkip(params.get('allowSkip') === '1');
            return;
        }

        if(action === 'options')
        {
            setLetterbox(params.get('letterbox') !== '0');
            setAllowSkip(params.get('allowSkip') === '1');
            return;
        }

        if(action === 'stop')
        {
            cancelCameraAnims();
            currentZoomRef.current = 1;
            currentOffsetRef.current = { x: 0, y: 0 };
            setControlled(false);
            setLetterbox(false);
            setAllowSkip(false);
            setSpeech(null);
            setDarkness({ opacity: 0, radius: 35 });
            setFxState({ type: 'none', intensity: 0 });
            applyCanvasFilter('none', 0);
            if(roomId > 0)
            {
                try { GetRoomEngine().setRoomInstanceRenderingCanvasScale(roomId, 1, 1); } catch { /* noop */ }
            }
            return;
        }

        if(action === 'zoom')
        {
            const zoomPct = Math.max(50, Math.min(300, parseInt(params.get('zoom') || '100', 10) || 100));
            const targetScale = zoomPct / 100;
            const durationMs = Math.max(0, Math.min(15000, parseInt(params.get('durationMs') || '500', 10) || 500));
            if(roomId > 0)
            {
                if(zoomRafRef.current) window.cancelAnimationFrame(zoomRafRef.current);
                if(durationMs <= 0)
                {
                    currentZoomRef.current = targetScale;
                    try { GetRoomEngine().setRoomInstanceRenderingCanvasScale(roomId, 1, targetScale); } catch { /* noop */ }
                }
                else
                {
                    const startScale = currentZoomRef.current || 1;
                    const startTime = performance.now();
                    const step = (now: number) =>
                    {
                        const t = Math.min(1, (now - startTime) / durationMs);
                        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                        const val = startScale + (targetScale - startScale) * eased;
                        currentZoomRef.current = val;
                        try { GetRoomEngine().setRoomInstanceRenderingCanvasScale(roomId, 1, val); } catch { /* noop */ }
                        if(t < 1) zoomRafRef.current = window.requestAnimationFrame(step);
                        else zoomRafRef.current = null;
                    };
                    zoomRafRef.current = window.requestAnimationFrame(step);
                }
            }
            return;
        }

        if(action === 'move')
        {
            const targetX = parseInt(params.get('x') || '0', 10) || 0;
            const targetY = parseInt(params.get('y') || '0', 10) || 0;
            const durationMs = Math.max(0, Math.min(15000, parseInt(params.get('durationMs') || '600', 10) || 600));
            if(roomId > 0)
            {
                if(moveRafRef.current) window.cancelAnimationFrame(moveRafRef.current);
                if(durationMs <= 0)
                {
                    currentOffsetRef.current = { x: targetX, y: targetY };
                    try { GetRoomEngine().setRoomInstanceRenderingCanvasOffset(roomId, 1, new NitroPoint(targetX, targetY)); } catch { /* noop */ }
                }
                else
                {
                    const startX = currentOffsetRef.current.x;
                    const startY = currentOffsetRef.current.y;
                    const startTime = performance.now();
                    const step = (now: number) =>
                    {
                        const t = Math.min(1, (now - startTime) / durationMs);
                        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                        const curX = Math.round(startX + (targetX - startX) * eased);
                        const curY = Math.round(startY + (targetY - startY) * eased);
                        currentOffsetRef.current = { x: curX, y: curY };
                        try { GetRoomEngine().setRoomInstanceRenderingCanvasOffset(roomId, 1, new NitroPoint(curX, curY)); } catch { /* noop */ }
                        if(t < 1) moveRafRef.current = window.requestAnimationFrame(step);
                        else moveRafRef.current = null;
                    };
                    moveRafRef.current = window.requestAnimationFrame(step);
                }
            }
            return;
        }

        if(action === 'shake')
        {
            const intensity = Math.max(1, Math.min(20, parseInt(params.get('intensity') || '6', 10) || 6));
            const durationMs = Math.max(100, Math.min(10000, parseInt(params.get('durationMs') || '600', 10) || 600));
            const el = getRoomCanvasElement();
            if(el)
            {
                el.style.setProperty('--cine-shake', `${ intensity }px`);
                el.classList.add('wired-cine-shake-active');
                if(shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
                shakeTimerRef.current = window.setTimeout(() => el.classList.remove('wired-cine-shake-active'), durationMs);
            }
            return;
        }

        if(action === 'fx')
        {
            const fxType = (params.get('fxType') || 'none').toLowerCase();
            const intensity = Math.max(0, Math.min(100, parseInt(params.get('intensity') || '80', 10) || 80));
            const durationMs = Math.max(0, Math.min(30000, parseInt(params.get('durationMs') || '0', 10) || 0));
            setFxState({ type: fxType, intensity });
            applyCanvasFilter(fxType, intensity);
            if(fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
            if(durationMs > 0)
            {
                fxTimerRef.current = window.setTimeout(() =>
                {
                    setFxState({ type: 'none', intensity: 0 });
                    applyCanvasFilter('none', 0);
                }, durationMs);
            }
            return;
        }

        if(action === 'darkness')
        {
            const opacity = Math.max(0, Math.min(100, parseInt(params.get('opacity') || '0', 10) || 0));
            const radius = Math.max(0, Math.min(100, parseInt(params.get('radius') || '35', 10) || 35));
            setDarkness({ opacity, radius });
            return;
        }

        if(action === 'speech')
        {
            const speaker = params.get('speaker') || '';
            const text = params.get('text') || '';
            const durationMs = Math.max(500, Math.min(30000, parseInt(params.get('durationMs') || '5000', 10) || 5000));
            setSpeech({ speaker, text });
            if(speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
            speechTimerRef.current = window.setTimeout(() => setSpeech(null), durationMs);
            return;
        }

        if(action === 'close_speech')
        {
            setSpeech(null);
            if(speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
        }
    });

    const handleSkip = () =>
    {
        sendWiredUiInput('cine_skip');
        setControlled(false);
        setLetterbox(false);
        setAllowSkip(false);
        setSpeech(null);
        setDarkness({ opacity: 0, radius: 35 });
        setFxState({ type: 'none', intensity: 0 });
        applyCanvasFilter('none', 0);
    };

    const darknessAlpha = (darkness.opacity / 100).toFixed(2);
    const showVignette = fxState.type === 'vignette' && fxState.intensity > 0;
    const showFlash = fxState.type === 'flash' && fxState.intensity > 0;

    return (
        <>
            { showVignette && (
                <div
                    className="wired-cine-fx-overlay"
                    style={ { background: `radial-gradient(circle, rgba(0,0,0,0) 40%, rgba(0,0,0,${ (fxState.intensity / 100).toFixed(2) }) 100%)` } }
                />
            ) }
            { showFlash && (
                <div
                    className="wired-cine-fx-overlay"
                    style={ { background: `rgba(255,255,255,${ (fxState.intensity / 100).toFixed(2) })` } }
                />
            ) }
            { darkness.opacity > 0 && (
                <div
                    className="wired-cine-darkness"
                    style={ { background: `radial-gradient(circle, rgba(0,0,0,0) ${ darkness.radius }%, rgba(0,0,0,${ darknessAlpha }) ${ Math.min(100, darkness.radius + 35) }%)` } }
                />
            ) }
            { letterbox && (
                <>
                    <div className="wired-cine-letterbox-top" />
                    <div className="wired-cine-letterbox-bottom" />
                </>
            ) }
            { speech && (
                <div className="wired-cine-speech" onClick={ () => setSpeech(null) }>
                    { speech.speaker && <div className="wired-cine-speech-speaker">{ speech.speaker }</div> }
                    <div className="wired-cine-speech-text">{ speech.text }</div>
                </div>
            ) }
            { (controlled && allowSkip) && (
                <button type="button" className="wired-cine-skip-btn" onClick={ handleSkip }>
                    Saltar escena
                </button>
            ) }
            { varFxList.length > 0 && (
                <div className="wired-varfx-hud">
                    { varFxList.map(fx =>
                    {
                        const pct = Math.max(0, Math.min(100, Math.round((fx.value / fx.maxValue) * 100)));
                        return (
                            <div key={ fx.itemId } className="wired-varfx-card">
                                <div className="wired-varfx-header">
                                    <span>{ fx.label }</span>
                                    <span>{ fx.mode === 'number' ? fx.value : `${ fx.value }/${ fx.maxValue }` }</span>
                                </div>
                                { fx.mode !== 'number' && (
                                    <div className="wired-varfx-bar-bg">
                                        <div className={ `wired-varfx-bar-fill mode-${ fx.mode }` } style={ { width: `${ pct }%` } } />
                                    </div>
                                ) }
                            </div>
                        );
                    }) }
                </div>
            ) }
        </>
    );
}
