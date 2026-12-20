import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

type UiDefMode = 'notification' | 'warning' | 'confirmation' | 'keyboard';

interface UiDefConfig
{
    mode: UiDefMode;
    title: string;
    message: string;
    btn1: string;
    btn2: string;
    keys: string;
    groupId: string;
    wasdAsArrows: boolean;
    repeatOnHold: boolean;
}

const KEYBOARD_ROWS: Array<Array<{ id: string; label: string; wide?: boolean }>> = [
    [ '1', '2', '3', '4', '5', '6', '7', '8', '9', '0' ].map(k => ({ id: k, label: k })),
    [ 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p' ].map(k => ({ id: k, label: k.toUpperCase() })),
    [ ...[ 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l' ].map(k => ({ id: k, label: k.toUpperCase() })), { id: 'enter', label: 'Enter', wide: true } ],
    [ ...[ 'z', 'x', 'c', 'v', 'b', 'n', 'm' ].map(k => ({ id: k, label: k.toUpperCase() })), { id: 'up', label: '▲' } ],
    [ { id: 'space', label: 'Espacio', wide: true }, { id: 'left', label: '◀' }, { id: 'down', label: '▼' }, { id: 'right', label: '▶' } ]
];

const DEFAULT_BY_MODE: Record<UiDefMode, UiDefConfig> = {
    notification: { mode: 'notification', title: 'Mensaje de bienvenida', message: 'Bienvenido a la sala.', btn1: 'Aceptar', btn2: '', keys: '', groupId: 'default', wasdAsArrows: false, repeatOnHold: false },
    warning: { mode: 'warning', title: 'Advertencia', message: 'Revisa este aviso antes de continuar.', btn1: 'Entendido', btn2: '', keys: '', groupId: 'default', wasdAsArrows: false, repeatOnHold: false },
    confirmation: { mode: 'confirmation', title: 'Confirmación', message: '¿Deseas continuar con esta acción?', btn1: 'Aceptar', btn2: 'Cancelar', keys: '', groupId: 'default', wasdAsArrows: false, repeatOnHold: false },
    keyboard: { mode: 'keyboard', title: 'Controles', message: '', btn1: '', btn2: '', keys: 'w,a,s,d,up,down,left,right,space', groupId: 'default', wasdAsArrows: true, repeatOnHold: true }
};

export const WiredActionUiDefinitionView: FC<{ mode: UiDefMode }> = ({ mode }) =>
{
    const [ cfg, setCfg ] = useState<UiDefConfig>(DEFAULT_BY_MODE[mode]);
    const { trigger = null, setStringParam = null } = useWired();

    const save = () => setStringParam(JSON.stringify({ ...cfg, mode }));

    useEffect(() =>
    {
        if(!trigger) return;
        try
        {
            if(trigger.stringData && trigger.stringData.startsWith('{'))
            {
                const parsed = JSON.parse(trigger.stringData);
                setCfg({ ...DEFAULT_BY_MODE[mode], ...parsed, mode });
                return;
            }
        }
        catch { /* fallback */ }
        setCfg(DEFAULT_BY_MODE[mode]);
    }, [ trigger, mode ]);

    const update = <K extends keyof UiDefConfig>(key: K, value: UiDefConfig[K]) =>
        setCfg(prev => ({ ...prev, [key]: value }));

    const activeKeys = new Set((cfg.keys || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean));

    const toggleKey = (keyId: string) =>
    {
        const next = new Set(activeKeys);
        if(next.has(keyId)) next.delete(keyId);
        else next.add(keyId);
        update('keys', Array.from(next).join(','));
    };

    const headerColor = mode === 'warning' ? '#d98a12' : (mode === 'confirmation' ? '#2c7fb8' : '#359855');
    const badgeSymbol = mode === 'warning' ? '!' : (mode === 'confirmation' ? '?' : 'i');

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Text bold>Editor de Ventana</Text>

                { mode !== 'keyboard' ? (
                    <div style={ { border: '2px solid #2b2b2b', borderRadius: 6, overflow: 'hidden', background: '#ecece7' } }>
                        <div style={ { background: headerColor, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 6, borderBottom: '1px solid #1e1e1e' } }>
                            <span style={ { width: 20, height: 20, borderRadius: 3, border: '1px solid #1e1e1e', background: 'rgba(255,255,255,0.22)', color: '#fff', fontWeight: 900, fontSize: 13, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } }>
                                { badgeSymbol }
                            </span>
                            <input
                                type="text"
                                maxLength={ 60 }
                                value={ cfg.title }
                                onChange={ e => update('title', e.target.value) }
                                style={ { flex: 1, background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 3, color: '#fff', fontWeight: 700, fontSize: 12, padding: '1px 6px' } }
                                placeholder="Título de la ventana"
                            />
                        </div>
                        <div style={ { padding: 8, display: 'flex', flexDirection: 'column', gap: 8 } }>
                            <textarea
                                rows={ 3 }
                                maxLength={ 320 }
                                value={ cfg.message }
                                onChange={ e => update('message', e.target.value) }
                                placeholder="Escribe el mensaje (soporta %user% y $(variable))..."
                                style={ { width: '100%', background: '#ffffff', border: '1px solid #888', borderRadius: 3, fontSize: 11.5, padding: '4px 6px', color: '#111' } }
                            />
                            <Flex justifyContent="center" gap={ 2 }>
                                { mode === 'confirmation' && (
                                    <input
                                        type="text"
                                        maxLength={ 28 }
                                        value={ cfg.btn2 }
                                        onChange={ e => update('btn2', e.target.value) }
                                        placeholder="Botón secundario"
                                        style={ { width: 110, textAlign: 'center', background: '#dfdfda', border: '1.5px solid #222', borderRadius: 4, fontSize: 11, fontWeight: 700, padding: '3px 6px', color: '#111' } }
                                    />
                                ) }
                                <input
                                    type="text"
                                    maxLength={ 28 }
                                    value={ cfg.btn1 }
                                    onChange={ e => update('btn1', e.target.value) }
                                    placeholder="Texto botón"
                                    style={ { width: 118, textAlign: 'center', background: mode === 'warning' ? '#f3b733' : (mode === 'confirmation' ? '#3b92cc' : '#e6e6e0'), border: '1.5px solid #222', borderRadius: 4, fontSize: 11, fontWeight: 700, padding: '3px 6px', color: mode === 'confirmation' ? '#fff' : '#111' } }
                                />
                            </Flex>
                        </div>
                    </div>
                ) : (
                    <Column gap={ 2 }>
                        <Column gap={ 1 }>
                            <Text small>Selecciona las teclas que el jugador podrá pulsar:</Text>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                maxLength={ 60 }
                                placeholder="Título (ej: Controles de carrera)"
                                value={ cfg.title }
                                onChange={ e => update('title', e.target.value) }
                            />
                        </Column>
                        <div style={ { display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center', padding: 6, background: '#dfdfda', border: '1px solid #888', borderRadius: 4 } }>
                            { KEYBOARD_ROWS.map((row, rIdx) => (
                                <div key={ rIdx } style={ { display: 'flex', gap: 3, justifyContent: 'center', flexWrap: 'nowrap' } }>
                                    { row.map(k =>
                                    {
                                        const on = activeKeys.has(k.id);
                                        return (
                                            <button
                                                key={ k.id }
                                                type="button"
                                                onClick={ () => toggleKey(k.id) }
                                                style={ {
                                                    minWidth: k.id === 'space' ? 92 : (k.wide ? 42 : 21),
                                                    height: 22,
                                                    padding: '0 3px',
                                                    fontSize: 10,
                                                    fontWeight: 700,
                                                    border: '1px solid #222',
                                                    borderRadius: 3,
                                                    cursor: 'pointer',
                                                    background: on ? '#7ab8e8' : '#f7f7f4',
                                                    color: on ? '#082032' : '#222'
                                                } }
                                            >
                                                { k.label }
                                            </button>
                                        );
                                    }) }
                                </div>
                            )) }
                        </div>
                        <Flex alignItems="center" gap={ 2 }>
                            <input type="checkbox" className="form-check-input" checked={ cfg.wasdAsArrows } onChange={ e => update('wasdAsArrows', e.target.checked) } />
                            <Text small>Vincular teclas WASD como flechas</Text>
                        </Flex>
                        <Flex alignItems="center" gap={ 2 }>
                            <input type="checkbox" className="form-check-input" checked={ cfg.repeatOnHold } onChange={ e => update('repeatOnHold', e.target.checked) } />
                            <Text small>Repetir causante al mantener pulsado</Text>
                        </Flex>
                    </Column>
                ) }

                <Column gap={ 1 }>
                    <Text bold small>Grupo de ventana (Window Group):</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 32 }
                        value={ cfg.groupId }
                        onChange={ e => update('groupId', e.target.value) }
                    />
                </Column>
            </Column>
        </WiredActionBaseView>
    );
};
