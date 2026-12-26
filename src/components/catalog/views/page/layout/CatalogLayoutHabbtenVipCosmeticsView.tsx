import { HabboClubLevelEnum, RoomControllerLevel } from '@nitrots/nitro-renderer';
import { FC, useEffect, useMemo, useState } from 'react';
import { GetSessionDataManager } from '../../../../../api';
import {
    getProfileSkinAssets,
    notifyProfileSkinUpdated,
    PROFILE_BACKGROUNDS_CATALOG,
    PROFILE_BANNERS_CATALOG,
    PROFILE_FRAMES_CATALOG
} from '../../../../../api/profile/ProfileSkinService';
import { AutoGrid, Button, Column, Flex, Grid, LayoutCurrencyIcon, LayoutGridItem, Text } from '../../../../../common';
import { useInventoryBadges, usePurse, useSessionInfo } from '../../../../../hooks';
import { CatalogLayoutProps } from './CatalogLayout.types';

export interface CatalogLayoutHabbtenVipCosmeticsViewProps extends CatalogLayoutProps
{
    mode: 'frame' | 'background' | 'banner';
}

export const CatalogLayoutHabbtenVipCosmeticsView: FC<CatalogLayoutHabbtenVipCosmeticsViewProps> = ({ mode }) =>
{
    const items = useMemo(() =>
    {
        if(mode === 'frame') return PROFILE_FRAMES_CATALOG.filter(i => i.id !== 'none');
        if(mode === 'background') return PROFILE_BACKGROUNDS_CATALOG.filter(i => i.id !== 'none' && i.imageUrl);
        return PROFILE_BANNERS_CATALOG.filter(i => i.id !== 'none');
    }, [ mode ]);

    const [ selectedId, setSelectedId ] = useState<string>(items[0]?.id || '');
    const [ ownedIds, setOwnedIds ] = useState<string[]>([]);
    const [ activeId, setActiveId ] = useState<string>('none');
    const [ busy, setBusy ] = useState<boolean>(false);
    const [ message, setMessage ] = useState<string>('');
    const { purse = null, getClubMemberLevel = null } = usePurse();
    const { badgeCodes = [] } = useInventoryBadges();
    const { userInfo = null } = useSessionInfo();

    useEffect(() =>
    {
        setSelectedId(items[0]?.id || '');
        setMessage('');
    }, [ mode, items ]);

    const isVip = useMemo(() =>
    {
        const hasClub = (getClubMemberLevel ? getClubMemberLevel() >= HabboClubLevelEnum.CLUB : false) || (purse && (purse.clubDays > 0 || purse.clubPeriods > 0 || purse.isVip));
        const hasBadgeVip = badgeCodes.includes('VIP') || badgeCodes.includes('ACH_VipClub1');
        const isStaff = GetSessionDataManager().hasSecurity(RoomControllerLevel.MODERATOR);
        return hasClub || hasBadgeVip || isStaff;
    }, [ purse, getClubMemberLevel, badgeCodes ]);

    useEffect(() =>
    {
        fetch('/api/catalog/user-vip-status', { credentials: 'include' })
            .then(r => r.ok ? r.json() : null)
            .then(data =>
            {
                if(!data?.success) return;
                if(mode === 'frame')
                {
                    setOwnedIds(Array.isArray(data.owned_frames) ? data.owned_frames : []);
                    setActiveId(data.active_frame || 'none');
                }
                else if(mode === 'background')
                {
                    setOwnedIds(Array.isArray(data.owned_backgrounds) ? data.owned_backgrounds : []);
                    setActiveId(data.active_background || 'none');
                }
                else
                {
                    setOwnedIds(Array.isArray(data.owned_banners) ? data.owned_banners : []);
                    setActiveId(data.active_banner || 'none');
                }
            })
            .catch(() => {});
    }, [ mode ]);

    const selected = items.find(i => i.id === selectedId) || items[0] || null;
    const isOwned = Boolean(selected && ownedIds.includes(selected.id));
    const isEquipped = Boolean(selected && activeId === selected.id);
    const label = mode === 'frame' ? 'Marco' : (mode === 'background' ? 'Fondo' : 'Banner');

    const handleAction = async () =>
    {
        if(!selected || busy || isEquipped) return;
        setBusy(true);
        setMessage('');
        try
        {
            const endpoint = isOwned ? '/api/catalog/activate-vip-item' : '/api/catalog/buy-vip-item';
            const body: any = { type: mode, item_id: selected.id };
            if(!isOwned) body.cost_diamonds = selected.priceDiamonds || 35;

            const res = await fetch(endpoint, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await res.json();
            if(data?.success)
            {
                setActiveId(selected.id);
                if(!isOwned) setOwnedIds(prev => [ ...prev, selected.id ]);
                const uid = GetSessionDataManager().userId;
                notifyProfileSkinUpdated(
                    uid,
                    mode === 'frame' ? selected.id : undefined as any,
                    false,
                    mode === 'background' ? selected.id : undefined,
                    mode === 'banner' ? selected.id : undefined
                );
                setMessage(data.message || `${ label } equipado.`);
            }
            else
            {
                setMessage(data?.error || 'Error al procesar.');
            }
        }
        catch
        {
            setMessage('Error de conexión.');
        }
        finally
        {
            setBusy(false);
        }
    };

    if(!isVip)
    {
        return (
            <Column fullHeight center justifyContent="center" className="p-4 text-center bg-gray-50 rounded-lg">
                <Text fontWeight="bold" fontSize={ 4 } className="text-gray-900 mb-1">
                    Zona Exclusiva para Miembros Habbten VIP
                </Text>
                <Text small className="text-muted mb-3">
                    Esta subsección requiere una suscripción activa a Habbten VIP para adquirir y equipar { label.toLowerCase() }s de perfil.
                </Text>
                <Button variant="success" onClick={ () => window.open('/tienda', '_blank') } className="px-5 py-2">
                    Adquirir Habbten VIP
                </Button>
            </Column>
        );
    }

    return (
        <Grid>
            <Column fullHeight size={ 7 } overflow="hidden">
                <AutoGrid columnCount={ mode === 'frame' ? 4 : 4 } className="p-1" gap={ mode === 'frame' ? 2 : 1 }>
                    { items.map((item: any) => (
                        <LayoutGridItem
                            key={ item.id }
                            center
                            alignItems="center"
                            justifyContent="center"
                            itemActive={ selected?.id === item.id }
                            className="cursor-pointer"
                            onClick={ () => { setSelectedId(item.id); setMessage(''); } }
                            style={ mode === 'frame'
                                ? {
                                    height: 70,
                                    overflow: 'hidden',
                                    borderRadius: 8,
                                    background: selected?.id === item.id ? '#eef2f6' : '#cfd6de',
                                    border: selected?.id === item.id ? '2px solid #ffffff' : '2px solid #9aa5b1',
                                    padding: 3,
                                    boxShadow: selected?.id === item.id ? '0 0 0 2px #2b7ea1' : 'none'
                                }
                                : { height: 56, overflow: 'hidden' } }
                        >
                            { mode === 'frame' && (
                                item.isOverlay ? (
                                    <div style={ { width: 54, height: 50, overflow: 'hidden', position: 'relative', pointerEvents: 'none' } }>
                                        <img
                                            src={ item.overlayUrl }
                                            alt={ item.name }
                                            style={ {
                                                position: 'absolute',
                                                right: 0,
                                                bottom: 0,
                                                width: 136,
                                                height: 124,
                                                maxWidth: 'none',
                                                imageRendering: 'pixelated'
                                            } }
                                        />
                                    </div>
                                ) : (() =>
                                {
                                    const skinAssets = getProfileSkinAssets(item.id);
                                    return skinAssets ? (
                                        <img
                                            src={ skinAssets.cornerBr }
                                            alt={ item.name }
                                            style={ { width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated' } }
                                        />
                                    ) : null;
                                })()
                            ) }
                            { mode === 'background' && (
                                <img src={ item.imageUrl } alt={ item.name } style={ { width: 28, height: 48, objectFit: 'cover', imageRendering: 'pixelated', border: '1px solid #333' } } />
                            ) }
                            { mode === 'banner' && (
                                <div style={ { width: 52, height: 22, background: item.bgColor, border: `2px solid ${ item.borderColor }`, borderRadius: 3, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' } }>
                                    { item.imageUrl && <img src={ item.imageUrl } alt="" style={ { position: 'absolute', top: -10, width: 34, imageRendering: 'pixelated' } } /> }
                                    <span style={ { fontSize: 7, fontWeight: 700, color: item.textColor } }>Aa</span>
                                </div>
                            ) }
                        </LayoutGridItem>
                    )) }
                </AutoGrid>
            </Column>

            <Column size={ 5 } overflow="hidden" justifyContent="between">
                { selected && (
                    <Column fullHeight center justifyContent="between" className="text-center p-3 bg-gray-50 rounded-lg">
                        <Column center gap={ 2 } fullWidth>
                            <Text fontWeight="bold" fontSize={ 4 }>{ selected.name }</Text>
                            <div className="p-2 bg-white rounded border border-gray-300 w-full shadow-inner my-1 d-flex align-items-center justify-content-center" style={ { minHeight: 140, position: 'relative', overflow: 'hidden' } }>
                                { mode === 'frame' && (
                                    (selected as any).isOverlay ? (
                                        <div style={ { padding: '10px 10px' } }>
                                            <div
                                                style={ {
                                                    position: 'relative',
                                                    width: 170,
                                                    height: 112,
                                                    borderRadius: 4,
                                                    border: '1px solid #666',
                                                    background: '#e2e2dc',
                                                    overflow: 'visible'
                                                } }
                                            >
                                                <div
                                                    style={ {
                                                        height: 20,
                                                        backgroundColor: '#367897',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: 9,
                                                        fontWeight: 700,
                                                        color: '#fff'
                                                    } }
                                                >
                                                    Perfil del usuario
                                                </div>
                                                <div style={ { padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 8 } }>
                                                    <div style={ { width: 40, height: 66, backgroundColor: '#cfcfc9', border: '1px solid #444', flexShrink: 0 } } />
                                                    <div style={ { flex: 1, display: 'flex', flexDirection: 'column', gap: 5 } }>
                                                        <div style={ { height: 6, width: '78%', background: '#9da5b0', borderRadius: 2 } } />
                                                        <div style={ { height: 5, width: '58%', background: '#c4c9d0', borderRadius: 2 } } />
                                                        <div style={ { height: 5, width: '68%', background: '#c4c9d0', borderRadius: 2 } } />
                                                    </div>
                                                </div>
                                                <img
                                                    src={ (selected as any).overlayUrl }
                                                    alt={ selected.name }
                                                    style={ {
                                                        position: 'absolute',
                                                        top: -9,
                                                        left: -8,
                                                        width: 'calc(100% + 16px)',
                                                        height: 'calc(100% + 18px)',
                                                        objectFit: 'fill',
                                                        imageRendering: 'pixelated',
                                                        pointerEvents: 'none',
                                                        zIndex: 5
                                                    } }
                                                />
                                            </div>
                                        </div>
                                    ) : (() =>
                                    {
                                        const sa = getProfileSkinAssets(selected.id);
                                        return sa ? (
                                            <div
                                                style={ {
                                                    position: 'relative',
                                                    width: 170,
                                                    height: 120,
                                                    borderRadius: 4,
                                                    border: `2px solid ${ (selected as any).borderCol || '#182346' }`,
                                                    background: (selected as any).bgCol || '#ecece7',
                                                    overflow: 'hidden',
                                                    boxShadow: `0 0 0 1px ${ (selected as any).ringCol || '#e6b83e' }`
                                                } }
                                            >
                                                <div
                                                    style={ {
                                                        height: 22,
                                                        backgroundImage: `url(${ sa.header })`,
                                                        backgroundSize: '100% 100%',
                                                        backgroundRepeat: 'no-repeat',
                                                        borderBottom: `2px solid ${ (selected as any).ringCol || '#e6b83e' }`,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: 9,
                                                        fontWeight: 700,
                                                        color: '#fff',
                                                        textShadow: '0 1px 0 #000',
                                                        imageRendering: 'pixelated'
                                                    } }
                                                >
                                                    { selected.name }
                                                </div>
                                                <div
                                                    style={ {
                                                        position: 'absolute',
                                                        top: 30,
                                                        left: 10,
                                                        width: 38,
                                                        height: 60,
                                                        border: '1px solid #000',
                                                        backgroundImage: `url(${ sa.avatarBg })`,
                                                        backgroundSize: '100% 100%',
                                                        imageRendering: 'pixelated'
                                                    } }
                                                />
                                                <img src={ sa.cornerBl } alt="" style={ { position: 'absolute', left: 0, bottom: 0, width: 48, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                                <img src={ sa.cornerBr } alt="" style={ { position: 'absolute', right: 0, bottom: 0, width: 56, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                            </div>
                                        ) : null;
                                    })()
                                ) }
                                { mode === 'background' && (
                                    <img
                                        src={ (selected as any).imageUrl }
                                        alt={ selected.name }
                                        style={ {
                                            width: selected.id.startsWith('fondo_') ? 68 : 78,
                                            height: selected.id.startsWith('fondo_') ? 165 : 122,
                                            objectFit: 'contain',
                                            imageRendering: 'pixelated',
                                            border: '1px solid #000',
                                            borderRadius: 2
                                        } }
                                    />
                                ) }
                                { mode === 'banner' && (
                                    <div style={ { marginTop: 18, position: 'relative', padding: '5px 14px', background: (selected as any).bgColor, border: `2px solid ${ (selected as any).borderColor }`, borderRadius: 4, color: (selected as any).textColor, fontWeight: 700, fontSize: 13 } }>
                                        { (selected as any).imageUrl && (
                                            <img src={ (selected as any).imageUrl } alt="" style={ { position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)', width: 76, imageRendering: 'pixelated', pointerEvents: 'none' } } />
                                        ) }
                                        { userInfo?.username || 'Habbten' }
                                    </div>
                                ) }
                            </div>
                            <Text small className="text-muted px-1">{ selected.description }</Text>
                            <Flex alignItems="center" justifyContent="center" gap={ 1 }>
                                <Text fontWeight="bold" fontSize={ 5 }>Precio: { selected.priceDiamonds || 35 }</Text>
                                <LayoutCurrencyIcon type={ 5 } />
                            </Flex>
                            { message && <Text small bold className="text-success">{ message }</Text> }
                        </Column>
                        <Column fullWidth gap={ 1 }>
                            { isEquipped ? (
                                <Button fullWidth variant="secondary" disabled>{ label } Equipado</Button>
                            ) : (
                                <Button fullWidth variant="success" disabled={ busy } onClick={ handleAction }>
                                    { busy ? 'Procesando...' : (isOwned ? `Equipar ${ label }` : 'Comprar y Equipar') }
                                </Button>
                            ) }
                        </Column>
                    </Column>
                ) }
            </Column>
        </Grid>
    );
};
