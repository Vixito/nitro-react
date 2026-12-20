import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

type UiMode = 'notification' | 'warning' | 'confirmation' | 'keyboard';

interface UiConfigPayload
{
    mode: UiMode;
    title: string;
    message: string;
    btn1: string;
    btn2: string;
    keys: string;
    groupId: string;
    closeExisting: boolean;
    wasdAsArrows: boolean;
    repeatOnHold: boolean;
}

const DEFAULT_CFG: UiConfigPayload = {
    mode: 'notification',
    title: 'Notificación',
    message: '',
    btn1: 'Aceptar',
    btn2: 'Cancelar',
    keys: 'up,down,left,right,space',
    groupId: 'default',
    closeExisting: true,
    wasdAsArrows: true,
    repeatOnHold: false
};

export const WiredActionOpenUiView: FC<{}> = () =>
{
    const [ cfg, setCfg ] = useState<UiConfigPayload>(DEFAULT_CFG);
    const [ scope, setScope ] = useState<number>(0);
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        setIntParams([ scope ]);
        setStringParam(JSON.stringify(cfg));
    };

    useEffect(() =>
    {
        if(!trigger) return;
        const sc = (trigger.intData && trigger.intData.length > 0) ? trigger.intData[0] : 0;
        setScope(sc === 1 ? 1 : 0);
        try
        {
            if(trigger.stringData && trigger.stringData.startsWith('{'))
            {
                const parsed = JSON.parse(trigger.stringData);
                setCfg({ ...DEFAULT_CFG, ...parsed });
                return;
            }
        }
        catch { /* fallback */ }
        setCfg(DEFAULT_CFG);
    }, [ trigger ]);

    const update = <K extends keyof UiConfigPayload>(key: K, value: UiConfigPayload[K]) =>
    {
        setCfg(prev => ({ ...prev, [key]: value }));
    };

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>Tipo de interfaz Wired UI:</Text>
                    <select
                        className="form-select form-select-sm"
                        value={ cfg.mode }
                        onChange={ e => update('mode', e.target.value as UiMode) }
                    >
                        <option value="notification">Notificación (Información)</option>
                        <option value="warning">Advertencia (Alerta)</option>
                        <option value="confirmation">Confirmación (2 botones)</option>
                        <option value="keyboard">Teclado interactivo</option>
                    </select>
                </Column>

                <Column gap={ 1 }>
                    <Text bold>Título de ventana:</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 60 }
                        value={ cfg.title }
                        onChange={ e => update('title', e.target.value) }
                    />
                </Column>

                { cfg.mode !== 'keyboard' ? (
                    <>
                        <Column gap={ 1 }>
                            <Text bold>Mensaje (soporta %user% y $(variable)):</Text>
                            <textarea
                                className="form-control form-control-sm"
                                rows={ 2 }
                                maxLength={ 320 }
                                value={ cfg.message }
                                onChange={ e => update('message', e.target.value) }
                            />
                        </Column>
                        <Flex gap={ 2 }>
                            <Column gap={ 1 } className="flex-grow-1">
                                <Text bold small>{ cfg.mode === 'confirmation' ? 'Botón primario:' : 'Texto del botón:' }</Text>
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    maxLength={ 32 }
                                    value={ cfg.btn1 }
                                    onChange={ e => update('btn1', e.target.value) }
                                />
                            </Column>
                            { cfg.mode === 'confirmation' && (
                                <Column gap={ 1 } className="flex-grow-1">
                                    <Text bold small>Botón secundario:</Text>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        maxLength={ 32 }
                                        value={ cfg.btn2 }
                                        onChange={ e => update('btn2', e.target.value) }
                                    />
                                </Column>
                            ) }
                        </Flex>
                    </>
                ) : (
                    <>
                        <Column gap={ 1 }>
                            <Text bold>Teclas activas (separadas por coma):</Text>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                maxLength={ 180 }
                                placeholder="up,down,left,right,space,e,1,2,3"
                                value={ cfg.keys }
                                onChange={ e => update('keys', e.target.value) }
                            />
                        </Column>
                        <Flex alignItems="center" gap={ 2 }>
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="wui-wasd"
                                checked={ cfg.wasdAsArrows }
                                onChange={ e => update('wasdAsArrows', e.target.checked) }
                            />
                            <Text small>Mapear W/A/S/D a flechas</Text>
                        </Flex>
                        <Flex alignItems="center" gap={ 2 }>
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="wui-repeat"
                                checked={ cfg.repeatOnHold }
                                onChange={ e => update('repeatOnHold', e.target.checked) }
                            />
                            <Text small>Repetir al mantener pulsado</Text>
                        </Flex>
                    </>
                ) }

                <Flex gap={ 2 }>
                    <Column gap={ 1 } className="flex-grow-1">
                        <Text bold small>Grupo de ventana:</Text>
                        <input
                            type="text"
                            className="form-control form-control-sm"
                            maxLength={ 32 }
                            value={ cfg.groupId }
                            onChange={ e => update('groupId', e.target.value) }
                        />
                    </Column>
                    <Column gap={ 1 } className="flex-grow-1">
                        <Text bold small>Mostrar a:</Text>
                        <select
                            className="form-select form-select-sm"
                            value={ scope }
                            onChange={ e => setScope(Number(e.target.value)) }
                        >
                            <option value={ 0 }>Usuario desencadenante</option>
                            <option value={ 1 }>Toda la sala</option>
                        </select>
                    </Column>
                </Flex>

                <Flex alignItems="center" gap={ 2 }>
                    <input
                        type="checkbox"
                        className="form-check-input"
                        id="wui-close-existing"
                        checked={ cfg.closeExisting }
                        onChange={ e => update('closeExisting', e.target.checked) }
                    />
                    <Text small>Cerrar ventana previa del mismo grupo</Text>
                </Flex>
            </Column>
        </WiredActionBaseView>
    );
};
