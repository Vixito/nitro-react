import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Button, Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

const UI_INPUT_OPTIONS: string[] = [
    'confirmation > primary',
    'confirmation > secondary',
    'notification > ok',
    'warning > ok',
    'keyboard > up',
    'keyboard > down',
    'keyboard > left',
    'keyboard > right',
    'keyboard > space',
    'keyboard > enter',
    'keyboard > w',
    'keyboard > a',
    'keyboard > s',
    'keyboard > d',
    'keyboard > e',
    '*'
];

export const WiredTriggerUiInputView: FC<{}> = () =>
{
    const [ inputs, setInputs ] = useState<string[]>([ 'confirmation > primary' ]);
    const { trigger = null, setStringParam = null } = useWired();

    const save = () =>
    {
        const clean = inputs.map(s => s.trim()).filter(Boolean);
        setStringParam(clean.join('\n'));
    };

    useEffect(() =>
    {
        if(!trigger) return;
        const lines = (trigger.stringData || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        setInputs(lines.length ? lines : [ 'confirmation > primary' ]);
    }, [ trigger ]);

    const updateAt = (idx: number, val: string) =>
        setInputs(prev => prev.map((item, i) => i === idx ? val : item));

    const removeAt = (idx: number) =>
        setInputs(prev => prev.length > 1 ? prev.filter((_, i) => i !== idx) : [ '' ]);

    const addInput = () =>
    {
        if(inputs.length >= 6) return;
        setInputs(prev => [ ...prev, 'keyboard > space' ]);
    };

    return (
        <WiredTriggerBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Text bold>Entradas (Inputs):</Text>
                { inputs.map((val, idx) => (
                    <Flex key={ idx } gap={ 1 } alignItems="center">
                        <select
                            className="form-select form-select-sm flex-grow-1"
                            value={ UI_INPUT_OPTIONS.includes(val) ? val : '__custom__' }
                            onChange={ e =>
                            {
                                if(e.target.value !== '__custom__') updateAt(idx, e.target.value);
                            } }
                        >
                            { UI_INPUT_OPTIONS.map(opt => (
                                <option key={ opt } value={ opt }>{ opt === '*' ? 'Cualquier entrada (*)' : opt }</option>
                            )) }
                            { !UI_INPUT_OPTIONS.includes(val) && <option value="__custom__">{ val || 'Personalizado' }</option> }
                        </select>
                        <Button size="sm" variant="secondary" onClick={ () => removeAt(idx) }>✕</Button>
                    </Flex>
                )) }
                <Button size="sm" variant="secondary" disabled={ inputs.length >= 6 } onClick={ addInput }>
                    Añadir entrada
                </Button>
                <Text small>Selecciona en la sala los furnis de Interfaz WIRED a escuchar (o ninguno para escuchar cualquier UI).</Text>
            </Column>
        </WiredTriggerBaseView>
    );
};
