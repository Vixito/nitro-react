import { BadgePointLimitsEvent, ILinkEventTracker, IRoomSession, RoomEngineObjectEvent, RoomEngineObjectPlacedEvent, RoomPreviewer, RoomSessionEvent } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { AddEventLinkTracker, GetLocalization, GetRoomEngine, isObjectMoverRequested, LocalizeText, RemoveLinkEventTracker, setObjectMoverRequested, UnseenItemCategory } from '../../api';
import { NitroCardContentView, NitroCardHeaderView, NitroCardTabsItemView, NitroCardTabsView, NitroCardView } from '../../common';
import { useGameCenter, useInventoryBadges, useInventoryTrade, useInventoryUnseenTracker, useMessageEvent, useRoomEngineEvent, useRoomSessionManagerEvent } from '../../hooks';
import { useEraTheme } from '../../hooks/era/useEraTheme';
import { InventoryBadgeView } from './views/badge/InventoryBadgeView';
import { InventoryBotView } from './views/bot/InventoryBotView';
import { InventoryFurnitureView } from './views/furniture/InventoryFurnitureView';
import { InventoryTradeView } from './views/furniture/InventoryTradeView';
import { InventoryPetView } from './views/pet/InventoryPetView';
import { InventoryFrameView } from './views/frame/InventoryFrameView';
import { InventoryBackgroundView } from './views/frame/InventoryBackgroundView';
import { InventoryBannerView } from './views/frame/InventoryBannerView';

import { HabboHandShockwaveView } from './views/HabboHandShockwaveView';

const TAB_FURNITURE: string = 'inventory.furni';
const TAB_PETS: string = 'inventory.furni.tab.pets';
const TAB_BADGES: string = 'inventory.badges';
const TAB_BOTS: string = 'inventory.bots';
const TAB_FRAMES: string = 'inventory.frames';
const TAB_BACKGROUNDS: string = 'inventory.backgrounds';
const TAB_BANNERS: string = 'inventory.banners';
const TABS = [ TAB_FURNITURE, TAB_PETS, TAB_BADGES, TAB_BOTS, TAB_FRAMES, TAB_BACKGROUNDS, TAB_BANNERS ];
const UNSEEN_CATEGORIES = [ UnseenItemCategory.FURNI, UnseenItemCategory.PET, UnseenItemCategory.BADGE, UnseenItemCategory.BOT, -1, -1, -1 ];

export const InventoryView: FC<{}> = props =>
{
    const { currentEra } = useEraTheme();
    const [ isVisible, setIsVisible ] = useState(false);
    const [ currentTab, setCurrentTab ] = useState<string>(TABS[0]);
    const [ roomSession, setRoomSession ] = useState<IRoomSession>(null);
    const [ roomPreviewer, setRoomPreviewer ] = useState<RoomPreviewer>(null);
    const { isTrading = false, stopTrading = null } = useInventoryTrade();
    const { getCount = null, resetCategory = null } = useInventoryUnseenTracker();
    const { focusBadge = null } = useInventoryBadges();
    const { setIsVisible: setGameCenterVisible = null, setIsBattleBallPlaying = null, setIsSnowStormPlaying = null, setIsFastFoodPlaying = null, setIsWobbleSquabblePlaying = null, setIsSpeedwayPlaying = null } = useGameCenter();
    const [ isClosingHand, setIsClosingHand ] = useState(false);
    const isVisibleRef = useRef(isVisible);
    const currentTabRef = useRef(currentTab);
    const isClosingHandRef = useRef(isClosingHand);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => { isVisibleRef.current = isVisible; }, [ isVisible ]);
    useEffect(() => { currentTabRef.current = currentTab; }, [ currentTab ]);
    useEffect(() => { isClosingHandRef.current = isClosingHand; }, [ isClosingHand ]);

    const cancelCloseTimer = useCallback(() =>
    {
        if(closeTimerRef.current)
        {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    }, []);

    const handleClose = useCallback(() =>
    {
        if(isTrading)
        {
            cancelCloseTimer();
            stopTrading();
            setIsClosingHand(false);
            setIsVisible(false);
            return;
        }

        const isShockwave = currentEra === 'shockwave2006' || document.body.getAttribute('data-era') === 'shockwave2006';

        if(isShockwave && isVisibleRef.current && (currentTabRef.current !== TAB_BADGES))
        {
            if(isClosingHandRef.current) return;
            cancelCloseTimer();
            isClosingHandRef.current = true;
            setIsClosingHand(true);
            closeTimerRef.current = setTimeout(() =>
            {
                closeTimerRef.current = null;
                isClosingHandRef.current = false;
                setIsVisible(false);
                setIsClosingHand(false);
            }, 390);
            return;
        }

        cancelCloseTimer();
        setIsClosingHand(false);
        setIsVisible(false);
        if(isShockwave && (currentTabRef.current === TAB_BADGES)) setCurrentTab(TAB_FURNITURE);
    }, [ isTrading, stopTrading, currentEra, cancelCloseTimer ]);

    const handleCloseRef = useRef(handleClose);
    useEffect(() => { handleCloseRef.current = handleClose; }, [ handleClose ]);
    useEffect(() => () => cancelCloseTimer(), [ cancelCloseTimer ]);

    const onClose = handleClose;

    useRoomEngineEvent<RoomEngineObjectPlacedEvent>(RoomEngineObjectEvent.PLACED, event =>
    {
        if(!isObjectMoverRequested()) return;

        setObjectMoverRequested(false);

        if(!event.placedInRoom) setIsVisible(true);
    });

    useRoomSessionManagerEvent<RoomSessionEvent>([
        RoomSessionEvent.CREATED,
        RoomSessionEvent.ENDED
    ], event =>
    {
        switch(event.type)
        {
            case RoomSessionEvent.CREATED:
                setRoomSession(event.session);
                return;
            case RoomSessionEvent.ENDED:
                setRoomSession(null);
                setIsVisible(false);
                return;
        }
    });

    useMessageEvent<BadgePointLimitsEvent>(BadgePointLimitsEvent, event =>
    {
        const parser = event.getParser();

        for(const data of parser.data) GetLocalization().setBadgePointLimit(data.badgeId, data.limit);
    });

    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const parts = url.split('/');

                if(parts.length < 2) return;
        
                switch(parts[1])
                {
                    case 'show':
                        cancelCloseTimer();
                        isClosingHandRef.current = false;
                        setIsClosingHand(false);
                        setIsVisible(true);
                        return;
                    case 'hide':
                        handleCloseRef.current();
                        return;
                    case 'toggle':
                        if(isVisibleRef.current && !isClosingHandRef.current)
                        {
                            handleCloseRef.current();
                        }
                        else
                        {
                            cancelCloseTimer();
                            isClosingHandRef.current = false;
                            setIsClosingHand(false);
                            setIsVisible(true);
                        }
                        return;
                    case 'badges':
                    case 'badge':
                    {
                        const targetBadgeCode = parts[2] ? decodeURIComponent(parts.slice(2).join('/')).trim() : '';
                        cancelCloseTimer();
                        isClosingHandRef.current = false;
                        setIsClosingHand(false);
                        setCurrentTab(TAB_BADGES);
                        setIsVisible(true);
                        if(targetBadgeCode && focusBadge) focusBadge(targetBadgeCode);
                        if(setGameCenterVisible) setGameCenterVisible(false);
                        if(setIsBattleBallPlaying) setIsBattleBallPlaying(false);
                        if(setIsSnowStormPlaying) setIsSnowStormPlaying(false);
                        if(setIsSpeedwayPlaying) setIsSpeedwayPlaying(false);
                        if(setIsFastFoodPlaying) setIsFastFoodPlaying(false);
                        if(setIsWobbleSquabblePlaying) setIsWobbleSquabblePlaying(false);
                        return;
                    }
                    case 'furni':
                    case 'furniture':
                        setCurrentTab(TAB_FURNITURE);
                        setIsVisible(true);
                        return;
                    case 'bots':
                    case 'bot':
                        setCurrentTab(TAB_BOTS);
                        setIsVisible(true);
                        return;
                    case 'pets':
                    case 'pet':
                        setCurrentTab(TAB_PETS);
                        setIsVisible(true);
                        return;
                    case 'frames':
                    case 'frame':
                    case 'marcos':
                        cancelCloseTimer();
                        isClosingHandRef.current = false;
                        setIsClosingHand(false);
                        setCurrentTab(TAB_FRAMES);
                        setIsVisible(true);
                        return;
                    case 'backgrounds':
                    case 'background':
                    case 'fondos':
                        cancelCloseTimer();
                        isClosingHandRef.current = false;
                        setIsClosingHand(false);
                        setCurrentTab(TAB_BACKGROUNDS);
                        setIsVisible(true);
                        return;
                    case 'banners':
                    case 'banner':
                        cancelCloseTimer();
                        isClosingHandRef.current = false;
                        setIsClosingHand(false);
                        setCurrentTab(TAB_BANNERS);
                        setIsVisible(true);
                        return;
                }
            },
            eventUrlPrefix: 'inventory/'
        };

        AddEventLinkTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() =>
    {
        setRoomPreviewer(new RoomPreviewer(GetRoomEngine(), ++RoomPreviewer.PREVIEW_COUNTER));

        return () =>
        {
            setRoomPreviewer(prevValue =>
            {
                prevValue.dispose();

                return null;
            });
        }
    }, []);

    useEffect(() =>
    {
        if(!isVisible && isTrading) setIsVisible(true);
    }, [ isVisible, isTrading ]);

    if(!isVisible) return null;

    if(currentEra === 'shockwave2006' && !isTrading && (currentTab !== TAB_BADGES) && (currentTab !== TAB_FRAMES) && (currentTab !== TAB_BACKGROUNDS) && (currentTab !== TAB_BANNERS))
    {
        return <HabboHandShockwaveView isClosing={ isClosingHand } onClose={ handleClose } />;
    }

    return (
        <NitroCardView uniqueKey={ 'inventory' } className={ `nitro-inventory ${ currentEra === 'shockwave2006' ? 'inventory-shockwave-hand' : '' } ${ currentEra === 'flash2012' ? 'inventory-flash2012' : '' }` } theme={ isTrading ? 'primary-slim' : '' } >
            <NitroCardHeaderView headerText={ currentEra === 'shockwave2006' ? 'La Mano' : LocalizeText('inventory.title') } onCloseClick={ onClose } />
            { !isTrading &&
                <>
                    <NitroCardTabsView>
                        { TABS.map((name, index) =>
                        {
                            const unseenCat = UNSEEN_CATEGORIES[index];
                            const tabLabel = name === TAB_FRAMES ? 'Marcos' : (name === TAB_BACKGROUNDS ? 'Fondos' : (name === TAB_BANNERS ? 'Banners' : LocalizeText(name)));
                            return (
                                <NitroCardTabsItemView key={ index } isActive={ (currentTab === name) } onClick={ event => setCurrentTab(name) } count={ unseenCat >= 0 ? getCount(unseenCat) : 0 }>
                                    { tabLabel }
                                </NitroCardTabsItemView>
                            );
                        }) }
                    </NitroCardTabsView>
                    <NitroCardContentView>
                        { (currentTab === TAB_FURNITURE ) &&
                            <InventoryFurnitureView roomSession={ roomSession } roomPreviewer={ roomPreviewer } /> }
                        { (currentTab === TAB_BOTS ) &&
                            <InventoryBotView roomSession={ roomSession } roomPreviewer={ roomPreviewer } /> }
                        { (currentTab === TAB_PETS ) && 
                            <InventoryPetView roomSession={ roomSession } roomPreviewer={ roomPreviewer } /> }
                        { (currentTab === TAB_BADGES ) && 
                            <InventoryBadgeView /> }
                        { (currentTab === TAB_FRAMES ) &&
                            <InventoryFrameView /> }
                        { (currentTab === TAB_BACKGROUNDS ) &&
                            <InventoryBackgroundView /> }
                        { (currentTab === TAB_BANNERS ) &&
                            <InventoryBannerView /> }
                    </NitroCardContentView>
                </> }
            { isTrading &&
                <NitroCardContentView>
                    <InventoryTradeView cancelTrade={ onClose } />
                </NitroCardContentView> }
        </NitroCardView>
    );
}
