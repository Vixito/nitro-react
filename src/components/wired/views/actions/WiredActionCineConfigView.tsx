import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export type CineConfigMode =
    | 'control'
    | 'stop'
    | 'move'
    | 'zoom'
    | 'follow'
    | 'shake'
    | 'fx'
    | 'darkness'
    | 'speech'
    | 'close_speech'
    | 'options';

interface WiredActionCineConfigViewProps
{
    mode: CineConfigMode;
}

const FX_OPTIONS = [
    { value: 'none', label: 'Ninguno' },
    { value: 'grayscale', label: 'Blanco y negro' },
    { value: 'sepia', label: 'Sepia' },
    { value: 'blur', label: 'Desenfoque' },
    { value: 'vignette', label: 'Viñeta' },
    { value: 'invert', label: 'Invertir colores' },
    { value: 'flash', label: 'Destello' }
];

export const WiredActionCineConfigView: FC<WiredActionCineConfigViewProps> = props =>
{
    const { mode } = props;
    const [ p1, setP1 ] = useState<number>(0);
    const [ p2, setP2 ] = useState<number>(0);
    const [ p3, setP3 ] = useState<number>(0);
    const [ text, setText ] = useState<string>('');
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        setIntParams([ p1, p2, p3 ]);
        if(setStringParam) setStringParam(text);
    };

    useEffect(() =>
    {
        if(!trigger) return;
        const ints = trigger.intData || [];
        setP1(ints.length > 0 ? ints[0] : (mode === 'zoom' ? 120 : (mode === 'shake' ? 6 : (mode === 'fx' ? 80 : (mode === 'darkness' ? 65 : (mode === 'speech' ? 5000 : 0))))));
        setP2(ints.length > 1 ? ints[1] : (mode === 'zoom' ? 500 : (mode === 'shake' ? 600 : (mode === 'darkness' ? 35 : 0))));
        setP3(ints.length > 2 ? ints[2] : (mode === 'move' ? 600 : 0));
        setText(trigger.stringData || (mode === 'fx' ? 'none' : ''));
    }, [ trigger, mode ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 1 }>
                { mode === 'control' && (
                    <>
                        <Flex alignItems="center" gap={ 1 }>
                            <input type="checkbox" checked={ p1 === 0 } onChange={ e => setP1(e.target.checked ? 0 : 1) } />
                            <Text small>Bloquear movimiento manual</Text>
                        </Flex>
                        <Flex alignItems="center" gap={ 1 }>
                            <input type="checkbox" checked={ p2 === 0 } onChange={ e => setP2(e.target.checked ? 0 : 1) } />
                            <Text small>Mostrar bandas cinematográficas</Text>
                        </Flex>
                        <Flex alignItems="center" gap={ 1 }>
                            <input type="checkbox" checked={ p3 === 1 } onChange={ e => setP3(e.target.checked ? 1 : 0) } />
                            <Text small>Permitir saltar escena</Text>
                        </Flex>
                    </>
                ) }

                { mode === 'stop' && (
                    <Text small>Libera la cámara cinematográfica del usuario y restaura el zoom/posición normal.</Text>
                ) }

                { mode === 'move' && (
                    <>
                        <Text bold>Desplazamiento horizontal (px):</Text>
                        <input type="number" className="form-control form-control-sm" value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                        <Text bold>Desplazamiento vertical (px):</Text>
                        <input type="number" className="form-control form-control-sm" value={ p2 } onChange={ e => setP2(Number(e.target.value)) } />
                        <Text bold>Duración de transición (ms):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 15000 } value={ p3 } onChange={ e => setP3(Number(e.target.value)) } />
                    </>
                ) }

                { mode === 'zoom' && (
                    <>
                        <Text bold>Nivel de zoom (%):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 50 } max={ 300 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                        <Text bold>Duración de transición (ms):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 15000 } value={ p2 } onChange={ e => setP2(Number(e.target.value)) } />
                    </>
                ) }

                { mode === 'follow' && (
                    <>
                        <Text bold>Objetivo:</Text>
                        <select className="form-select form-select-sm" value={ p1 } onChange={ e => setP1(Number(e.target.value)) }>
                            <option value={ 0 }>Centrar en la sala / usuario</option>
                            <option value={ 1 }>Seguir objeto activo</option>
                        </select>
                    </>
                ) }

                { mode === 'shake' && (
                    <>
                        <Text bold>Intensidad (1 a 20):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 1 } max={ 20 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                        <Text bold>Duración de sacudida (ms):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 100 } max={ 10000 } value={ p2 } onChange={ e => setP2(Number(e.target.value)) } />
                    </>
                ) }

                { mode === 'fx' && (
                    <>
                        <Text bold>Filtro de cámara:</Text>
                        <select className="form-select form-select-sm" value={ text || 'none' } onChange={ e => setText(e.target.value) }>
                            { FX_OPTIONS.map(o => <option key={ o.value } value={ o.value }>{ o.label }</option>) }
                        </select>
                        <Text bold>Intensidad (0 a 100):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 100 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                        <Text bold>Duración (ms, 0 = fija):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 30000 } value={ p2 } onChange={ e => setP2(Number(e.target.value)) } />
                    </>
                ) }

                { mode === 'darkness' && (
                    <>
                        <Text bold>Opacidad (0 a 100):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 100 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                        <Text bold>Radio del foco (%):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 0 } max={ 100 } value={ p2 } onChange={ e => setP2(Number(e.target.value)) } />
                    </>
                ) }

                { mode === 'speech' && (
                    <>
                        <Text bold>Hablante|Mensaje:</Text>
                        <input
                            type="text"
                            className="form-control form-control-sm"
                            maxLength={ 300 }
                            placeholder="Ej: Frank|¡Bienvenido, %user%!"
                            value={ text }
                            onChange={ e => setText(e.target.value) }
                        />
                        <Text bold>Duración en pantalla (ms):</Text>
                        <input type="number" className="form-control form-control-sm" min={ 500 } max={ 30000 } value={ p1 } onChange={ e => setP1(Number(e.target.value)) } />
                    </>
                ) }

                { mode === 'close_speech' && (
                    <Text small>Cierra el diálogo cinematográfico activo para el usuario.</Text>
                ) }

                { mode === 'options' && (
                    <>
                        <Flex alignItems="center" gap={ 1 }>
                            <input type="checkbox" checked={ p1 === 0 } onChange={ e => setP1(e.target.checked ? 0 : 1) } />
                            <Text small>Bandas cinematográficas</Text>
                        </Flex>
                        <Flex alignItems="center" gap={ 1 }>
                            <input type="checkbox" checked={ p2 === 1 } onChange={ e => setP2(e.target.checked ? 1 : 0) } />
                            <Text small>Permitir botón Saltar escena</Text>
                        </Flex>
                    </>
                ) }
            </Column>
        </WiredActionBaseView>
    );
}
