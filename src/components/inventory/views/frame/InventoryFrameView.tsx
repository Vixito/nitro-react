import { FC, useEffect, useState } from 'react';
import { GetSessionDataManager } from '../../../../api';
import { notifyProfileSkinUpdated } from '../../../../api/profile/ProfileSkinService';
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
        description: 'Marco pixel-art con luna, cristales, nubes nocturnas y fondo de río estelar para perfil e InfoStand.',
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
        let cancelled = false;

        fetch(`/api/client/profile-skin/${ userId }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(cancelled || !data || !data.success) return;
                const rawSkin = typeof data.skinId === 'string' ? data.skinId : 'none';
                const effectiveSkin = data.hideFrame ? 'none' : rawSkin;
                setEquippedId(effectiveSkin);
                setSelectedId(effectiveSkin === 'none' ? 'habbten_nocturno' : effectiveSkin);
                if(Array.isArray(data.available) && data.available.length)
                {
                    setAvailableIds(data.available);
                }
            })
            .catch(() => {});

        const onSkinUpdated = (e: Event) =>
        {
            const detail = (e as CustomEvent<{ userId?: number; skinId?: string; hideFrame?: boolean }>).detail;
            if(!detail || detail.userId !== userId) return;
            const rawSkin = typeof detail.skinId === 'string' ? detail.skinId : 'none';
            const effectiveSkin = detail.hideFrame ? 'none' : rawSkin;
            setEquippedId(effectiveSkin);
        };

        window.addEventListener('habbten-profile-skin-updated', onSkinUpdated);
        return () =>
        {
            cancelled = true;
            window.removeEventListener('habbten-profile-skin-updated', onSkinUpdated);
        };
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
                const finalSkin = data.hideFrame ? 'none' : (data.skinId || skinId);
                setEquippedId(finalSkin);
                notifyProfileSkinUpdated(GetSessionDataManager().userId, data.skinId || skinId, Boolean(data.hideFrame));
            }
        }
        catch {}
        finally { setBusy(false); }
    };

    return (
        <Grid columnCount={ 7 } overflow="hidden" fullHeight className="inventory-frame-view">
            <Column size={ 4 } overflow="auto" gap={ 1 } className="inventory-frame-list-col">
                <div className="inventory-frame-grid" style={ { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 } }>
                    { unlockedFrames.map(frame => (
                        <LayoutGridItem
                            key={ frame.id }
                            itemActive={ selectedId === frame.id }
                            itemCount={ equippedId === frame.id ? 1 : 0 }
                            onClick={ () => setSelectedId(frame.id) }
                            className="inventory-frame-tile"
                            style={ { height: 50, position: 'relative', overflow: 'hidden' } }
                        >
                            { frame.previewBg ? (
                                <img
                                    src={ frame.previewBg }
                                    alt={ frame.name }
                                    className="inventory-frame-thumb"
                                    style={ { width: 30, height: 42, objectFit: 'cover', imageRendering: 'pixelated', border: '1px solid #161d34' } }
                                />
                            ) : (
                                <Text small bold center className="inventory-frame-classic-lbl">Clásico</Text>
                            ) }
                        </LayoutGridItem>
                    )) }
                </div>
            </Column>
            <Column justifyContent="between" size={ 3 } overflow="hidden" gap={ 2 } className="inventory-frame-detail-col">
                { selectedFrame && (
                    <>
                        <Column gap={ 2 } className="inventory-frame-detail-top">
                            <div
                                className="inventory-frame-preview-card"
                                style={ {
                                    position: 'relative',
                                    width: '100%',
                                    height: 112,
                                    borderRadius: 4,
                                    border: selectedFrame.id === 'habbten_nocturno' ? '2px solid #182346' : '1px solid #666',
                                    background: selectedFrame.id === 'habbten_nocturno' ? '#ecece7' : '#e2e2dc',
                                    overflow: 'hidden',
                                    boxShadow: selectedFrame.id === 'habbten_nocturno' ? '0 0 0 1px #e6b83e' : 'none',
                                    flexShrink: 0
                                } }
                            >
                                <div
                                    className="inventory-frame-preview-hdr"
                                    style={ {
                                        height: 20,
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
                                <div className="inventory-frame-preview-body" style={ { padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 8 } }>
                                    <div
                                        style={ {
                                            width: 44,
                                            height: 70,
                                            backgroundImage: selectedFrame.previewBg ? `url(${ selectedFrame.previewBg })` : undefined,
                                            backgroundSize: 'cover',
                                            backgroundColor: '#cfcfc9',
                                            border: '1px solid #444',
                                            imageRendering: 'pixelated',
                                            flexShrink: 0
                                        } }
                                    />
                                    <div style={ { flex: 1, display: 'flex', flexDirection: 'column', gap: 5 } }>
                                        <div style={ { height: 7, width: '78%', background: '#9da5b0', borderRadius: 2 } } />
                                        <div style={ { height: 5, width: '58%', background: '#c4c9d0', borderRadius: 2 } } />
                                        <div style={ { height: 5, width: '68%', background: '#c4c9d0', borderRadius: 2 } } />
                                        <div style={ { display: 'flex', gap: 4, marginTop: 4 } }>
                                            <div style={ { width: 16, height: 16, background: '#cfd4da', borderRadius: 2 } } />
                                            <div style={ { width: 16, height: 16, background: '#cfd4da', borderRadius: 2 } } />
                                            <div style={ { width: 16, height: 16, background: '#cfd4da', borderRadius: 2 } } />
                                        </div>
                                    </div>
                                </div>
                                { selectedFrame.id === 'habbten_nocturno' && (
                                    <>
                                        <img src={ skinNocturnoCornerTlImg } alt="" style={ { position: 'absolute', top: -6, left: -6, width: 46, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        <img src={ skinNocturnoCornerTrImg } alt="" style={ { position: 'absolute', top: -6, right: -6, width: 50, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        <img src={ skinNocturnoCornerBlImg } alt="" style={ { position: 'absolute', bottom: -5, left: -5, width: 52, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        <img src={ skinNocturnoCornerBrImg } alt="" style={ { position: 'absolute', bottom: -5, right: -5, width: 54, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                    </>
                                ) }
                            </div>
                            <Column gap={ 1 } className="inventory-frame-meta">
                                <Text bold className="inventory-frame-title">{ selectedFrame.name }</Text>
                                <Text small className="inventory-frame-desc">{ selectedFrame.description }</Text>
                            </Column>
                        </Column>
                        <Flex gap={ 2 } className="inventory-frame-actions" style={ { flexShrink: 0 } }>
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
