import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export const WiredActionPetMoveToFurniView: FC<{}> = () =>
{
    const [ petName, setPetName ] = useState<string>('');
    const { trigger = null, setStringParam = null } = useWired();

    const save = () => setStringParam(petName.trim());

    useEffect(() =>
    {
        if(!trigger) return;
        setPetName(trigger.stringData || '');
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID } hasSpecialInput={ true } save={ save }>
            <Column gap={ 1 }>
                <Text bold>Nombre de la mascota (vacío = todas):</Text>
                <input
                    type="text"
                    className="form-control form-control-sm"
                    maxLength={ 48 }
                    placeholder="Ej: Firulais (o vacío para mover todas)"
                    value={ petName }
                    onChange={ e => setPetName(e.target.value) }
                />
                <Text small>Selecciona los furnis destino hacia donde caminará la mascota.</Text>
            </Column>
        </WiredActionBaseView>
    );
};
