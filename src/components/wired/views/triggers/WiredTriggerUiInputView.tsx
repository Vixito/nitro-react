import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

const UI_INPUT_PRESETS: { value: string; label: string }[] = [
    { value: '', label: 'Personalizado / Cualquiera (*)' },
    { value: 'confirmation > primary', label: 'Confirmación > Botón primario' },
    { value: 'confirmation > secondary', label: 'Confirmación > Botón secundario' },
    { value: 'notification > ok', label: 'Notificación > Aceptar' },
    { value: 'warning > ok', label: 'Advertencia > Aceptar' },
    { value: 'ui > closed', label: 'Ventana UI > Cerrada' },
    { value: 'keyboard > up', label: 'Teclado > Arriba (W / ↑)' },
    { value: 'keyboard > down', label: 'Teclado > Abajo (S / ↓)' },
    { value: 'keyboard > left', label: 'Teclado > Izquierda (A / ←)' },
    { value: 'keyboard > right', label: 'Teclado > Derecha (D / →)' },
    { value: 'keyboard > space', label: 'Teclado > Espacio' }
];

export const WiredTriggerUiInputView: FC<{}> = () =>
{
    const [ inputId, setInputId ] = useState<string>('');
    const { trigger = null, setStringParam = null } = useWired();

    const save = () => setStringParam(inputId.trim());

    useEffect(() =>
    {
        if(!trigger) return;
        setInputId(trigger.stringData || '');
    }, [ trigger ]);

    return (
        <WiredTriggerBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>Atajo de evento UI / Teclado:</Text>
                    <select
                        className="form-select form-select-sm"
                        value={ UI_INPUT_PRESETS.some(p => p.value === inputId) ? inputId : '' }
                        onChange={ e =>
                        {
                            if(e.target.value) setInputId(e.target.value);
                        } }
                    >
                        { UI_INPUT_PRESETS.map(p => (
                            <option key={ p.label } value={ p.value }>{ p.label }</option>
                        )) }
                    </select>
                </Column>
                <Column gap={ 1 }>
                    <Text bold>ID de entrada (UI, tecla o botón de menú):</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 64 }
                        placeholder="Ej: confirmation > primary, keyboard > e, accion_1"
                        value={ inputId }
                        onChange={ e => setInputId(e.target.value) }
                    />
                    <Text small>Deja vacío o usa * para reaccionar a cualquier entrada.</Text>
                </Column>
            </Column>
        </WiredTriggerBaseView>
    );
};
