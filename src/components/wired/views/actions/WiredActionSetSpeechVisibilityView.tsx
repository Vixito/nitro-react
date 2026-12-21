import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export const WiredActionSetSpeechVisibilityView: FC<{}> = () =>
{
    const [ visibility, setVisibility ] = useState<number>(0);
    const { trigger = null, setIntParams = null } = useWired();

    const save = () => setIntParams([ visibility ]);

    useEffect(() =>
    {
        if(!trigger || !trigger.intData) return;
        setVisibility(trigger.intData.length > 0 && trigger.intData[0] === 1 ? 1 : 0);
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 1 }>
                <Text bold>Visibilidad del diálogo:</Text>
                <select
                    className="form-select form-select-sm"
                    value={ visibility }
                    onChange={ e => setVisibility(Number(e.target.value)) }
                >
                    <option value={ 0 }>Ocultar diálogo</option>
                    <option value={ 1 }>Mostrar diálogo</option>
                </select>
            </Column>
        </WiredActionBaseView>
    );
}
