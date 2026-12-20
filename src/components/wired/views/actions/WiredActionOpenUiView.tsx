import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export const WiredActionOpenUiView: FC<{}> = () =>
{
    const [ closeExisting, setCloseExisting ] = useState<boolean>(true);
    const [ scope, setScope ] = useState<number>(0);
    const { trigger = null, setIntParams = null } = useWired();

    const save = () => setIntParams([ closeExisting ? 1 : 0, scope ]);

    useEffect(() =>
    {
        if(!trigger) return;
        const ints = trigger.intData || [];
        setCloseExisting(ints.length > 0 ? ints[0] === 1 : true);
        setScope(ints.length > 1 && ints[1] === 1 ? 1 : 0);
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>Ventana existente:</Text>
                    <Flex alignItems="center" gap={ 2 }>
                        <input
                            type="checkbox"
                            className="form-check-input"
                            checked={ closeExisting }
                            onChange={ e => setCloseExisting(e.target.checked) }
                        />
                        <Text small>Cerrar ventana existente del mismo grupo</Text>
                    </Flex>
                </Column>
                <Column gap={ 1 }>
                    <Text bold>Fuente de usuarios:</Text>
                    <select
                        className="form-select form-select-sm"
                        value={ scope }
                        onChange={ e => setScope(Number(e.target.value)) }
                    >
                        <option value={ 0 }>Usar el usuario desencadenante</option>
                        <option value={ 1 }>Todos los usuarios de la sala</option>
                    </select>
                </Column>
                <Text small>Selecciona en la sala el furni Interfaz WIRED (Notificación, Advertencia, Confirmación o Teclado) que deseas abrir.</Text>
            </Column>
        </WiredActionBaseView>
    );
};
