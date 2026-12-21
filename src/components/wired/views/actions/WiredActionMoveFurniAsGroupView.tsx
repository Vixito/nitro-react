import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

const DIRECTIONS: { value: number; label: string }[] = [
    { value: 0, label: 'Aleatorio' },
    { value: 1, label: 'Norte (arriba)' },
    { value: 2, label: 'Este (derecha)' },
    { value: 3, label: 'Sur (abajo)' },
    { value: 4, label: 'Oeste (izquierda)' }
];

export const WiredActionMoveFurniAsGroupView: FC<{}> = () =>
{
    const [ direction, setDirection ] = useState<number>(0);
    const { trigger = null, setIntParams = null } = useWired();

    const save = () => setIntParams([ direction ]);

    useEffect(() =>
    {
        if(!trigger || !trigger.intData) return;
        setDirection(trigger.intData.length > 0 ? Math.max(0, Math.min(4, trigger.intData[0])) : 0);
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID_BY_TYPE_OR_FROM_CONTEXT } hasSpecialInput={ true } save={ save }>
            <Column gap={ 1 }>
                <Text bold>Dirección del grupo:</Text>
                <select
                    className="form-select form-select-sm"
                    value={ direction }
                    onChange={ e => setDirection(Number(e.target.value)) }
                >
                    { DIRECTIONS.map(opt => (
                        <option key={ opt.value } value={ opt.value }>{ opt.label }</option>
                    )) }
                </select>
            </Column>
        </WiredActionBaseView>
    );
}
