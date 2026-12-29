import { FC, useEffect, useState } from 'react';
import { GetSessionDataManager } from '../../../../api';
import { notifyProfileSkinUpdated, PROFILE_BANNERS_CATALOG } from '../../../../api/profile/ProfileSkinService';
import { Button, Column, Flex, Grid, LayoutGridItem, Text } from '../../../../common';

export const InventoryBannerView: FC<{}> = () =>
{
    const [ equippedId, setEquippedId ] = useState<string>('none');
    const [ selectedId, setSelectedId ] = useState<string>('none');
    const [ availableIds, setAvailableIds ] = useState<string[]>([ 'none' ]);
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
                if(cancelled || !data?.success) return;
                const b = typeof data.bannerId === 'string' ? data.bannerId : 'none';
                setEquippedId(b);
                setSelectedId(b);
                if(Array.isArray(data.ownedBanners) && data.ownedBanners.length) setAvailableIds(data.ownedBanners);
            })
            .catch(() => {});

        const onUpdated = (e: Event) =>
        {
            const detail = (e as CustomEvent<{ userId?: number; bannerId?: string }>).detail;
            if(!detail || detail.userId !== userId || typeof detail.bannerId !== 'string') return;
            setEquippedId(detail.bannerId);
        };

        window.addEventListener('habbten-profile-skin-updated', onUpdated);
        return () =>
        {
            cancelled = true;
            window.removeEventListener('habbten-profile-skin-updated', onUpdated);
        };
    }, []);

    const unlocked = PROFILE_BANNERS_CATALOG.filter(b => b.id === 'none' || availableIds.includes(b.id));
    const selected = unlocked.find(b => b.id === selectedId) || unlocked[0];
    const isEquipped = selected?.id === equippedId;

    const applyBanner = async (bannerId: string) =>
    {
        if(busy) return;
        setBusy(true);
        try
        {
            const res = await fetch('/api/client/profile-skin', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bannerId })
            });
            const data = await res.json();
            if(data?.success)
            {
                setEquippedId(data.bannerId || bannerId);
                notifyProfileSkinUpdated(GetSessionDataManager().userId, data.skinId, Boolean(data.hideFrame), data.bgId, data.bannerId || bannerId);
            }
        }
        catch {}
        finally { setBusy(false); }
    };

    return (
        <Grid columnCount={ 7 } overflow="hidden" fullHeight className="inventory-frame-view">
            <Column size={ 4 } overflow="auto" gap={ 1 } className="inventory-frame-list-col">
                <div style={ { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 } }>
                    { unlocked.map(b => (
                        <LayoutGridItem
                            key={ b.id }
                            itemActive={ selectedId === b.id }
                            itemCount={ equippedId === b.id ? 1 : 0 }
                            onClick={ () => setSelectedId(b.id) }
                            style={ { height: 50, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' } }
                        >
                            { b.id === 'none' ? (
                                <Text small bold center>Clásico</Text>
                            ) : (
                                <div style={ { width: 58, height: 22, background: b.bgColor, border: `2px solid ${ b.borderColor }`, borderRadius: 3, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' } }>
                                    { b.imageUrl && <img src={ b.imageUrl } alt="" style={ { position: 'absolute', top: -11, width: 38, imageRendering: 'pixelated' } } /> }
                                    <span style={ { fontSize: 8, fontWeight: 700, color: b.textColor } }>Aa</span>
                                </div>
                            ) }
                        </LayoutGridItem>
                    )) }
                </div>
            </Column>
            <Column justifyContent="between" size={ 3 } overflow="auto" gap={ 2 } className="inventory-frame-detail-col pe-1" style={ { minHeight: 0, overflowY: 'auto' } }>
                { selected && (
                    <>
                        <Column center gap={ 2 } style={ { flexShrink: 0 } }>
                            <div style={ { width: '100%', minHeight: 96, borderRadius: 4, border: '1px solid #999', background: '#4e4234', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 18 } }>
                                <div style={ { position: 'relative', padding: '5px 16px', background: selected.bgColor, border: `2px solid ${ selected.borderColor }`, borderRadius: 4, color: selected.textColor, fontWeight: 700, fontSize: 13 } }>
                                    { selected.imageUrl && (
                                        <img src={ selected.imageUrl } alt="" style={ { position: 'absolute', top: -19, left: '50%', transform: 'translateX(-50%)', width: 78, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                    ) }
                                    { GetSessionDataManager().userName || 'Usuario' }
                                </div>
                            </div>
                            <Column gap={ 1 }>
                                <Text bold center className="inventory-frame-title">{ selected.name }</Text>
                                { selected.description && <Text small center className="inventory-frame-desc">{ selected.description }</Text> }
                            </Column>
                        </Column>
                        <Flex gap={ 2 } style={ { flexShrink: 0 } }>
                            { isEquipped && selected.id !== 'none' ? (
                                <Button fullWidth variant="danger" disabled={ busy } onClick={ () => applyBanner('none') }>
                                    Quitar banner
                                </Button>
                            ) : (
                                <Button fullWidth variant="success" disabled={ busy || isEquipped } onClick={ () => applyBanner(selected.id) }>
                                    { isEquipped ? 'En uso' : 'Usar banner' }
                                </Button>
                            ) }
                        </Flex>
                    </>
                ) }
            </Column>
        </Grid>
    );
};
