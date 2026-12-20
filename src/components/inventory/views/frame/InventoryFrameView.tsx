import { FC, useEffect, useState } from 'react';
import { GetSessionDataManager } from '../../../../api';
import { Button, Column, Flex, Grid, LayoutGridItem, Text } from '../../../../common';
import skinNocturnoHeaderImg from '../../../../assets/images/profile-skins/profile_skin_nocturno_header.png';
import skinNocturnoAvatarBgImg from '../../../../assets/images/profile-skins/profile_skin_nocturno_avatar_bg.png';
import skinNocturnoCornerTlImg from '../../../../assets/images/profile-skins/profile_skin_nocturno_corner_tl.png';
import skinNocturnoCornerTrImg from '../../../../assets/images/profile-skins/profile_skin_nocturno_corner_tr.png';
import skinNocturnoCornerBlImg from '../../../../assets/images/profile-skins/profile_skin_nocturno_corner_bl.png';
import skinNocturnoCornerBrImg from '../../../../assets/images/profile-skins/profile_skin_nocturno_corner_br.png';

interface ProfileFrameDef
{
    id: string;
    name: string;
    description: string;
    previewBg?: string;
    thumbImg?: string;
}

const PROFILE_FRAMES: ProfileFrameDef[] = [
    {
        id: 'none',
        name: 'Clásico (Sin marco)',
        description: 'Perfil estándar de Habbten sin marco decorativo.'
    },
    {
        id: 'habbten_nocturno',
        name: 'Nocturno Estelar',
        description: 'Marco pixel-art completo con luna, cristales, nubes nocturnas, farola, trofeo y fondo de río estelar.',
        previewBg: skinNocturnoAvatarBgImg,
        thumbImg: skinNocturnoCornerTlImg
    }
];

export const InventoryFrameView: FC<{}> = () =>
{
    const [ equippedId, setEquippedId ] = useState<string>('none');
    const [ selectedId, setSelectedId ] = useState<string>('habbten_nocturno');
    const [ availableIds, setAvailableIds ] = useState<string[]>([ 'none', 'habbten_nocturno' ]);
    const [ busy, setBusy ] = useState<boolean>(false);

    useEffect(() =>
    {
        const userId = GetSessionDataManager().userId;
        if(!userId) return;
        fetch(`/api/client/profile-skin/${ userId }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(data && data.success)
                {
                    const eq = typeof data.skinId === 'string' ? data.skinId : 'none';
                    setEquippedId(eq);
                    setSelectedId(eq === 'none' ? 'habbten_nocturno' : eq);
                    if(Array.isArray(data.available) && data.available.length)
                    {
                        setAvailableIds(data.available);
                    }
                }
            })
            .catch(() => {});
    }, []);

    const unlockedFrames = PROFILE_FRAMES.filter(f => f.id === 'none' || availableIds.includes(f.id));
    const selectedFrame = unlockedFrames.find(f => f.id === selectedId) || unlockedFrames[0];
    const isSelectedEquipped = selectedFrame?.id === equippedId;

    const applySkin = async (skinId: string) =>
    {
        if(busy) return;
        setBusy(true);
        try
        {
            const res = await fetch('/api/client/profile-skin', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ skinId, hideFrame: false })
            });
            const data = await res.json();
            if(data && data.success)
            {
                setEquippedId(data.skinId || skinId);
                window.dispatchEvent(new CustomEvent('habbten-profile-skin-updated', {
                    detail: { userId: GetSessionDataManager().userId, skinId: data.skinId || skinId, hideFrame: false }
                }));
            }
        }
        catch {}
        finally { setBusy(false); }
    };

    return (
        <Grid columnCount={ 7 } overflow="hidden" fullHeight>
            <Column size={ 4 } overflow="auto" gap={ 1 }>
                <div style={ { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 } }>
                    { unlockedFrames.map(frame => (
                        <LayoutGridItem
                            key={ frame.id }
                            itemActive={ selectedId === frame.id }
                            itemCount={ equippedId === frame.id ? 1 : 0 }
                            onClick={ () => setSelectedId(frame.id) }
                            style={ { height: 54, position: 'relative', overflow: 'hidden' } }
                        >
                            { frame.previewBg ? (
                                <img
                                    src={ frame.previewBg }
                                    alt={ frame.name }
                                    style={ { width: 34, height: 46, objectFit: 'cover', imageRendering: 'pixelated', border: '1px solid #161d34' } }
                                />
                            ) : (
                                <Text small bold center>Clásico</Text>
                            ) }
                        </LayoutGridItem>
                    )) }
                </div>
            </Column>
            <Column justifyContent="between" size={ 3 } overflow="auto" gap={ 2 }>
                { selectedFrame && (
                    <>
                        <Column gap={ 2 }>
                            <div
                                style={ {
                                    position: 'relative',
                                    width: '100%',
                                    height: 150,
                                    borderRadius: 6,
                                    border: selectedFrame.id === 'habbten_nocturno' ? '2px solid #182346' : '1px solid #999',
                                    background: selectedFrame.id === 'habbten_nocturno' ? '#ecece7' : '#e2e2dc',
                                    overflow: 'hidden',
                                    boxShadow: selectedFrame.id === 'habbten_nocturno' ? '0 0 0 2px #e6b83e' : 'none'
                                } }
                            >
                                <div
                                    style={ {
                                        height: 22,
                                        backgroundImage: selectedFrame.id === 'habbten_nocturno' ? `url(${ skinNocturnoHeaderImg })` : undefined,
                                        backgroundColor: '#367897',
                                        backgroundSize: '100% 100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#fff',
                                        fontSize: 10,
                                        fontWeight: 700
                                    } }
                                >
                                    Perfil del usuario
                                </div>
                                <div style={ { padding: 10, display: 'flex', alignItems: 'center', gap: 10 } }>
                                    <div
                                        style={ {
                                            width: 52,
                                            height: 82,
                                            backgroundImage: selectedFrame.previewBg ? `url(${ selectedFrame.previewBg })` : undefined,
                                            backgroundSize: 'cover',
                                            backgroundColor: '#cfcfc9',
                                            border: '1px solid #555',
                                            imageRendering: 'pixelated'
                                        } }
                                    />
                                    <div style={ { flex: 1, fontSize: 10, color: '#333' } }>
                                        <div style={ { fontWeight: 700, marginBottom: 4 } }>{ selectedFrame.name }</div>
                                        <div style={ { opacity: 0.8 } }>{ selectedFrame.description }</div>
                                    </div>
                                </div>
                                { selectedFrame.id === 'habbten_nocturno' && (
                                    <>
                                        <img src={ skinNocturnoCornerTlImg } alt="" style={ { position: 'absolute', top: -6, left: -6, width: 54, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        <img src={ skinNocturnoCornerTrImg } alt="" style={ { position: 'absolute', top: -6, right: -6, width: 58, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        <img src={ skinNocturnoCornerBlImg } alt="" style={ { position: 'absolute', bottom: -5, left: -5, width: 62, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        <img src={ skinNocturnoCornerBrImg } alt="" style={ { position: 'absolute', bottom: -5, right: -5, width: 64, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                    </>
                                ) }
                            </div>
                            <Column gap={ 1 }>
                                <Text bold>{ selectedFrame.name }</Text>
                                <Text small>{ selectedFrame.description }</Text>
                            </Column>
                        </Column>
                        <Flex gap={ 2 }>
                            { isSelectedEquipped && selectedFrame.id !== 'none' ? (
                                <Button fullWidth variant="danger" disabled={ busy } onClick={ () => applySkin('none') }>
                                    Quitar marco
                                </Button>
                            ) : (
                                <Button fullWidth variant="success" disabled={ busy || isSelectedEquipped } onClick={ () => applySkin(selectedFrame.id) }>
                                    { isSelectedEquipped ? 'En uso' : 'Usar marco' }
                                </Button>
                            ) }
                        </Flex>
                    </>
                ) }
            </Column>
        </Grid>
    );
};
