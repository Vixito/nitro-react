import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export const WiredActionCloseUiView: FC<{}> = () =>
{
    const [ groupId, setGroupId ] = useState<string>('');
    const [ scope, setScope ] = useState<number>(0);
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        setIntParams([ scope ]);
        setStringParam(groupId.trim());
    };

    useEffect(() =>
    {
        if(!trigger) return;
        setGroupId(trigger.stringData || '');
        const sc = (trigger.intData && trigger.intData.length > 0) ? trigger.intData[0] : 0;
        setScope(sc === 1 ? 1 : 0);
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>Grupo de ventana (opcional):</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 48 }
                        placeholder="Vacío = cerrar seleccionadas o todas"
                        value={ groupId }
                        onChange={ e => setGroupId(e.target.value) }
                    />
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
                <Text small>Puedes seleccionar furnis de Interfaz WIRED específicos o cerrar por Grupo de ventana.</Text>
            </Column>
        </WiredActionBaseView>
    );
};
