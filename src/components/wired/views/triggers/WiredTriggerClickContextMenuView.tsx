import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

export const WiredTriggerClickContextMenuView: FC<{}> = () =>
{
    const [ buttonId, setButtonId ] = useState<string>('');
    const { trigger = null, setStringParam = null } = useWired();

    const save = () => setStringParam(buttonId.trim());

    useEffect(() =>
    {
        if(!trigger) return;
        setButtonId(trigger.stringData || '');
    }, [ trigger ]);

    return (
        <WiredTriggerBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 1 }>
                <Text bold>ID del botón (Button id):</Text>
                <input
                    type="text"
                    className="form-control form-control-sm"
                    maxLength={ 48 }
                    placeholder="Ej: give_cookie"
                    value={ buttonId }
                    onChange={ e => setButtonId(e.target.value) }
                />
                <Text small>Debe coincidir con el ID configurado en el Complemento Global de Menú Contextual.</Text>
            </Column>
        </WiredTriggerBaseView>
    );
};
