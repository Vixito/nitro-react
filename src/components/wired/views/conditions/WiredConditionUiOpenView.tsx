import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredConditionBaseView } from './WiredConditionBaseView';

export const WiredConditionUiOpenView: FC<{ negated?: boolean }> = ({ negated = false }) =>
{
    const [ groupId, setGroupId ] = useState<string>('');
    const [ matchMode, setMatchMode ] = useState<number>(0);
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        setIntParams([ matchMode ]);
        setStringParam(groupId.trim());
    };

    useEffect(() =>
    {
        if(!trigger) return;
        setGroupId(trigger.stringData || '');
        const m = (trigger.intData && trigger.intData.length > 0) ? trigger.intData[0] : 0;
        setMatchMode(m === 1 ? 1 : 0);
    }, [ trigger ]);

    return (
        <WiredConditionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>Grupo de ventana (opcional):</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 48 }
                        placeholder="Ej: default (si no seleccionas furnis)"
                        value={ groupId }
                        onChange={ e => setGroupId(e.target.value) }
                    />
                </Column>
                <Column gap={ 1 }>
                    <Text bold>Cumplir condición si:</Text>
                    <Flex alignItems="center" gap={ 2 }>
                        <input type="radio" className="form-check-input" checked={ matchMode === 0 } onChange={ () => setMatchMode(0) } />
                        <Text small>{ negated ? 'Alguna interfaz seleccionada NO está abierta' : 'Todas las interfaces seleccionadas están abiertas' }</Text>
                    </Flex>
                    <Flex alignItems="center" gap={ 2 }>
                        <input type="radio" className="form-check-input" checked={ matchMode === 1 } onChange={ () => setMatchMode(1) } />
                        <Text small>{ negated ? 'Ninguna interfaz seleccionada está abierta' : 'Al menos una interfaz seleccionada está abierta' }</Text>
                    </Flex>
                </Column>
            </Column>
        </WiredConditionBaseView>
    );
};
