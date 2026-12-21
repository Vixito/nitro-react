import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export type Phase3ConfigMode =
    | 'send_message'
    | 'send_dataframe'
    | 'give_currency'
    | 'place_furni'
    | 'log'
    | 'neg_log'
    | 'progress_ach';

interface WiredActionPhase3ConfigViewProps
{
    mode: Phase3ConfigMode;
}

export const WiredActionPhase3ConfigView: FC<WiredActionPhase3ConfigViewProps> = props =>
{
    const { mode } = props;
    const [ p1, setP1 ] = useState<number>(0);
    const [ p2, setP2 ] = useState<number>(0);
    const [ text, setText ] = useState<string>('');
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        if(setIntParams) setIntParams(mode === 'place_furni' ? [ p1, p2 ] : [ p1 ]);
        if(setStringParam) setStringParam(text);
    };

    useEffect(() =>
    {
        if(!trigger) return;
        const ints = trigger.intData || [];
        setP1(ints.length > 0 ? ints[0] : (mode === 'give_currency' ? 1 : 0));
        setP2(ints.length > 1 ? ints[1] : 0);
        setText(trigger.stringData || '');
    }, [ trigger, mode ]);

    const requiresFurni = mode === 'place_furni'
        ? WiredFurniType.STUFF_SELECTION_OPTION_BY_ID_BY_TYPE_OR_FROM_CONTEXT
        : WiredFurniType.STUFF_SELECTION_OPTION_NONE;

    return (
        <WiredActionBaseView requiresFurni={ requiresFurni } hasSpecialInput={ true } save={ save }>
            <Column gap={ 1 }>
                { mode === 'send_message' && (
                    <>
                        <Text bold>Canal|Mensaje:</Text>
                        <input type="text" className="form-control form-control-sm" maxLength={ 300 } placeholder="Ej: eventos|¡Hola %user%!" value={ text } onChange={ e => setText(e.target.value) } />
                    </>
                ) }
                { mode === 'send_dataframe' && (
                    <>
                        <Text bold>Canal|Variables (separadas por coma):</Text>
                        <input type="text" className="form-control form-control-sm" maxLength={ 300 } placeholder="Ej: marcador|puntos,ronda" value={ text } onChange={ e => setText(e.target.value) } />
                    </>
                ) }
                { mode === 'give_currency' && (
                    <>
                        <Text bold>Cantidad de créditos del cofre:</Text>
                        <input type="number" className="form-control form-control-sm" min={ 1 } max={ 10000 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                    </>
                ) }
                { mode === 'place_furni' && (
                    <>
                        <Text bold>Coordenada X:</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 100 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                        <Text bold>Coordenada Y:</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 100 } value={ p2 } onChange={ e => setP2(Number(e.target.value)) } />
                    </>
                ) }
                { (mode === 'log' || mode === 'neg_log') && (
                    <>
                        <Text bold>{ mode === 'log' ? 'Mensaje de registro:' : 'Mensaje de advertencia:' }</Text>
                        <input type="text" className="form-control form-control-sm" maxLength={ 300 } placeholder="Ej: Activado por %user%" value={ text } onChange={ e => setText(e.target.value) } />
                    </>
                ) }
                { mode === 'progress_ach' && (
                    <>
                        <Text bold>Nombre del logro (grupo ACH):</Text>
                        <input type="text" className="form-control form-control-sm" maxLength={ 100 } placeholder="Ej: RoomEntry" value={ text } onChange={ e => setText(e.target.value) } />
                        <Text small>Requiere sala de Staff o complemento Habilitador de Logros.</Text>
                    </>
                ) }
            </Column>
        </WiredActionBaseView>
    );
}
