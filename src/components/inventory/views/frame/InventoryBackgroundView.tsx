import { FC, useEffect, useState } from 'react';
import { GetSessionDataManager } from '../../../../api';
import { notifyProfileSkinUpdated, PROFILE_BACKGROUNDS_CATALOG } from '../../../../api/profile/ProfileSkinService';
import { Button, Column, Flex, Grid, LayoutGridItem, Text } from '../../../../common';

export const InventoryBackgroundView: FC<{}> = () =>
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
                if(cancelled || !data?.success) return;
                const bg = typeof data.bgId === 'string' ? data.bgId : 'none';
                setEquippedId(bg);
                setSelectedId(bg === 'none' ? 'habbten_nocturno' : bg);
                if(Array.isArray(data.ownedBackgrounds) && data.ownedBackgrounds.length) setAvailableIds(data.ownedBackgrounds);
            })
            .catch(() => {});

        const onUpdated = (e: Event) =>
        {
            const detail = (e as CustomEvent<{ userId?: number; bgId?: string }>).detail;
            if(!detail || detail.userId !== userId || typeof detail.bgId !== 'string') return;
            setEquippedId(detail.bgId);
        };

        window.addEventListener('habbten-profile-skin-updated', onUpdated);
        return () =>
        {
            cancelled = true;
            window.removeEventListener('habbten-profile-skin-updated', onUpdated);
        };
    }, []);

    const unlocked = PROFILE_BACKGROUNDS_CATALOG.filter(b => b.id === 'none' || availableIds.includes(b.id));
    const selected = unlocked.find(b => b.id === selectedId) || unlocked[0];
    const isEquipped = selected?.id === equippedId;

    const applyBackground = async (bgId: string) =>
    {
        if(busy) return;
        setBusy(true);
        try
        {
            const res = await fetch('/api/client/profile-skin', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bgId })
            });
            const data = await res.json();
            if(data?.success)
            {
                setEquippedId(data.bgId || bgId);
                notifyProfileSkinUpdated(GetSessionDataManager().userId, data.skinId, Boolean(data.hideFrame), data.bgId || bgId, data.bannerId);
            }
        }
        catch {}
        finally { setBusy(false); }
    };

    return (
        <Grid columnCount={ 7 } overflow="hidden" fullHeight className="inventory-frame-view">
            <Column size={ 4 } overflow="auto" gap={ 1 } className="inventory-frame-list-col">
                <div style={ { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 } }>
                    { unlocked.map(bg => (
                        <LayoutGridItem
                            key={ bg.id }
                            itemActive={ selectedId === bg.id }
                            itemCount={ equippedId === bg.id ? 1 : 0 }
                            onClick={ () => setSelectedId(bg.id) }
                            style={ { height: 54, overflow: 'hidden' } }
                        >
                            { bg.imageUrl ? (
                                <img src={ bg.imageUrl } alt={ bg.name } style={ { width: 28, height: 46, objectFit: 'cover', imageRendering: 'pixelated', border: '1px solid #222' } } />
                            ) : (
                                <Text small bold center>Clásico</Text>
                            ) }
                        </LayoutGridItem>
                    )) }
                </div>
            </Column>
            <Column justifyContent="between" size={ 3 } overflow="auto" gap={ 2 } className="inventory-frame-detail-col pe-1" style={ { minHeight: 0, overflowY: 'auto' } }>
                { selected && (
                    <>
                        <Column center gap={ 2 } style={ { flexShrink: 0 } }>
                            <div style={ { width: selected.id.startsWith('fondo_') ? 68 : 78, height: selected.id.startsWith('fondo_') ? 165 : 122, borderRadius: 2, border: '1px solid #000', overflow: 'hidden', background: '#cfcfc9', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flexShrink: 0 } }>
                                { selected.imageUrl ? (
                                    <img src={ selected.imageUrl } alt={ selected.name } style={ { width: '100%', height: '100%', objectFit: 'fill', imageRendering: 'pixelated' } } />
                                ) : (
                                    <Text small bold>Sin fondo</Text>
                                ) }
                            </div>
                            <Column gap={ 1 }>
                                <Text bold center className="inventory-frame-title">{ selected.name }</Text>
                                { selected.description && <Text small center className="inventory-frame-desc">{ selected.description }</Text> }
                            </Column>
                        </Column>
                        <Flex gap={ 2 } style={ { flexShrink: 0 } }>
                            { isEquipped && selected.id !== 'none' ? (
                                <Button fullWidth variant="danger" disabled={ busy } onClick={ () => applyBackground('none') }>
                                    Quitar fondo
                                </Button>
                            ) : (
                                <Button fullWidth variant="success" disabled={ busy || isEquipped } onClick={ () => applyBackground(selected.id) }>
                                    { isEquipped ? 'En uso' : 'Usar fondo' }
                                </Button>
                            ) }
                        </Flex>
                    </>
                ) }
            </Column>
        </Grid>
    );
};
