import { FC } from 'react';
import { WiredFurniType } from '../../../../api';
import { Text } from '../../../../common';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';

export const WiredTriggerUiClosedView: FC<{}> = () =>
{
    return (
        <WiredTriggerBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID } hasSpecialInput={ false } save={ null }>
            <Text small>Selecciona los furnis de Interfaz WIRED que activarán esta pila cuando el usuario cierre la ventana.</Text>
        </WiredTriggerBaseView>
    );
};
