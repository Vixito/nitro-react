import { FC, useEffect, useMemo, useState } from 'react';
import { GetConfiguration } from '../../../../../api';
import { AutoGrid, Button, Column, Flex, Grid, LayoutCurrencyIcon, LayoutGridItem, Text } from '../../../../../common';
import { useInventoryBadges } from '../../../../../hooks';
import { CatalogLayoutProps } from './CatalogLayout.types';

interface ShopBadgeItem
{
    code: string;
    name: string;
    description: string;
    priceCredits: number;
    priceDiamonds: number;
}

const SHOP_BADGE_LIST: ShopBadgeItem[] = [
    { code: 'ES158', name: 'Aerokid', description: 'Placa clásica de colección disponible en la Tienda de Placas.', priceCredits: 500, priceDiamonds: 0 },
    { code: 'ES219', name: 'Juego de la semana', description: 'Distintivo especial para jugadores destacados.', priceCredits: 750, priceDiamonds: 0 },
    { code: 'ES450', name: 'Pantallas Amigas', description: 'Placa conmemorativa de edición especial.', priceCredits: 0, priceDiamonds: 25 },
    { code: 'ACH_AllTimeHotelPresence1', name: 'Tiempo Conectado I', description: 'Insignia clásica de permanencia en el hotel.', priceCredits: 400, priceDiamonds: 0 },
    { code: 'ACH_CameraPhotoCount1', name: 'Usuario de Cámara I', description: 'Para amantes de la fotografía dentro del hotel.', priceCredits: 350, priceDiamonds: 0 },
    { code: 'ACH_RoomEntry1', name: 'Invasor de sala I', description: 'Placa de explorador de salas de la comunidad.', priceCredits: 300, priceDiamonds: 0 },
    { code: 'ACH_HappyHour1', name: 'Hora Feliz I', description: 'Edición especial de hora feliz.', priceCredits: 0, priceDiamonds: 15 },
    { code: 'ACH_RespectGiven1', name: 'Respetuoso I', description: 'Placa clásica de buena convivencia.', priceCredits: 450, priceDiamonds: 0 },
    { code: 'ACH_TradingPass1', name: 'Tutorial I', description: 'Pase coleccionable de intercambios.', priceCredits: 0, priceDiamonds: 20 },
    { code: 'ACH_RegistrationDuration1', name: 'Antigüedad I', description: 'Sello de veterano de Habbten.', priceCredits: 600, priceDiamonds: 0 },
    { code: 'HC1', name: 'Miembro HC I', description: 'Insignia clásica del Habbten Club.', priceCredits: 0, priceDiamonds: 30 },
    { code: 'ACH_AvatarLooks1', name: 'Estilista I', description: 'Distintivo de moda y estilo en Habbten.', priceCredits: 500, priceDiamonds: 0 }
];

export const CatalogLayoutHabbtenBadgeShopView: FC<CatalogLayoutProps> = () =>
{
    const [ badges, setBadges ] = useState<ShopBadgeItem[]>(SHOP_BADGE_LIST);
    const [ selectedBadge, setSelectedBadge ] = useState<ShopBadgeItem>(SHOP_BADGE_LIST[0]);
    const [ ownedExtra, setOwnedExtra ] = useState<string[]>([]);
    const [ busy, setBusy ] = useState<boolean>(false);
    const [ statusMsg, setStatusMsg ] = useState<string>('');
    const { badgeCodes = [] } = useInventoryBadges();

    useEffect(() =>
    {
        fetch('/api/catalog/badge-shop', { credentials: 'include' })
            .then(r => r.ok ? r.json() : null)
            .then(data =>
            {
                if(data?.success && Array.isArray(data.badges) && data.badges.length > 0)
                {
                    setBadges(data.badges);
                    setSelectedBadge(data.badges[0]);
                }
            })
            .catch(() => {});

        fetch('/api/catalog/user-vip-status', { credentials: 'include' })
            .then(r => r.ok ? r.json() : null)
            .then(data =>
            {
                if(data?.success && Array.isArray(data.owned_badges))
                {
                    setOwnedExtra(data.owned_badges);
                }
            })
            .catch(() => {});
    }, []);

    const imgLib = GetConfiguration<string>('image.library.url', '/game/swf/c_images/');
    const badgeBaseUrl = imgLib.endsWith('/') ? `${ imgLib }album1584/` : `${ imgLib }/album1584/`;

    const isOwned = useMemo(() =>
    {
        if(!selectedBadge) return false;
        return badgeCodes.includes(selectedBadge.code) || ownedExtra.includes(selectedBadge.code);
    }, [ selectedBadge, badgeCodes, ownedExtra ]);

    const handleBuy = async () =>
    {
        if(!selectedBadge || busy || isOwned) return;
        setBusy(true);
        setStatusMsg('');
        try
        {
            const res = await fetch('/api/catalog/buy-badge', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ badge_code: selectedBadge.code })
            });
            const data = await res.json();
            if(data?.success)
            {
                setOwnedExtra(prev => [ ...prev, selectedBadge.code ]);
                setStatusMsg(data.message || 'Placa adquirida.');
            }
            else
            {
                setStatusMsg(data?.error || 'No se pudo completar la compra.');
            }
        }
        catch
        {
            setStatusMsg('Error de conexión.');
        }
        finally
        {
            setBusy(false);
        }
    };

    return (
        <Grid>
            <Column fullHeight size={ 7 } overflow="hidden">
                <AutoGrid columnCount={ 4 } className="p-1">
                    { badges.map(b => (
                        <LayoutGridItem
                            key={ b.code }
                            center
                            alignItems="center"
                            justifyContent="center"
                            itemActive={ selectedBadge?.code === b.code }
                            className="cursor-pointer"
                            onClick={ () => { setSelectedBadge(b); setStatusMsg(''); } }
                        >
                            <img
                                src={ `${ badgeBaseUrl }${ b.code }.gif` }
                                alt={ b.name }
                                style={ { width: 38, height: 38, objectFit: 'contain', imageRendering: 'pixelated' } }
                                onError={ e => { (e.target as HTMLImageElement).src = `${ badgeBaseUrl }${ b.code }.png`; } }
                            />
                        </LayoutGridItem>
                    )) }
                </AutoGrid>
            </Column>

            <Column size={ 5 } overflow="hidden" justifyContent="between">
                { selectedBadge && (
                    <Column fullHeight center justifyContent="between" className="text-center p-3 bg-gray-50 rounded-lg">
                        <Column center gap={ 2 } fullWidth>
                            <Text fontWeight="bold" fontSize={ 4 }>{ selectedBadge.name }</Text>
                            <div className="p-3 bg-white rounded border border-gray-300 w-full shadow-inner my-2 d-flex align-items-center justify-content-center" style={ { minHeight: 72 } }>
                                <img
                                    src={ `${ badgeBaseUrl }${ selectedBadge.code }.gif` }
                                    alt={ selectedBadge.name }
                                    style={ { width: 48, height: 48, objectFit: 'contain', imageRendering: 'pixelated' } }
                                    onError={ e => { (e.target as HTMLImageElement).src = `${ badgeBaseUrl }${ selectedBadge.code }.png`; } }
                                />
                            </div>
                            <Text small className="text-muted px-2">{ selectedBadge.description }</Text>
                            <Flex alignItems="center" justifyContent="center" gap={ 2 } className="my-1">
                                { selectedBadge.priceCredits > 0 && (
                                    <Flex alignItems="center" gap={ 1 }>
                                        <Text fontWeight="bold" fontSize={ 5 }>{ selectedBadge.priceCredits }</Text>
                                        <LayoutCurrencyIcon type={ -1 } />
                                    </Flex>
                                ) }
                                { selectedBadge.priceDiamonds > 0 && (
                                    <Flex alignItems="center" gap={ 1 }>
                                        <Text fontWeight="bold" fontSize={ 5 }>{ selectedBadge.priceDiamonds }</Text>
                                        <LayoutCurrencyIcon type={ 5 } />
                                    </Flex>
                                ) }
                            </Flex>
                            { statusMsg && <Text small bold className="text-success">{ statusMsg }</Text> }
                        </Column>
                        <Column fullWidth gap={ 1 }>
                            { isOwned ? (
                                <Button fullWidth variant="secondary" disabled>Ya la tienes</Button>
                            ) : (
                                <Button fullWidth variant="success" disabled={ busy } onClick={ handleBuy }>
                                    { busy ? 'Comprando...' : 'Comprar Placa' }
                                </Button>
                            ) }
                        </Column>
                    </Column>
                ) }
            </Column>
        </Grid>
    );
};
