import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export const WiredActionContextMenuItemView: FC<{}> = () =>
{
    const [ buttonId, setButtonId ] = useState<string>('accion_1');
    const [ buttonText, setButtonText ] = useState<string>('Acción personalizada');
    const [ targetUsers, setTargetUsers ] = useState<boolean>(true);
    const [ removeMode, setRemoveMode ] = useState<boolean>(false);
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        let mask = targetUsers ? 1 : 0;
        if(mask === 0) mask = 1;
        if(removeMode) mask |= 8;
        setIntParams([ mask ]);
        setStringParam(`${ buttonId.trim() }|${ buttonText.trim() }`);
    };

    useEffect(() =>
    {
        if(!trigger) return;
        const raw = trigger.stringData || '';
        const [ id = 'accion_1', txt = 'Acción personalizada' ] = raw.split('|');
        setButtonId(id);
        setButtonText(txt);
        const mask = (trigger.intData && trigger.intData.length > 0) ? trigger.intData[0] : 1;
        setTargetUsers((mask & 1) !== 0);
        setRemoveMode((mask & 8) !== 0);
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>ID del botón (para Causante Entrada de UI):</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 40 }
                        placeholder="ej: menu_duelo"
                        value={ buttonId }
                        onChange={ e => setButtonId(e.target.value) }
                    />
                </Column>
                <Column gap={ 1 }>
                    <Text bold>Texto visible en el menú contextual:</Text>
                    <input
                        type="text"
                        className="form-control form-control-sm"
                        maxLength={ 48 }
                        placeholder="Ej: Retar a duelo"
                        value={ buttonText }
                        onChange={ e => setButtonText(e.target.value) }
                    />
                </Column>
                <Flex alignItems="center" gap={ 2 }>
                    <input
                        type="checkbox"
                        className="form-check-input"
                        checked={ targetUsers }
                        onChange={ e => setTargetUsers(e.target.checked) }
                    />
                    <Text small>Mostrar al hacer clic en avatares de la sala</Text>
                </Flex>
                <Flex alignItems="center" gap={ 2 }>
                    <input
                        type="checkbox"
                        className="form-check-input"
                        checked={ removeMode }
                        onChange={ e => setRemoveMode(e.target.checked) }
                    />
                    <Text small>Quitar este botón del menú en lugar de añadirlo</Text>
                </Flex>
            </Column>
        </WiredActionBaseView>
    );
};
