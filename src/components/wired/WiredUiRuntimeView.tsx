import { NotificationDialogMessageEvent, RoomSessionEvent } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
    clearWiredContextMenuItems,
    playWiredTraxSound,
    removeWiredContextMenuItem,
    sendWiredUiInput,
    upsertWiredContextMenuItem
} from '../../api/wired/WiredUiBridge';
import { useMessageEvent, useRoomSessionManagerEvent } from '../../hooks';
import './WiredUiRuntimeView.scss';

interface ActiveWiredUiWindow
{
    id: string;
    uiItemId: number;
    groupId: string;
    mode: 'notification' | 'warning' | 'confirmation' | 'keyboard';
    title: string;
    message: string;
    btn1: string;
    btn2: string;
    keys: string[];
    wasdAsArrows: boolean;
    repeatOnHold: boolean;
}

const KEY_LABELS: Record<string, string> = {
    up: '▲',
    down: '▼',
    left: '◀',
    right: '▶',
    space: 'ESPACIO',
    enter: 'ENTER'
};

function normalizePhysicalKey(key: string, wasdAsArrows: boolean): string | null
{
    const k = (key || '').toLowerCase();
    if(k === 'arrowup') return 'up';
    if(k === 'arrowdown') return 'down';
    if(k === 'arrowleft') return 'left';
    if(k === 'arrowright') return 'right';
    if(k === ' ' || k === 'spacebar') return 'space';
    if(k === 'enter') return 'enter';
    if(wasdAsArrows)
    {
        if(k === 'w') return 'up';
        if(k === 's') return 'down';
        if(k === 'a') return 'left';
        if(k === 'd') return 'right';
    }
    if(/^[a-z0-9]$/.test(k)) return k;
    return null;
}

export const WiredUiRuntimeView: FC<{}> = () =>
{
    const [ windows, setWindows ] = useState<ActiveWiredUiWindow[]>([]);
    const [ pressedKey, setPressedKey ] = useState<string | null>(null);
    const lastKeySentRef = useRef<number>(0);

    useRoomSessionManagerEvent<RoomSessionEvent>(RoomSessionEvent.ENDED, () =>
    {
        setWindows([]);
        clearWiredContextMenuItems();
    });

    useMessageEvent<NotificationDialogMessageEvent>(NotificationDialogMessageEvent, event =>
    {
        const parser = event.getParser();
        if(!parser) return;
        const type = (parser.type || '').toLowerCase();
        const params = parser.parameters;
        if(!type.startsWith('wired.')) return;

        if(type === 'wired.trax.play')
        {
            const soundId = params.get('soundId') || 'game_coin';
            const volume = parseInt(params.get('volume') || '80', 10) || 80;
            playWiredTraxSound(soundId, volume);
            return;
        }

        if(type === 'wired.ctx.sync')
        {
            const roomId = parseInt(params.get('roomId') || '0', 10) || 0;
            const buttonId = (params.get('buttonId') || '').trim();
            const buttonText = (params.get('buttonText') || buttonId).trim();
            const targetMask = parseInt(params.get('targetMask') || '1', 10) || 1;
            const action = (params.get('action') || 'upsert').toLowerCase();
            if(!buttonId) return;
            if(action === 'remove') removeWiredContextMenuItem(roomId, buttonId);
            else upsertWiredContextMenuItem({ roomId, buttonId, buttonText, targetMask });
            return;
        }

        if(type === 'wired.ui.close')
        {
            const groupId = (params.get('groupId') || '').trim().toLowerCase();
            const uiItemIdsRaw = (params.get('uiItemIds') || '').trim();
            const targetIds = new Set(uiItemIdsRaw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n > 0));
            setWindows(prev =>
            {
                if(targetIds.size > 0) return prev.filter(w => !targetIds.has(w.uiItemId));
                if(!groupId) return [];
                return prev.filter(w => w.groupId.toLowerCase() !== groupId);
            });
            return;
        }

        if(type === 'wired.ui.open')
        {
            const raw = params.get('payload') || '{}';
            const uiItemId = parseInt(params.get('uiItemId') || '0', 10) || 0;
            const closeExistingParam = params.get('closeExisting');
            try
            {
                const cfg = JSON.parse(raw);
                const mode = ([ 'notification', 'warning', 'confirmation', 'keyboard' ].includes(cfg.mode) ? cfg.mode : 'notification') as ActiveWiredUiWindow['mode'];
                const groupId = (cfg.groupId || 'default').toString().trim() || 'default';
                const keysRaw = (cfg.keys || 'up,down,left,right,space').toString();
                const keys = keysRaw.split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean).slice(0, 32);
                const win: ActiveWiredUiWindow = {
                    id: `${ Date.now() }-${ Math.random().toString(36).slice(2, 7) }`,
                    uiItemId,
                    groupId,
                    mode,
                    title: (cfg.title || 'Interfaz Wired').toString().slice(0, 64),
                    message: (cfg.message || '').toString().slice(0, 360),
                    btn1: (cfg.btn1 || 'Aceptar').toString().slice(0, 32),
                    btn2: (cfg.btn2 || 'Cancelar').toString().slice(0, 32),
                    keys: keys.length ? keys : [ 'up', 'down', 'left', 'right', 'space' ],
                    wasdAsArrows: cfg.wasdAsArrows !== false,
                    repeatOnHold: Boolean(cfg.repeatOnHold)
                };

                const shouldCloseExisting = closeExistingParam !== null ? closeExistingParam !== '0' : (cfg.closeExisting !== false);
                setWindows(prev =>
                {
                    const filtered = !shouldCloseExisting
                        ? prev.filter(w => !(uiItemId > 0 && w.uiItemId === uiItemId))
                        : prev.filter(w => w.groupId.toLowerCase() !== groupId.toLowerCase());
                    return [ ...filtered.slice(-3), win ];
                });
            }
            catch { /* ignore malformed */ }
        }
    });

    const closeWindow = useCallback((win: ActiveWiredUiWindow, emitClosed: boolean = true) =>
    {
        setWindows(prev => prev.filter(w => w.id !== win.id));
        if(emitClosed) sendWiredUiInput(`closed:${ win.uiItemId || 0 }`);
    }, []);

    const triggerKey = useCallback((uiItemId: number, k: string) =>
    {
        const now = Date.now();
        if((now - lastKeySentRef.current) < 110) return;
        lastKeySentRef.current = now;
        setPressedKey(k);
        sendWiredUiInput(`in:${ uiItemId || 0 }:keyboard > ${ k }`);
        setTimeout(() => setPressedKey(curr => curr === k ? null : curr), 140);
    }, []);

    const activeKeyboard = windows.find(w => w.mode === 'keyboard');

    useEffect(() =>
    {
        if(!activeKeyboard) return;

        const onKeyDown = (e: KeyboardEvent) =>
        {
            const tag = (document.activeElement?.tagName || '').toLowerCase();
            if(tag === 'input' || tag === 'textarea' || tag === 'select') return;
            if(e.repeat && !activeKeyboard.repeatOnHold) return;
            const mapped = normalizePhysicalKey(e.key, activeKeyboard.wasdAsArrows);
            if(!mapped || !activeKeyboard.keys.includes(mapped)) return;
            e.preventDefault();
            triggerKey(activeKeyboard.uiItemId, mapped);
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [ activeKeyboard, triggerKey ]);

    if(!windows.length) return null;

    return (
        <div className="wired-ui-runtime-layer">
            { windows.map(win => (
                <div key={ win.id } className={ `wired-ui-win wired-ui-mode-${ win.mode }` }>
                    <div className="wired-ui-header">
                        <span className="wired-ui-title">{ win.title }</span>
                        <button
                            type="button"
                            className="wired-ui-close"
                            title="Cerrar"
                            onClick={ () => closeWindow(win, true) }
                        >
                            ×
                        </button>
                    </div>
                    <div className="wired-ui-body">
                        { win.mode !== 'keyboard' ? (
                            <>
                                <div className="wired-ui-msg-row">
                                    <div className={ `wired-ui-badge-icon is-${ win.mode }` }>
                                        { win.mode === 'notification' ? 'i' : (win.mode === 'warning' ? '!' : '?') }
                                    </div>
                                    <div className="wired-ui-message">{ win.message }</div>
                                </div>
                                <div className="wired-ui-actions">
                                    { win.mode === 'confirmation' && (
                                        <button
                                            type="button"
                                            className="wired-ui-btn wired-ui-btn-secondary"
                                            onClick={ () =>
                                            {
                                                sendWiredUiInput(`in:${ win.uiItemId || 0 }:confirmation > secondary`);
                                                closeWindow(win, true);
                                            } }
                                        >
                                            { win.btn2 || 'Cancelar' }
                                        </button>
                                    ) }
                                    <button
                                        type="button"
                                        className="wired-ui-btn wired-ui-btn-primary"
                                        onClick={ () =>
                                        {
                                            sendWiredUiInput(`in:${ win.uiItemId || 0 }:${ win.mode === 'confirmation' ? 'confirmation > primary' : `${ win.mode } > ok` }`);
                                            closeWindow(win, true);
                                        } }
                                    >
                                        { win.btn1 || 'Aceptar' }
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="wired-ui-keyboard-wrap">
                                <div className="wired-ui-keyboard-hint">
                                    Pulsa en pantalla o usa tu teclado{ win.wasdAsArrows ? ' (WASD / Flechas)' : '' }
                                </div>
                                <div className="wired-ui-keys-grid">
                                    { win.keys.map(k => (
                                        <button
                                            key={ k }
                                            type="button"
                                            className={ `wired-ui-key-btn ${ pressedKey === k ? 'is-pressed' : '' }` }
                                            onClick={ () => triggerKey(win.uiItemId, k) }
                                        >
                                            { KEY_LABELS[k] || k.toUpperCase() }
                                        </button>
                                    )) }
                                </div>
                            </div>
                        ) }
                    </div>
                </div>
            )) }
        </div>
    );
};
