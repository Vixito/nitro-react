import { FC, useEffect, useState } from 'react';
import { GetSessionDataManager } from '../../../../api';
import { getProfileSkinAssets, notifyProfileSkinUpdated, PROFILE_FRAMES_CATALOG } from '../../../../api/profile/ProfileSkinService';
import { Button, Column, Flex, Grid, LayoutGridItem, Text } from '../../../../common';

export const InventoryFrameView: FC<{}> = () =>
{
    const [ equippedId, setEquippedId ] = useState<string>('none');
    const [ selectedId, setSelectedId ] = useState<string>('habbten_nocturno');
    const [ availableIds, setAvailableIds ] = useState<string[]>([ 'none', 'habbten_nocturno', 'mew_dream' ]);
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
                const list = Array.isArray(data.ownedFrames) ? data.ownedFrames : (Array.isArray(data.available) ? data.available : []);
                if(list.length) setAvailableIds(list);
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

    const unlockedFrames = PROFILE_FRAMES_CATALOG.filter(f => f.id === 'none' || availableIds.includes(f.id));
    const selectedFrame = unlockedFrames.find(f => f.id === selectedId) || unlockedFrames[0];
    const selectedAssets = (selectedFrame && !selectedFrame.isOverlay) ? getProfileSkinAssets(selectedFrame.id) : null;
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
                notifyProfileSkinUpdated(GetSessionDataManager().userId, data.skinId || skinId, Boolean(data.hideFrame), data.bgId, data.bannerId);
            }
        }
        catch {}
        finally { setBusy(false); }
    };

    return (
        <Grid columnCount={ 7 } overflow="hidden" fullHeight className="inventory-frame-view">
            <Column size={ 4 } overflow="auto" gap={ 1 } className="inventory-frame-list-col">
                <div className="inventory-frame-grid" style={ { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 } }>
                    { unlockedFrames.map(frame =>
                    {
                        const assets = !frame.isOverlay ? getProfileSkinAssets(frame.id) : null;
                        return (
                            <LayoutGridItem
                                key={ frame.id }
                                itemActive={ selectedId === frame.id }
                                itemCount={ equippedId === frame.id ? 1 : 0 }
                                onClick={ () => setSelectedId(frame.id) }
                                className="inventory-frame-tile"
                                style={ { height: 64, position: 'relative', overflow: 'hidden', borderRadius: 6, background: frame.isOverlay ? '#dfe4ea' : undefined, padding: frame.isOverlay ? 3 : undefined } }
                            >
                                { frame.isOverlay && frame.overlayUrl ? (
                                    <img
                                        src={ frame.thumbUrl || frame.overlayUrl }
                                        alt={ frame.name }
                                        style={ { width: '100%', height: '100%', objectFit: 'contain', borderRadius: 4 } }
                                    />
                                ) : assets ? (
                                    <img
                                        src={ assets.cornerBr }
                                        alt={ frame.name }
                                        className="inventory-frame-thumb"
                                        style={ { width: 46, height: 42, objectFit: 'contain', imageRendering: 'pixelated' } }
                                    />
                                ) : (
                                    <Text small bold center className="inventory-frame-classic-lbl">Clásico</Text>
                                ) }
                            </LayoutGridItem>
                        );
                    }) }
                </div>
            </Column>
            <Column justifyContent="between" size={ 3 } overflow="auto" gap={ 2 } className="inventory-frame-detail-col pe-1" style={ { minHeight: 0, overflowY: 'auto' } }>
                { selectedFrame && (
                    <>
                        <Column gap={ 2 } className="inventory-frame-detail-top" style={ { flexShrink: 0 } }>
                            { selectedFrame.isOverlay && selectedFrame.overlayUrl ? (
                                <div
                                    className="inventory-frame-preview-card"
                                    style={ {
                                        position: 'relative',
                                        width: 158,
                                        height: 142,
                                        margin: '0 auto',
                                        borderRadius: 6,
                                        background: '#dfe4ea',
                                        border: '1px solid #9aa5b1',
                                        padding: 4,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    } }
                                >
                                    <img
                                        src={ selectedFrame.thumbUrl || selectedFrame.overlayUrl }
                                        alt={ selectedFrame.name }
                                        style={ { width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', pointerEvents: 'none' } }
                                    />
                                </div>
                            ) : (
                                <div style={ { padding: '8px 6px', flexShrink: 0 } }>
                                    <div
                                        className="inventory-frame-preview-card"
                                        style={ {
                                            position: 'relative',
                                            width: '100%',
                                            height: 112,
                                            borderRadius: 4,
                                            border: selectedAssets ? `2px solid ${ selectedFrame.borderCol || '#182346' }` : '1px solid #666',
                                            background: selectedAssets ? (selectedFrame.bgCol || '#ecece7') : '#e2e2dc',
                                            overflow: selectedAssets ? 'visible' : 'hidden',
                                            boxShadow: selectedAssets ? `0 0 0 1px ${ selectedFrame.ringCol || '#e6b83e' }` : 'none',
                                            flexShrink: 0
                                        } }
                                    >
                                        <div
                                            className="inventory-frame-preview-hdr"
                                            style={ {
                                                height: 20,
                                                backgroundImage: selectedAssets ? `url(${ selectedAssets.header })` : undefined,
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
                                            <div style={ { width: 44, height: 70, backgroundColor: '#cfcfc9', border: '1px solid #444', flexShrink: 0 } } />
                                            <div style={ { flex: 1, display: 'flex', flexDirection: 'column', gap: 5 } }>
                                                <div style={ { height: 7, width: '78%', background: '#9da5b0', borderRadius: 2 } } />
                                                <div style={ { height: 5, width: '58%', background: '#c4c9d0', borderRadius: 2 } } />
                                                <div style={ { height: 5, width: '68%', background: '#c4c9d0', borderRadius: 2 } } />
                                            </div>
                                        </div>
                                        { selectedAssets && (
                                            <>
                                                <img src={ selectedAssets.cornerTl } alt="" style={ { position: 'absolute', top: -6, left: -6, width: 44, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                                <img src={ selectedAssets.cornerTr } alt="" style={ { position: 'absolute', top: -6, right: -6, width: 48, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                                <img src={ selectedAssets.cornerBl } alt="" style={ { position: 'absolute', bottom: -5, left: -5, width: 48, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                                <img src={ selectedAssets.cornerBr } alt="" style={ { position: 'absolute', bottom: -5, right: -5, width: selectedFrame.id === 'mew_dream' ? 84 : 54, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                            </>
                                        ) }
                                    </div>
                                </div>
                            ) }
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
