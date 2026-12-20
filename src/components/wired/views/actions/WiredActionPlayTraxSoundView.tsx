import { FC, useEffect, useState } from 'react';
import { WiredFurniType } from '../../../../api';
import { playWiredTraxSound, WIRED_TRAX_SOUNDS } from '../../../../api/wired/WiredUiBridge';
import { Button, Column, Flex, Text } from '../../../../common';
import { useWired } from '../../../../hooks';
import { WiredActionBaseView } from './WiredActionBaseView';

export const WiredActionPlayTraxSoundView: FC<{}> = () =>
{
    const [ soundId, setSoundId ] = useState<string>('game_coin');
    const [ volume, setVolume ] = useState<number>(80);
    const [ scope, setScope ] = useState<number>(1);
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();

    const save = () =>
    {
        setIntParams([ volume, scope ]);
        setStringParam(soundId);
    };

    useEffect(() =>
    {
        if(!trigger) return;
        setSoundId(trigger.stringData || 'game_coin');
        if(trigger.intData && trigger.intData.length >= 1) setVolume(Math.max(5, Math.min(100, trigger.intData[0] || 80)));
        if(trigger.intData && trigger.intData.length >= 2) setScope(trigger.intData[1] === 0 ? 0 : 1);
    }, [ trigger ]);

    return (
        <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ true } save={ save }>
            <Column gap={ 2 }>
                <Column gap={ 1 }>
                    <Text bold>Sonido Trax / Game SFX:</Text>
                    <Flex gap={ 1 }>
                        <select
                            className="form-select form-select-sm flex-grow-1"
                            value={ soundId }
                            onChange={ e => setSoundId(e.target.value) }
                        >
                            { WIRED_TRAX_SOUNDS.map(s => (
                                <option key={ s.id } value={ s.id }>[{ s.pack }] { s.label }</option>
                            )) }
                        </select>
                        <Button size="sm" variant="secondary" onClick={ () => playWiredTraxSound(soundId, volume) }>
                            Probar
                        </Button>
                    </Flex>
                </Column>
                <Column gap={ 1 }>
                    <Text bold>Volumen: { volume }%</Text>
                    <input
                        type="range"
                        min={ 10 }
                        max={ 100 }
                        step={ 5 }
                        value={ volume }
                        onChange={ e => setVolume(Number(e.target.value)) }
                    />
                </Column>
                <Column gap={ 1 }>
                    <Text bold>Reproducir para:</Text>
                    <select
                        className="form-select form-select-sm"
                        value={ scope }
                        onChange={ e => setScope(Number(e.target.value)) }
                    >
                        <option value={ 1 }>Toda la sala</option>
                        <option value={ 0 }>Solo usuario desencadenante</option>
                    </select>
                </Column>
            </Column>
        </WiredActionBaseView>
    );
};
