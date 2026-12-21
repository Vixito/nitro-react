import { AvatarScaleType, AvatarSetType, HabboClubLevelEnum, RoomControllerLevel } from '@nitrots/nitro-renderer';
import { FC, useEffect, useMemo, useState } from 'react';
import { GetAvatarRenderManager, GetSessionDataManager } from '../../../../../api';
import { AutoGrid, Button, Column, Flex, Grid, LayoutCurrencyIcon, LayoutGridItem, Text } from '../../../../../common';
import { useInventoryBadges, usePurse, useSessionInfo } from '../../../../../hooks';
import { CatalogLayoutProps } from './CatalogLayout.types';

interface ChatBubbleData {
    bubble_id: number;
    name: string;
    image_url: string;
    text_color: string;
    min_rank: number;
    is_hc: number;
    is_vip: number;
    visible: number;
}

const DEFAULT_VIP_BUBBLES: ChatBubbleData[] = [
    { bubble_id: 113, name: 'Flamingo', image_url: '/img/chatbubbles/bubble_113.png', text_color: '000000', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 114, name: 'Purple Galaxy Puzzle', image_url: '/img/chatbubbles/bubble_114.png', text_color: 'FFFFFF', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 115, name: 'Black Glass Panel', image_url: '/img/chatbubbles/bubble_115.png', text_color: 'FFFFFF', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 116, name: 'LTD Glass Display', image_url: '/img/chatbubbles/bubble_116.png', text_color: 'FFFFFF', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 117, name: 'Dark Blue Neon Bunny', image_url: '/img/chatbubbles/bubble_117.png', text_color: 'FFFFFF', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 118, name: 'White Hibiscus Pink', image_url: '/img/chatbubbles/bubble_118.png', text_color: '000000', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 119, name: 'Balloon Puppy', image_url: '/img/chatbubbles/bubble_119.png', text_color: '000000', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 120, name: 'Red and Yellow Sparkle', image_url: '/img/chatbubbles/bubble_120.png', text_color: '000000', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 121, name: 'Rainbow Lollipop Pink', image_url: '/img/chatbubbles/bubble_121.png', text_color: '000000', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 },
    { bubble_id: 122, name: 'Summer Palm Beach 2025', image_url: '/img/chatbubbles/bubble_122.png', text_color: '000000', min_rank: 1, is_hc: 0, is_vip: 1, visible: 1 }
];

export const CatalogLayoutHabbtenVipBubblesView: FC<CatalogLayoutProps> = props =>
{
    const [ bubbles, setBubbles ] = useState<ChatBubbleData[]>(DEFAULT_VIP_BUBBLES);
    const [ selectedBubble, setSelectedBubble ] = useState<ChatBubbleData>(DEFAULT_VIP_BUBBLES[0]);
    const [ activeBubbleId, setActiveBubbleId ] = useState<number>(0);
    const [ unlockedBubbles, setUnlockedBubbles ] = useState<number[]>([]);
    const [ isSubmitting, setIsSubmitting ] = useState<boolean>(false);
    const [ message, setMessage ] = useState<string>('');
    const { purse = null, getClubMemberLevel = null } = usePurse();
    const { badgeCodes = [] } = useInventoryBadges();
    const { userInfo = null } = useSessionInfo();

    const isVip = useMemo(() => {
        const hasClub = (getClubMemberLevel ? getClubMemberLevel() >= HabboClubLevelEnum.CLUB : false) || (purse && (purse.clubDays > 0 || purse.clubPeriods > 0 || purse.isVip));
        const hasBadgeVip = badgeCodes.includes('VIP') || badgeCodes.includes('ACH_VipClub1');
        const isStaff = GetSessionDataManager().hasSecurity(RoomControllerLevel.MODERATOR);
        return hasClub || hasBadgeVip || isStaff;
    }, [ purse, getClubMemberLevel, badgeCodes ]);

    const username = userInfo?.username || 'Usuario';

    const userHeadUrl = useMemo(() => {
        const figure = userInfo?.figure || GetSessionDataManager().figure;
        if (!figure) return null;
        try {
            const avatarImage = GetAvatarRenderManager().createAvatarImage(figure, AvatarScaleType.LARGE, null, {
                resetFigure: () => {},
                dispose: () => {},
                disposed: false
            });
            if (!avatarImage) return null;
            const image = avatarImage.getCroppedImage(AvatarSetType.HEAD);
            return image ? image.src : null;
        } catch (_) {
            return null;
        }
    }, [ userInfo ]);

    const fetchStatus = () => {
        fetch('/api/catalog/user-vip-status')
            .then(res => {
                if (!res.ok) return null;
                return res.json();
            })
            .then(data => {
                if (data && data.success) {
                    if (data.active_bubble !== undefined) setActiveBubbleId(Number(data.active_bubble));
                    if (data.unlocked_bubbles) setUnlockedBubbles(data.unlocked_bubbles.map((b: any) => Number(b)));
                }
            })
            .catch(() => {});
    };

    useEffect(() => {
        fetchStatus();
        fetch('/api/chat-bubbles')
            .then(res => {
                if (!res.ok) return null;
                const ct = res.headers.get('content-type');
                if (ct && ct.includes('application/json')) return res.json();
                return null;
            })
            .then(data => {
                if (data && data.success && data.bubbles) {
                    const vipOnly = data.bubbles.filter((b: ChatBubbleData) => b.is_vip && b.visible);
                    if (vipOnly.length > 0) {
                        setBubbles(vipOnly);
                        setSelectedBubble(vipOnly[0]);
                    }
                }
            })
            .catch(() => {});
    }, []);

    const openStore = () => {
        window.open('/tienda', '_blank');
    };

    const isOwned = useMemo(() => {
        if (!selectedBubble) return false;
        return unlockedBubbles.includes(selectedBubble.bubble_id);
    }, [ selectedBubble, unlockedBubbles ]);

    const isCurrentlyEquipped = useMemo(() => {
        return activeBubbleId === selectedBubble?.bubble_id;
    }, [ activeBubbleId, selectedBubble ]);

    const handleAction = async () => {
        if (!selectedBubble || isSubmitting || isCurrentlyEquipped) return;
        setIsSubmitting(true);
        setMessage('');

        try {
            if (isOwned) {
                // Already purchased: equip without charging
                const res = await fetch('/api/catalog/activate-vip-item', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'bubble',
                        item_id: selectedBubble.bubble_id
                    })
                });
                const data = await res.json();
                if (data.success) {
                    setActiveBubbleId(selectedBubble.bubble_id);
                    setMessage('¡Burbuja VIP equipada con éxito!');
                } else {
                    setMessage(data.error || 'Error al equipar');
                }
            } else {
                // Not yet purchased: buy for 50 diamonds
                const res = await fetch('/api/catalog/buy-vip-item', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'bubble',
                        item_id: selectedBubble.bubble_id,
                        cost_diamonds: 50
                    })
                });
                const data = await res.json();
                if (data.success) {
                    setActiveBubbleId(selectedBubble.bubble_id);
                    setUnlockedBubbles(prev => [ ...prev, selectedBubble.bubble_id ]);
                    setMessage('¡Burbuja VIP comprada y equipada!');
                } else {
                    setMessage(data.error || 'Error al comprar');
                }
            }
        } catch (e) {
            setMessage('Error de conexión.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if(!isVip) {
        return (
            <Column fullHeight center justifyContent="center" className="p-4 text-center bg-gray-50 rounded-lg">
                <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-3 mx-auto shadow-sm">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                </div>
                <Text fontWeight="bold" fontSize={ 4 } className="text-gray-900 mb-1">
                    Zona Exclusiva para Miembros Habbten VIP
                </Text>
                <Text className="text-xs text-gray-600 max-w-md mx-auto mb-4">
                    Esta subsección requiere una suscripción activa a <b>Habbten VIP</b> para adquirir y equipar estilos de burbujas de conversación prémium en todo el hotel.
                </Text>
                <Button variant="success" onClick={ openStore } className="px-6 py-2">
                    Adquirir Habbten VIP
                </Button>
            </Column>
        );
    }

    return (
        <Grid>
            <Column fullHeight size={ 7 } overflow="hidden" justifyContent="between">
                <AutoGrid columnCount={ 5 } className="p-1">
                    { bubbles.map(b => (
                        <LayoutGridItem
                            key={ b.bubble_id }
                            center
                            alignItems="center"
                            justifyContent="center"
                            itemActive={ selectedBubble?.bubble_id === b.bubble_id }
                            className="cursor-pointer"
                            onClick={ () => { setSelectedBubble(b); setMessage(''); } }
                        >
                            { b.image_url ? (
                                <img
                                    src={ b.image_url }
                                    alt={ b.name }
                                    style={ {
                                        width: 50,
                                        height: 25,
                                        objectFit: 'contain',
                                        imageRendering: 'pixelated'
                                    } }
                                    onError={ e => { (e.target as HTMLElement).style.display = 'none'; } }
                                />
                            ) : null }
                        </LayoutGridItem>
                    )) }
                </AutoGrid>
            </Column>

            <Column size={ 5 } overflow="hidden" justifyContent="between">
                { selectedBubble && (
                    <Column fullHeight center justifyContent="between" className="text-center p-3 bg-gray-50 rounded-lg">
                        <Column center gap={ 2 } fullWidth>
                            <Text fontWeight="bold" fontSize={ 4 }>{ selectedBubble.name }</Text>
                            
                            { /* Authentic In-Game Habbten Chat Bubble Preview with Avatar Head & Native Styles */ }
                            <div className="p-3 bg-white rounded border border-gray-300 w-full shadow-inner my-2 flex items-center justify-center min-h-[75px] overflow-visible">
                                <div className="bubble-container" style={ { position: 'relative', display: 'inline-block' } }>
                                    <div className={ `chat-bubble bubble-${ selectedBubble.bubble_id } type-0` }>
                                        <div className="user-container">
                                            { userHeadUrl && (
                                                <div className="user-image" style={ { backgroundImage: `url(${ userHeadUrl })` } } />
                                            ) }
                                        </div>
                                        <div className="chat-content">
                                            <b className="username mr-1">{ username }: </b>
                                            <span className="message">¡Hola Habbten!</span>
                                        </div>
                                        <div className="pointer" />
                                    </div>
                                </div>
                            </div>

                            <Flex alignItems="center" justifyContent="center" gap={ 1 } className="my-1">
                                <Text fontWeight="bold" fontSize={ 5 }>Precio: 50</Text>
                                <LayoutCurrencyIcon type={ 5 } />
                            </Flex>
                            { message ? (
                                <Text className="text-xs font-semibold text-emerald-600">
                                    { message }
                                </Text>
                            ) : (
                                <Text className="text-xs text-gray-500">
                                    { isCurrentlyEquipped ? 'Esta burbuja está actualmente activa en tu chat.' : (isOwned ? 'Burbuja ya adquirida.' : 'Haz clic en comprar para adquirir esta burbuja.') }
                                </Text>
                            ) }
                        </Column>
                        <Column fullWidth gap={ 1 }>
                            { isCurrentlyEquipped ? (
                                <Button fullWidth variant="secondary" disabled>
                                    Burbuja Equipada ✓
                                </Button>
                            ) : (
                                <Button fullWidth variant="success" disabled={ isSubmitting } onClick={ handleAction }>
                                    { isSubmitting ? 'Procesando...' : (isOwned ? 'Equipar Burbuja' : 'Comprar y Activar') }
                                </Button>
                            ) }
                        </Column>
                    </Column>
                ) }
            </Column>
        </Grid>
    );
};
