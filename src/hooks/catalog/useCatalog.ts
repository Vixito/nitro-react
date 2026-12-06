import { BuildersClubFurniCountMessageEvent, BuildersClubPlaceRoomItemMessageComposer, BuildersClubPlaceWallItemMessageComposer, BuildersClubQueryFurniCountMessageComposer, BuildersClubSubscriptionStatusMessageEvent, CatalogPageMessageEvent, CatalogPagesListEvent, CatalogPublishedMessageEvent, ClubGiftInfoEvent, FrontPageItem, FurniturePlaceComposer, FurniturePlacePaintComposer, GetCatalogIndexComposer, GetCatalogPageComposer, GetClubGiftInfo, GetGiftWrappingConfigurationComposer, GetTickerTime, GiftWrappingConfigurationEvent, GuildMembershipsMessageEvent, HabboClubOffersMessageEvent, IFurnitureData, LegacyDataType, LimitedEditionSoldOutEvent, MarketplaceMakeOfferResult, NodeData, ProductOfferEvent, PurchaseErrorMessageEvent, PurchaseFromCatalogComposer, PurchaseNotAllowedMessageEvent, PurchaseOKMessageEvent, RoomControllerLevel, RoomEngineObjectPlacedEvent, RoomObjectCategory, RoomObjectPlacementSource, RoomObjectType, RoomObjectVariable, RoomPreviewer, SellablePetPalettesMessageEvent, Vector3d } from '@nitrots/nitro-renderer';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBetween } from 'use-between';
import { BuilderFurniPlaceableStatus, CatalogNode, CatalogPage, CatalogPetPalette, CatalogType, CreateLinkEvent, DispatchUiEvent, FilterCatalogNode, FurniCategory, FurnitureOffer, GetFurnitureData, GetOfferNodes, GetProductDataForLocalization, GetRoomEngine, GetRoomSession, GetSessionDataManager, GiftWrappingConfiguration, ICatalogNode, ICatalogOptions, ICatalogPage, IPageLocalization, IProduct, IPurchasableOffer, IPurchaseOptions, LocalizeText, NotificationAlertType, Offer, PageLocalization, PlacedObjectPurchaseData, PlaySound, Product, ProductTypeEnum, RequestedPage, SearchResult, SendMessageComposer, SoundNames } from '../../api';
import { CatalogPurchasedEvent, CatalogPurchaseFailureEvent, CatalogPurchaseNotAllowedEvent, CatalogPurchaseSoldOutEvent, InventoryFurniAddedEvent } from '../../events';
import { useMessageEvent, useRoomEngineEvent, useUiEvent } from '../events';
import { useNotification } from '../notification';
import { useCatalogPlaceMultipleItems } from './useCatalogPlaceMultipleItems';
import { useCatalogSkipPurchaseConfirmation } from './useCatalogSkipPurchaseConfirmation';

const DUMMY_PAGE_ID_FOR_OFFER_SEARCH = -12345678;
const DRAG_AND_DROP_ENABLED = true;

const useCatalogState = () =>
{
    const [ isVisible, setIsVisible ] = useState(false);
    const [ isBusy, setIsBusy ] = useState(false);
    const [ pageId, setPageId ] = useState(-1);
    const pendingPageId = useRef(-1);
    const [ previousPageId, setPreviousPageId ] = useState(-1);
    const [ currentType, setCurrentType ] = useState(CatalogType.NORMAL);
    const [ rootNode, setRootNode ] = useState<ICatalogNode>(null);
    const [ offersToNodes, setOffersToNodes ] = useState<Map<number, ICatalogNode[]>>(null);
    const [ currentPage, setCurrentPage ] = useState<ICatalogPage>(null);
    const [ currentOffer, setCurrentOffer ] = useState<IPurchasableOffer>(null);
    const [ activeNodes, setActiveNodes ] = useState<ICatalogNode[]>([]);
    const [ searchResult, setSearchResult ] = useState<SearchResult>(null);
    const [ frontPageItems, setFrontPageItems ] = useState<FrontPageItem[]>([]);
    const [ roomPreviewer, setRoomPreviewer ] = useState<RoomPreviewer>(null);
    const [ navigationHidden, setNavigationHidden ] = useState(false);
    const [ purchaseOptions, setPurchaseOptions ] = useState<IPurchaseOptions>({ quantity: 1, extraData: null, extraParamRequired: false, previewStuffData: null });
    const [ catalogOptions, setCatalogOptions ] = useState<ICatalogOptions>({});
    const [ objectMoverRequested, setObjectMoverRequested ] = useState(false);
    const [ catalogPlaceMultipleObjects, setCatalogPlaceMultipleObjects ] = useCatalogPlaceMultipleItems();
    const [ catalogSkipPurchaseConfirmation, setCatalogSkipPurchaseConfirmation ] = useCatalogSkipPurchaseConfirmation();
    const [ purchasableOffer, setPurchaseableOffer ] = useState<IPurchasableOffer>(null);
    const [ placedObjectPurchaseData, setPlacedObjectPurchaseData ] = useState<PlacedObjectPurchaseData>(null);
    const [ furniCount, setFurniCount ] = useState(0);
    const [ furniLimit, setFurniLimit ] = useState(0);
    const [ maxFurniLimit, setMaxFurniLimit ] = useState(0);
    const [ secondsLeft, setSecondsLeft ] = useState(0);
    const [ updateTime, setUpdateTime ] = useState(0);
    const [ secondsLeftWithGrace, setSecondsLeftWithGrace ] = useState(0);
    const { simpleAlert = null } = useNotification();
    const requestedPage = useRef(new RequestedPage());
    const pendingFurniCandidates = useRef<{ nodes: ICatalogNode[], targetFurni: IFurnitureData, className: string, checkIds: number[] }>(null);
    const previewOfferRef = useRef<IPurchasableOffer>(null);

    const resetState = useCallback(() =>
    {
        pendingPageId.current = -1;
        if(requestedPage.current) requestedPage.current.resetRequest();
        pendingFurniCandidates.current = null;
        setPageId(-1);
        setPreviousPageId(-1);
        setRootNode(null);
        setOffersToNodes(null);
        setCurrentPage(null);
        setCurrentOffer(null);
        setActiveNodes([]);
        setSearchResult(null);
        setFrontPageItems([]);
        setIsVisible(false);
    }, []);

    const getBuilderFurniPlaceableStatus = useCallback((offer: IPurchasableOffer) =>
    {
        if(!offer) return BuilderFurniPlaceableStatus.MISSING_OFFER;

        if((furniCount < 0) || (furniCount >= furniLimit)) return BuilderFurniPlaceableStatus.FURNI_LIMIT_REACHED;

        const roomSession = GetRoomSession();

        if(!roomSession) return BuilderFurniPlaceableStatus.NOT_IN_ROOM;

        if(!roomSession.isRoomOwner) return BuilderFurniPlaceableStatus.NOT_ROOM_OWNER;

        if(secondsLeft <= 0)
        {
            const roomEngine = GetRoomEngine();

            let objectCount = roomEngine.getRoomObjectCount(roomSession.roomId, RoomObjectCategory.UNIT);

            while(objectCount > 0)
            {
                const roomObject = roomEngine.getRoomObjectByIndex(roomSession.roomId, objectCount, RoomObjectCategory.UNIT);
                const userData = roomSession.userDataManager.getUserDataByIndex(roomObject.id);

                if(userData && (userData.type === RoomObjectType.USER) && (userData.roomIndex !== roomSession.ownRoomIndex) && !userData.isModerator) return BuilderFurniPlaceableStatus.VISITORS_IN_ROOM;

                objectCount--;
            }
        }

        return BuilderFurniPlaceableStatus.OKAY;
    }, [ furniCount, furniLimit, secondsLeft ]);

    const isDraggable = useCallback((offer: IPurchasableOffer) =>
    {
        const roomSession = GetRoomSession();
        if(!roomSession || !offer || !offer.product) return false;

        const productType = offer.product.productType;
        const isPlaceableProduct = (productType === ProductTypeEnum.FLOOR) || (productType === ProductTypeEnum.WALL);
        if(!isPlaceableProduct) return false;

        if(offer.pricingModel === Offer.PRICING_MODEL_BUNDLE) return false;

        if(currentType === CatalogType.NORMAL)
        {
            if(!DRAG_AND_DROP_ENABLED) return false;
            if(offer.page && (offer.page.layoutCode === 'sold_ltd_items')) return false;
            return true;
        }

        if((currentType === CatalogType.BUILDER) && (getBuilderFurniPlaceableStatus(offer) === BuilderFurniPlaceableStatus.OKAY)) return true;

        return false;
    }, [ currentType, getBuilderFurniPlaceableStatus ]);

    const requestOfferToMover = useCallback((offer: IPurchasableOffer) =>
    {
        if(!isDraggable(offer)) return;

        const product = offer.product;

        if(!product) return;

        let category = 0;

        switch(product.productType)
        {
            case ProductTypeEnum.FLOOR:
                category = RoomObjectCategory.FLOOR;
                break;
            case ProductTypeEnum.WALL:
                category = RoomObjectCategory.WALL;
                break;
        }

        if(GetRoomEngine().processRoomObjectPlacement(RoomObjectPlacementSource.CATALOG, -(offer.offerId), category, product.productClassId, product.extraParam))
        {
            previewOfferRef.current = offer;
            setCurrentOffer(offer);
            setPurchaseableOffer(offer);
            setObjectMoverRequested(true);

            setIsVisible(false);
        }
    }, [ isDraggable ]);

    const finishCatalogPreviewDrag = useCallback(() =>
    {
        const savedOffer = previewOfferRef.current || purchasableOffer;

        previewOfferRef.current = null;
        GetRoomEngine().cancelRoomObjectInsert();
        setPlacedObjectPurchaseData(null);
        setPurchaseableOffer(null);
        setObjectMoverRequested(false);
        if(savedOffer) setCurrentOffer(savedOffer);
        setIsVisible(true);
    }, [ purchasableOffer ]);

    const resetRoomPaint = useCallback((planeType: string, type: string) =>
    {
        const roomEngine = GetRoomEngine();

        let wallType = roomEngine.getRoomInstanceVariable<string>(roomEngine.activeRoomId, RoomObjectVariable.ROOM_WALL_TYPE);
        let floorType = roomEngine.getRoomInstanceVariable<string>(roomEngine.activeRoomId, RoomObjectVariable.ROOM_FLOOR_TYPE);
        let landscapeType = roomEngine.getRoomInstanceVariable<string>(roomEngine.activeRoomId, RoomObjectVariable.ROOM_LANDSCAPE_TYPE);

        wallType = (wallType && wallType.length) ? wallType : '101';
        floorType = (floorType && floorType.length) ? floorType : '101';
        landscapeType = (landscapeType && landscapeType.length) ? landscapeType : '1.1';

        switch(planeType)
        {
            case 'floor':
                roomEngine.updateRoomInstancePlaneType(roomEngine.activeRoomId, type, wallType, landscapeType, true);
                return;
            case 'wallpaper':
                roomEngine.updateRoomInstancePlaneType(roomEngine.activeRoomId, floorType, type, landscapeType, true);
                return;
            case 'landscape':
                roomEngine.updateRoomInstancePlaneType(roomEngine.activeRoomId, floorType, wallType, type, true);
                return;
            default:
                roomEngine.updateRoomInstancePlaneType(roomEngine.activeRoomId, floorType, wallType, landscapeType, true);
                return;
        }
    }, []);

    const cancelObjectMover = useCallback(() =>
    {
        if(!purchasableOffer) return;

        GetRoomEngine().cancelRoomObjectInsert();

        setObjectMoverRequested(false);
        setPurchaseableOffer(null);
    }, [ purchasableOffer ]);

    const resetObjectMover = useCallback((flag: boolean = true) =>
    {
        setObjectMoverRequested(prevValue =>
        {
            if(prevValue && flag)
            {
                CreateLinkEvent('catalog/open');
            }

            return false;
        });
    }, []);

    const resetPlacedOfferData = useCallback((flag: boolean = false) =>
    {
        if(!flag) resetObjectMover();

        setPlacedObjectPurchaseData(prevValue =>
        {
            if(prevValue)
            {
                switch(prevValue.category)
                {
                    case RoomObjectCategory.FLOOR:
                        GetRoomEngine().removeRoomObjectFloor(prevValue.roomId, prevValue.objectId);
                        break;
                    case RoomObjectCategory.WALL: {

                        switch(prevValue.furniData.className)
                        {
                            case 'floor':
                            case 'wallpaper':
                            case 'landscape':
                                resetRoomPaint('reset', '');
                                break;
                            default:
                                GetRoomEngine().removeRoomObjectWall(prevValue.roomId, prevValue.objectId);
                                break;
                        }
                        break;
                    }
                    default:
                        GetRoomEngine().deleteRoomObject(prevValue.objectId, prevValue.category);
                        break;
                }
            }

            return null;
        });
    }, [ resetObjectMover, resetRoomPaint ]);

    const getNodeById = useCallback((id: number, node: ICatalogNode) =>
    {
        if((node.pageId === id) && (node !== rootNode)) return node;

        for(const child of node.children)
        {
            const found = (getNodeById(id, child) as ICatalogNode);

            if(found) return found;
        }

        return null;
    }, [ rootNode ]);

    const getNodeByName = useCallback((name: string, node: ICatalogNode) =>
    {
        if(((node.pageName === name) || 
            (name === 'guild_custom_furni' && node.pageName === 'group_furni') || 
            (name === 'group_furni' && node.pageName === 'guild_custom_furni') ||
            ((name === 'trax_songs' || name === 'habbo_hotel_hits' || name === 'music_shop') && (node.pageName === 'habbo_hotel_hits' || node.pageName === 'trax_songs' || node.pageName === 'music_shop'))
        ) && (node !== rootNode)) return node;

        for(const child of node.children)
        {
            const found = (getNodeByName(name, child) as ICatalogNode);

            if(found) return found;
        }

        return null;
    }, [ rootNode ]);

    const getNodesByOfferId = useCallback((offerId: number, flag: boolean = false) =>
    {
        if(!offersToNodes || !offersToNodes.size) return null;

        if(flag)
        {
            const nodes: ICatalogNode[] = [];
            const offers = offersToNodes.get(offerId);

            if(offers && offers.length) for(const offer of offers) (offer.isVisible && nodes.push(offer));

            if(nodes.length) return nodes;
        }

        return offersToNodes.get(offerId);
    }, [ offersToNodes ]);

    const loadCatalogPage = useCallback((pageId: number, offerId: number) =>
    {
        if(pageId < 0) return;

        setIsBusy(true);
        pendingPageId.current = pageId;

        if(pageId > -1) SendMessageComposer(new GetCatalogPageComposer(pageId, offerId, currentType));
    }, [ currentType ]);

    const openSearchByName = useCallback((query: string) =>
    {
        if(!query || !query.length) return;

        if(!isVisible)
        {
            requestedPage.current.requestBySearch = query;

            setIsVisible(true);

            return;
        }

        const furnitureDatas = GetSessionDataManager().getAllFurnitureData({ loadFurnitureData: null });
        if(!furnitureDatas || !furnitureDatas.length || !offersToNodes) return;

        const cleanQuery = query.toLowerCase().replace(/_/g, ' ').trim();
        const rawTokens = cleanQuery.split(/\s+/).filter(Boolean);
        const search = rawTokens.join('');

        const foundFurniture: IFurnitureData[] = [];
        const foundFurniLines: string[] = [];

        const isFurniAccessible = (furniture: IFurnitureData): boolean =>
        {
            if((currentType === CatalogType.BUILDER) && !furniture.availableForBuildersClub) return false;
            if((currentType === CatalogType.NORMAL) && furniture.excludeDynamic) return false;
            const searchOfferId = (furniture.rentOfferId > -1) ? furniture.rentOfferId : furniture.purchaseOfferId;
            if(searchOfferId <= 0) return false;
            const offerNodes = GetOfferNodes(offersToNodes, searchOfferId);
            return Boolean(offerNodes && offerNodes.length);
        };

        for(const furniture of furnitureDatas)
        {
            if(!isFurniAccessible(furniture)) continue;

            const rawText = [ furniture.className, furniture.name, furniture.description ].join(' ').toLowerCase();
            const searchValues = rawText.replace(/ /gi, '');
            const matchesTokens = (rawTokens.length > 1) && rawTokens.every(token => rawText.indexOf(token) >= 0);

            if((searchValues.indexOf(search) >= 0) || matchesTokens || (furniture.className.toLowerCase() === query.toLowerCase()))
            {
                foundFurniture.push(furniture);

                if((furniture.furniLine !== '') && (foundFurniLines.indexOf(furniture.furniLine) < 0))
                {
                    foundFurniLines.push(furniture.furniLine);
                }

                if(foundFurniture.length === 250) break;
            }
        }

        const exactMatch = furnitureDatas.find(f => (f.className.toLowerCase() === query.toLowerCase()) && isFurniAccessible(f));
        if(exactMatch && (foundFurniture.indexOf(exactMatch) < 0))
        {
            foundFurniture.unshift(exactMatch);
        }
        else if(exactMatch && (foundFurniture.indexOf(exactMatch) > 0))
        {
            foundFurniture.splice(foundFurniture.indexOf(exactMatch), 1);
            foundFurniture.unshift(exactMatch);
        }

        const offers: IPurchasableOffer[] = [];
        for(const furniture of foundFurniture) offers.push(new FurnitureOffer(furniture));

        let nodes: ICatalogNode[] = [];
        if(rootNode) FilterCatalogNode(search, foundFurniLines, rootNode, nodes);

        if(!activeNodes || !activeNodes.length)
        {
            if(rootNode && rootNode.children && rootNode.children.length)
            {
                const first = rootNode.children.find(c => c.isVisible) || rootNode.children[0];
                if(first) setActiveNodes([ first ]);
            }
        }

        setSearchResult(new SearchResult(cleanQuery, offers, nodes.filter(node => (node.isVisible))));
        const page = (new CatalogPage(-1, 'default_3x3', new PageLocalization([], []), offers, false, 1) as ICatalogPage);
        setCurrentPage(page);

        if(offers.length > 0)
        {
            setCurrentOffer(offers[0]);
            offers[0].activate();
        }
        else
        {
            setCurrentOffer(null);
        }
    }, [ isVisible, currentType, rootNode, activeNodes, offersToNodes ]);

    const activateNode = useCallback((targetNode: ICatalogNode, offerId: number = -1) =>
    {
        cancelObjectMover();
        setNavigationHidden(false);

        if(targetNode.parent && (targetNode.parent.pageName === 'root'))
        {
            if(targetNode.children.length)
            {
                for(const child of targetNode.children)
                {
                    if(!child.isVisible) continue;

                    targetNode = child;

                    break;
                }
            }
        }

        const nodes: ICatalogNode[] = [];

        let node = targetNode;

        while(node && (node.pageName !== 'root'))
        {
            nodes.push(node);

            node = node.parent;
        }

        nodes.reverse();

        setActiveNodes(prevValue =>
        {
            const isActive = (prevValue.indexOf(targetNode) >= 0);
            const isOpen = targetNode.isOpen;

            for(const existing of prevValue)
            {
                existing.deactivate();

                if(nodes.indexOf(existing) === -1) existing.close();
            }

            for(const n of nodes)
            {
                if((n === nodes[0]) || (n === targetNode))
                {
                    n.activate();
                }
                else
                {
                    n.deactivate();
                }

                if(n.parent) n.open();

                if((n === targetNode.parent) && n.children.length) n.open();
            }

            if(isActive && isOpen && (targetNode.children.length > 0)) targetNode.close();
            else targetNode.open();

            return nodes;
        });

        if(targetNode.pageId > -1) loadCatalogPage(targetNode.pageId, offerId);
    }, [ setActiveNodes, loadCatalogPage, cancelObjectMover, setNavigationHidden ]);

    const showCatalogPage = useCallback((pageId: number, layoutCode: string, localization: IPageLocalization, offers: IPurchasableOffer[], offerId: number, acceptSeasonCurrencyAsCredits: boolean) =>
    {
        const catalogPage = (new CatalogPage(pageId, layoutCode, localization, offers, acceptSeasonCurrencyAsCredits) as ICatalogPage);

        setCurrentPage(catalogPage);
        setPreviousPageId(prevValue => ((pageId !== -1) ? pageId : prevValue));
        setNavigationHidden(false);

        if(catalogPage.offers.length)
        {
            let matchedOffer: IPurchasableOffer = null;
            const target = pendingFurniCandidates.current;
            const searchIds = target ? target.checkIds : (offerId > -1 ? [ offerId ] : []);

            if(target?.targetFurni)
            {
                const tf = target.targetFurni;
                matchedOffer = catalogPage.offers.find(offer =>
                {
                    if((tf.purchaseOfferId > 0) && (offer.offerId === tf.purchaseOfferId)) return true;
                    if((tf.rentOfferId > 0) && (offer.offerId === tf.rentOfferId)) return true;
                    if(offer.products?.some(p => p.furnitureData && (p.furnitureData.id === tf.id) && (p.furnitureData.type === tf.type))) return true;
                    return false;
                });
            }
            else if(offerId > -1)
            {
                matchedOffer = catalogPage.offers.find(offer => (offer.offerId === offerId))
                    || catalogPage.offers.find(offer => offer.products?.some(p => (p.furnitureData?.purchaseOfferId === offerId) || (p.furnitureData?.rentOfferId === offerId)))
                    || catalogPage.offers.find(offer => offer.products?.some(p => (p.productClassId === offerId) || (p.furnitureData?.id === offerId)));
            }

            if(!matchedOffer && searchIds.length)
            {
                const idsSet = new Set(searchIds);
                matchedOffer = catalogPage.offers.find(offer =>
                {
                    if(idsSet.has(offer.offerId)) return true;
                    if(offer.products?.some(p => idsSet.has(p.productClassId) || (p.furnitureData && (idsSet.has(p.furnitureData.id) || idsSet.has(p.furnitureData.purchaseOfferId) || idsSet.has(p.furnitureData.rentOfferId))))) return true;
                    return false;
                });

                if(!matchedOffer && target)
                {
                    const targetClass = target.className.toLowerCase();
                    const targetBase = targetClass.split('*')[0];
                    matchedOffer = catalogPage.offers.find(offer =>
                    {
                        if(offer.localizationId?.toLowerCase() === targetClass || offer.localizationId?.toLowerCase() === targetBase) return true;
                        if(offer.products?.some(p => {
                            const cName = p.furnitureData?.className?.toLowerCase();
                            return cName === targetClass || cName === targetBase || (target.targetFurni?.name && p.furnitureData?.name?.toLowerCase() === target.targetFurni.name.toLowerCase());
                        })) return true;
                        return false;
                    });
                }
            }

            if(matchedOffer)
            {
                pendingFurniCandidates.current = null;
                matchedOffer.activate();
                setCurrentOffer(matchedOffer);
            }
            else if(target && (target.nodes.length > 0))
            {
                const nextNode = target.nodes.shift();
                activateNode(nextNode, target.targetFurni ? target.targetFurni.id : -1);
                return;
            }
            else if(target && (target.nodes.length === 0))
            {
                const searchName = target.className;
                pendingFurniCandidates.current = null;
                openSearchByName(searchName);
                return;
            }
            else if(offerId > -1)
            {
                matchedOffer = catalogPage.offers[0];
                if(matchedOffer)
                {
                    matchedOffer.activate();
                    setCurrentOffer(matchedOffer);
                }
            }
        }
        else if(pendingFurniCandidates.current)
        {
            const target = pendingFurniCandidates.current;
            if(target.nodes.length > 0)
            {
                const nextNode = target.nodes.shift();
                activateNode(nextNode, target.targetFurni ? target.targetFurni.id : -1);
                return;
            }
            else
            {
                const searchName = target.className;
                pendingFurniCandidates.current = null;
                openSearchByName(searchName);
                return;
            }
        }
    }, [ activateNode, openSearchByName ]);

    const openPageById = useCallback((id: number) =>
    {
        if(id !== -1) setSearchResult(null);
        setNavigationHidden(false);

        if(!isVisible)
        {
            requestedPage.current.requestById = id;

            setIsVisible(true);
        }
        else
        {
            const node = getNodeById(id, rootNode);

            if(node) activateNode(node);
        }
    }, [ isVisible, rootNode, getNodeById, activateNode, setNavigationHidden ]);

    const openPageByName = useCallback((name: string) =>
    {
        setSearchResult(null);
        setNavigationHidden(false);

        if(!isVisible)
        {
            requestedPage.current.requestByName = name;

            setIsVisible(true);
        }
        else
        {
            const node = getNodeByName(name, rootNode);

            if(node) activateNode(node);
        }
    }, [ isVisible, rootNode, getNodeByName, activateNode, setNavigationHidden ]);

    const openPageByOfferId = useCallback((offerId: number) =>
    {
        setSearchResult(null);
        setNavigationHidden(false);

        if(!isVisible)
        {
            requestedPage.current.requestedByOfferId = offerId;

            setIsVisible(true);

            return;
        }

        const nodes = getNodesByOfferId(offerId);

        if(nodes && nodes.length)
        {
            activateNode(nodes[0], offerId);
        }
        else
        {
            const furnitureDatas = GetSessionDataManager().getAllFurnitureData({ loadFurnitureData: null });
            const furni = furnitureDatas?.find(f => (f.purchaseOfferId === offerId) || (f.rentOfferId === offerId) || (f.id === offerId));
            
            if(furni && furni.className)
            {
                openPageByFurniName(furni.className);
            }
            else
            {
                if(rootNode && rootNode.children && rootNode.children.length)
                {
                    const first = rootNode.children.find(c => c.isVisible) || rootNode.children[0];
                    if(first) activateNode(first);
                }
            }
        }
    }, [ isVisible, getNodesByOfferId, activateNode, rootNode, setNavigationHidden ]);

    const openPageByFurniName = useCallback((className: string) =>
    {
        if(!className || !className.length) return;

        setSearchResult(null);
        setNavigationHidden(false);

        if(!isVisible)
        {
            requestedPage.current.requestByFurniName = className;

            setIsVisible(true);

            return;
        }

        const cleanClass = className.trim();
        const baseClass = cleanClass.split('*')[0].toLowerCase();

        const furnitureDatas = GetSessionDataManager().getAllFurnitureData({ loadFurnitureData: null });
        const matchingFurnis = furnitureDatas?.filter(f =>
        {
            const fClass = f.className?.toLowerCase();
            return (fClass === cleanClass.toLowerCase()) ||
                   (fClass === baseClass) ||
                   (fClass && fClass.startsWith(baseClass + '*')) ||
                   (baseClass && baseClass.startsWith(fClass + '*')) ||
                   (f.name?.toLowerCase() === cleanClass.toLowerCase());
        }) || [];

        const offerIdsSet = new Set<number>();
        const checkIdsSet = new Set<number>();
        for(const f of matchingFurnis)
        {
            if(f.purchaseOfferId > 0)
            {
                offerIdsSet.add(f.purchaseOfferId);
                checkIdsSet.add(f.purchaseOfferId);
            }
            if(f.rentOfferId > 0)
            {
                offerIdsSet.add(f.rentOfferId);
                checkIdsSet.add(f.rentOfferId);
            }
            if(f.id > 0) checkIdsSet.add(f.id);
        }
        const offerCheckIds = Array.from(offerIdsSet);
        const checkIds = Array.from(checkIdsSet);

        const candidateNodesMap = new Map<number, ICatalogNode>();

        const addMatchingOfferNodes = (idsToLookup: number[], idsSetToMatch: Set<number>) =>
        {
            if(idsToLookup.length && offersToNodes)
            {
                for(const id of idsToLookup)
                {
                    const found = offersToNodes.get(id);
                    if(found)
                    {
                        for(const node of found)
                        {
                            if(node.pageId > -1) candidateNodesMap.set(node.pageId, node);
                        }
                    }
                }
            }

            if(rootNode && idsSetToMatch.size)
            {
                const traverseTree = (node: ICatalogNode) =>
                {
                    if(!node) return;
                    if(node.offerIds && node.offerIds.some(id => idsSetToMatch.has(id)))
                    {
                        if(node.pageId > -1) candidateNodesMap.set(node.pageId, node);
                    }
                    if(node.children) for(const child of node.children) traverseTree(child);
                };
                traverseTree(rootNode);
            }
        };

        if(offerCheckIds.length)
        {
            addMatchingOfferNodes(offerCheckIds, offerIdsSet);
        }

        if(candidateNodesMap.size === 0)
        {
            addMatchingOfferNodes(checkIds, checkIdsSet);
        }

        if((candidateNodesMap.size === 0) && rootNode)
        {
            const primaryFurni = matchingFurnis[0] || null;
            const fLine = primaryFurni?.furniLine?.toLowerCase() || '';
            const fName = primaryFurni?.name?.toLowerCase() || '';
            const keywords = [ baseClass, fLine, ...fName.split(' ') ].filter(k => k && k.length >= 3);

            const traverseByName = (node: ICatalogNode) =>
            {
                if(!node) return;
                const pName = node.pageName?.toLowerCase() || '';
                const pLoc = node.localization?.toLowerCase() || '';
                if(keywords.some(k => pName.includes(k) || pLoc.includes(k)))
                {
                    if(node.isLeaf || (node.pageId > -1)) candidateNodesMap.set(node.pageId, node);
                }
                if(node.children) for(const c of node.children) traverseByName(c);
            };
            traverseByName(rootNode);
        }

        const userRank = (GetSessionDataManager() as any)?.rank || 1;
        const isNodeInBc = (n: ICatalogNode) => (n.pageId === 222 || (n as any).isBuildersClub || n.parent?.pageId === 222 || n.parent?.parent?.pageId === 222 || n.pageName?.toLowerCase().startsWith('bc_') || n.pageName?.toLowerCase().includes('builder') || n.localization?.toLowerCase().includes('arquitecto'));
        const isRootTabNode = (n: ICatalogNode) => n.parent?.pageName === 'root';

        const accessibleNodes = Array.from(candidateNodesMap.values()).filter(n => n.isVisible && (!(n as any).minRank || (n as any).minRank <= userRank));

        const primaryFurni = matchingFurnis[0] || null;
        const fLine = primaryFurni?.furniLine?.toLowerCase() || '';

        const scoreNode = (n: ICatalogNode): number =>
        {
            let score = 0;
            const pName = n.pageName?.toLowerCase() || '';
            const pLoc = n.localization?.toLowerCase() || '';
            const parentName = n.parent?.pageName?.toLowerCase() || '';
            const parentLoc = n.parent?.localization?.toLowerCase() || '';

            if(n.isLeaf || !n.children || n.children.length === 0) score += 350;
            else score -= 350;

            if(!isRootTabNode(n)) score += 150;
            if(!isNodeInBc(n)) score += 100;

            if(fLine && ((pName === fLine) || (pName === fLine.replace(/_/g, '')))) score += 500;
            if(fLine && (pName.includes(fLine) || pLoc.includes(fLine))) score += 300;
            if(fLine && (parentName.includes(fLine) || parentLoc.includes(fLine))) score += 150;

            if(baseClass && (pName.includes(baseClass) || pLoc.includes(baseClass))) score += 250;

            const yearMatch = (baseClass + '_' + fLine).match(/\d{2,4}/);
            if(yearMatch && (pName.includes(yearMatch[0]) || pLoc.includes(yearMatch[0]))) score += 400;

            return score;
        };

        accessibleNodes.sort((a, b) => scoreNode(b) - scoreNode(a));

        if(accessibleNodes.length > 0)
        {
            const targetNode = accessibleNodes[0];
            const remaining = accessibleNodes.slice(1);

            pendingFurniCandidates.current = {
                nodes: remaining,
                targetFurni: primaryFurni,
                className: cleanClass,
                checkIds
            };

            activateNode(targetNode, primaryFurni ? primaryFurni.id : -1);
        }
        else
        {
            pendingFurniCandidates.current = null;
            openSearchByName(cleanClass);
        }
    }, [ isVisible, offersToNodes, rootNode, activateNode, openSearchByName, setNavigationHidden, setSearchResult, setIsVisible ]);

    const refreshBuilderStatus = useCallback(() =>
    {

    }, []);

    useMessageEvent<CatalogPagesListEvent>(CatalogPagesListEvent, event =>
    {
        const parser = event.getParser();
        const offers: Map<number, ICatalogNode[]> = new Map();

        const getCatalogNode = (node: NodeData, depth: number, parent: ICatalogNode) =>
        {
            const catalogNode = (new CatalogNode(node, depth, parent) as ICatalogNode);

            for(const offerId of catalogNode.offerIds)
            {
                if(offers.has(offerId)) offers.get(offerId).push(catalogNode);
                else offers.set(offerId, [ catalogNode ]);
            }

            depth++;

            for(const child of node.children) catalogNode.addChild(getCatalogNode(child, depth, catalogNode));

            return catalogNode;
        }

        setRootNode(getCatalogNode(parser.root, 0, null));
        setOffersToNodes(offers);
    });

    useMessageEvent<CatalogPageMessageEvent>(CatalogPageMessageEvent, event =>
    {
        const parser = event.getParser();

        if(parser.catalogType !== currentType) return;

        const purchasableOffers: IPurchasableOffer[] = [];

        for(const offer of parser.offers)
        {
            const products: IProduct[] = [];
            const productData = GetProductDataForLocalization(offer.localizationId);

            for(const product of offer.products)
            {
                const furnitureData = GetFurnitureData(product.furniClassId, product.productType);

                products.push(new Product(product.productType, product.furniClassId, product.extraParam, product.productCount, productData, furnitureData, product.uniqueLimitedItem, product.uniqueLimitedSeriesSize, product.uniqueLimitedItemsLeft));
            }

            if(!products.length) continue;

            const purchasableOffer = new Offer(offer.offerId, offer.localizationId, offer.rent, offer.priceCredits, offer.priceActivityPoints, offer.priceActivityPointsType, offer.giftable, offer.clubLevel, products, offer.bundlePurchaseAllowed);

            if((currentType === CatalogType.NORMAL) || ((purchasableOffer.pricingModel !== Offer.PRICING_MODEL_BUNDLE) && (purchasableOffer.pricingModel !== Offer.PRICING_MODEL_MULTI))) purchasableOffers.push(purchasableOffer);
        }

        if(parser.frontPageItems && parser.frontPageItems.length) setFrontPageItems(parser.frontPageItems);

        setIsBusy(false);

        pendingPageId.current = parser.pageId;
        setPageId(parser.pageId);
        showCatalogPage(parser.pageId, parser.layoutCode, new PageLocalization(parser.localization.images.concat(), parser.localization.texts.concat()), purchasableOffers, parser.offerId, parser.acceptSeasonCurrencyAsCredits);
    });

    useMessageEvent<PurchaseOKMessageEvent>(PurchaseOKMessageEvent, event =>
    {
        const parser = event.getParser();

        DispatchUiEvent(new CatalogPurchasedEvent(parser.offer));
    });

    useMessageEvent<PurchaseErrorMessageEvent>(PurchaseErrorMessageEvent, event =>
    {
        const parser = event.getParser();

        DispatchUiEvent(new CatalogPurchaseFailureEvent(parser.code));
    });

    useMessageEvent<PurchaseNotAllowedMessageEvent>(PurchaseNotAllowedMessageEvent, event =>
    {
        const parser = event.getParser();

        DispatchUiEvent(new CatalogPurchaseNotAllowedEvent(parser.code));
    });

    useMessageEvent<LimitedEditionSoldOutEvent>(LimitedEditionSoldOutEvent, event =>
    {
        const parser = event.getParser();

        DispatchUiEvent(new CatalogPurchaseSoldOutEvent());
    });

    useMessageEvent<ProductOfferEvent>(ProductOfferEvent, event =>
    {
        const parser = event.getParser();
        const offerData = parser.offer;

        if(!offerData || !offerData.products.length) return;

        const offerProductData = offerData.products[0];

        if(offerProductData.uniqueLimitedItem)
        {
            // update unique
        }

        const products: IProduct[] = [];
        const productData = GetProductDataForLocalization(offerData.localizationId);

        for(const product of offerData.products)
        {
            const furnitureData = GetFurnitureData(product.furniClassId, product.productType);

            products.push(new Product(product.productType, product.furniClassId, product.extraParam, product.productCount, productData, furnitureData, product.uniqueLimitedItem, product.uniqueLimitedSeriesSize, product.uniqueLimitedItemsLeft));
        }

        const offer = new Offer(offerData.offerId, offerData.localizationId, offerData.rent, offerData.priceCredits, offerData.priceActivityPoints, offerData.priceActivityPointsType, offerData.giftable, offerData.clubLevel, products, offerData.bundlePurchaseAllowed);

        if(!((currentType === CatalogType.NORMAL) || ((offer.pricingModel !== Offer.PRICING_MODEL_BUNDLE) && (offer.pricingModel !== Offer.PRICING_MODEL_MULTI)))) return;

        if(currentPage && (currentPage.pageId !== -1))
        {
            const existsOnCurrentPage = currentPage.offers?.some(o => (o.offerId === offer.offerId));
            if(!existsOnCurrentPage) return;
        }
        else if(currentPage && (currentPage.pageId === -1) && currentOffer)
        {
            const matchesSelectedOffer = (currentOffer.offerId === offer.offerId)
                || Boolean(currentOffer.product && offer.product && (currentOffer.product.productClassId === offer.product.productClassId) && (currentOffer.product.productType === offer.product.productType));
            if(!matchesSelectedOffer) return;
        }

        offer.page = currentPage;

        setCurrentOffer(offer);

        if(offer.product && (offer.product.productType === ProductTypeEnum.WALL))
        {
            setPurchaseOptions(prevValue =>
            {
                const newValue = { ...prevValue };

                newValue.extraData =( offer.product.extraParam || null);

                return newValue;
            });
        }

        // (this._isObjectMoverRequested) && (this._purchasableOffer)
    });

    useMessageEvent<SellablePetPalettesMessageEvent>(SellablePetPalettesMessageEvent, event =>
    {
        const parser = event.getParser();
        const petPalette = new CatalogPetPalette(parser.productCode, parser.palettes.slice());

        setCatalogOptions(prevValue =>
        {
            const petPalettes = [];

            if(prevValue.petPalettes) petPalettes.push(...prevValue.petPalettes);

            for(let i = 0; i < petPalettes.length; i++)
            {
                const palette = petPalettes[i];

                if(palette.breed === petPalette.breed)
                {
                    petPalettes.splice(i, 1);

                    break;
                }
            }

            petPalettes.push(petPalette);

            return { ...prevValue, petPalettes };
        });
    });

    useMessageEvent<HabboClubOffersMessageEvent>(HabboClubOffersMessageEvent, event =>
    {
        const parser = event.getParser();

        setCatalogOptions(prevValue =>
        {
            const clubOffers = parser.offers;

            return { ...prevValue, clubOffers };
        });
    });

    useMessageEvent<GuildMembershipsMessageEvent>(GuildMembershipsMessageEvent, event =>
    {
        const parser = event.getParser();

        setCatalogOptions(prevValue =>
        {
            const groups = parser.groups;

            return { ...prevValue, groups };
        });
    });

    useMessageEvent<GiftWrappingConfigurationEvent>(GiftWrappingConfigurationEvent, event =>
    {
        const parser = event.getParser();

        setCatalogOptions(prevValue =>
        {
            const giftConfiguration = new GiftWrappingConfiguration(parser);

            return { ...prevValue, giftConfiguration };
        });
    });

    useMessageEvent<MarketplaceMakeOfferResult>(MarketplaceMakeOfferResult, event =>
    {
        const parser = event.getParser();

        if(!parser) return;

        let title = '';
        if(parser.result === 1)
        {
            title = LocalizeText('inventory.marketplace.result.title.success');
        }
        else
        {
            title = LocalizeText('inventory.marketplace.result.title.failure');
        }

        const message = LocalizeText(`inventory.marketplace.result.${ parser.result }`);

        simpleAlert(message, NotificationAlertType.DEFAULT, null, null, title);
    });

    useMessageEvent<ClubGiftInfoEvent>(ClubGiftInfoEvent, event =>
    {
        const parser = event.getParser();

        setCatalogOptions(prevValue =>
        {
            const clubGifts = parser;

            return { ...prevValue, clubGifts };
        });
    });

    useMessageEvent<CatalogPublishedMessageEvent>(CatalogPublishedMessageEvent, event =>
    {
        const wasVisible = isVisible;

        resetState();

        try
        {
            const sdm = GetSessionDataManager() as any;
            if(sdm && (typeof sdm.loadFurnitureData === 'function'))
            {
                sdm.loadFurnitureData();
            }
        }
        catch (e) {}

        if(wasVisible) simpleAlert(LocalizeText('catalog.alert.published.description'), NotificationAlertType.ALERT, null, null, LocalizeText('catalog.alert.published.title'));
    });

    useMessageEvent<BuildersClubFurniCountMessageEvent>(BuildersClubFurniCountMessageEvent, event =>
    {
        const parser = event.getParser();

        setFurniCount(parser.furniCount);

        refreshBuilderStatus();
    });

    useMessageEvent<BuildersClubSubscriptionStatusMessageEvent>(BuildersClubSubscriptionStatusMessageEvent, event =>
    {
        const parser = event.getParser();

        setFurniLimit(parser.furniLimit);
        setMaxFurniLimit(parser.maxFurniLimit);
        setSecondsLeft(parser.secondsLeft);
        setUpdateTime(GetTickerTime());
        setSecondsLeftWithGrace(parser.secondsLeftWithGrace);

        refreshBuilderStatus();
    });

    useUiEvent<CatalogPurchasedEvent>(CatalogPurchasedEvent.PURCHASE_SUCCESS, event => PlaySound(SoundNames.CREDITS));

    useRoomEngineEvent<RoomEngineObjectPlacedEvent>(RoomEngineObjectPlacedEvent.PLACED, event =>
    {
        if(!objectMoverRequested || (event.type !== RoomEngineObjectPlacedEvent.PLACED)) return;

        resetPlacedOfferData(true);

        if(currentType === CatalogType.NORMAL)
        {
            // Vista previa en sala antes de comprar: al hacer clic no coloca ni compra,
            // cancela el fantasma y vuelve a abrir la tienda con ese mismo furni seleccionado.
            finishCatalogPreviewDrag();
            return;
        }

        if(!purchasableOffer)
        {
            resetObjectMover();

            return;
        }

        let placed = false;

        const product = purchasableOffer.product;

        if(event.category === RoomObjectCategory.WALL)
        {
            switch(product.furnitureData.className)
            {
                case 'floor':
                case 'wallpaper':
                case 'landscape':
                    placed = (event.placedOnFloor || event.placedOnWall);
                    break;
                default:
                    placed = event.placedInRoom;
                    break;
            }
        }
        else
        {
            placed = event.placedInRoom;
        }

        if(!placed)
        {
            resetObjectMover();

            return;
        }

        switch(currentType)
        {
            case CatalogType.BUILDER: {
                setPlacedObjectPurchaseData(new PlacedObjectPurchaseData(event.roomId, event.objectId, event.category, event.wallLocation, event.x, event.y, event.direction, purchasableOffer));
                let pageId = purchasableOffer.page.pageId;

                if(pageId === DUMMY_PAGE_ID_FOR_OFFER_SEARCH)
                {
                    pageId = -1;
                }

                switch(event.category)
                {
                    case RoomObjectCategory.FLOOR:
                        SendMessageComposer(new BuildersClubPlaceRoomItemMessageComposer(pageId, purchasableOffer.offerId, product.extraParam, event.x, event.y, event.direction));
                        break;
                    case RoomObjectCategory.WALL:
                        SendMessageComposer(new BuildersClubPlaceWallItemMessageComposer(pageId, purchasableOffer.offerId, product.extraParam, event.wallLocation));
                        break;
                }

                if(catalogPlaceMultipleObjects) requestOfferToMover(purchasableOffer);
                break;
            }
        }
    });

    useUiEvent<InventoryFurniAddedEvent>(InventoryFurniAddedEvent.FURNI_ADDED, event =>
    {
        const roomEngine = GetRoomEngine();

        if(!placedObjectPurchaseData || (placedObjectPurchaseData.productClassId !== event.spriteId) || (placedObjectPurchaseData.roomId !== roomEngine.activeRoomId)) return;

        switch(event.category)
        {
            case FurniCategory.FLOOR: {
                const floorType = roomEngine.getRoomInstanceVariable(roomEngine.activeRoomId, RoomObjectVariable.ROOM_FLOOR_TYPE);

                if(placedObjectPurchaseData.extraParam !== floorType) SendMessageComposer(new FurniturePlacePaintComposer(event.id));
                break;
            }
            case FurniCategory.WALL_PAPER: {
                const wallType = roomEngine.getRoomInstanceVariable(roomEngine.activeRoomId, RoomObjectVariable.ROOM_WALL_TYPE);

                if(placedObjectPurchaseData.extraParam !== wallType) SendMessageComposer(new FurniturePlacePaintComposer(event.id));
                break;
            }
            case FurniCategory.LANDSCAPE: {
                const landscapeType = roomEngine.getRoomInstanceVariable(roomEngine.activeRoomId, RoomObjectVariable.ROOM_LANDSCAPE_TYPE);

                if(placedObjectPurchaseData.extraParam !== landscapeType) SendMessageComposer(new FurniturePlacePaintComposer(event.id));
                break;
            }
            default:
                SendMessageComposer(new FurniturePlaceComposer(event.id, placedObjectPurchaseData.category, placedObjectPurchaseData.wallLocation, placedObjectPurchaseData.x, placedObjectPurchaseData.y, placedObjectPurchaseData.direction));
        }

        if(!catalogPlaceMultipleObjects) resetPlacedOfferData();
    });

    useEffect(() =>
    {
        return () => setCurrentOffer(null);
    }, [ currentPage ]);

    useEffect(() =>
    {
        if(!isVisible || !rootNode || !offersToNodes || !requestedPage.current) return;

        switch(requestedPage.current.requestType)
        {
            case RequestedPage.REQUEST_TYPE_NONE:
                if(searchResult || (currentPage && (currentPage.pageId === -1))) return;
                if(currentPage || pendingFurniCandidates.current || (pendingPageId.current > -1)) return;

                if(activeNodes && (activeNodes.length > 0))
                {
                    const lastNode = activeNodes[activeNodes.length - 1];
                    if(lastNode && (lastNode.pageId > -1))
                    {
                        loadCatalogPage(lastNode.pageId, -1);
                        return;
                    }
                }

                if(rootNode.isBranch)
                {
                    for(const child of rootNode.children)
                    {
                        if(child && child.isVisible)
                        {
                            activateNode(child);

                            return;
                        }
                    }
                }
                break;
            case RequestedPage.REQUEST_TYPE_ID: {
                const reqId = requestedPage.current.requestById;
                requestedPage.current.resetRequest();
                openPageById(reqId);
                break;
            }
            case RequestedPage.REQUEST_TYPE_OFFER: {
                const reqOfferId = requestedPage.current.requestedByOfferId;
                requestedPage.current.resetRequest();
                openPageByOfferId(reqOfferId);
                break;
            }
            case RequestedPage.REQUEST_TYPE_NAME: {
                const reqName = requestedPage.current.requestByName;
                requestedPage.current.resetRequest();
                openPageByName(reqName);
                break;
            }
            case RequestedPage.REQUEST_TYPE_SEARCH: {
                const reqSearch = requestedPage.current.requestBySearch;
                requestedPage.current.resetRequest();
                openSearchByName(reqSearch);
                break;
            }
            case RequestedPage.REQUEST_TYPE_FURNI: {
                const reqFurni = requestedPage.current.requestByFurniName;
                requestedPage.current.resetRequest();
                openPageByFurniName(reqFurni);
                break;
            }
        }
    }, [ isVisible, rootNode, offersToNodes, currentPage, searchResult, activeNodes, activateNode, openPageById, openPageByOfferId, openPageByName, openSearchByName, openPageByFurniName, loadCatalogPage ]);

    useEffect(() =>
    {
        if(!objectMoverRequested || (currentType !== CatalogType.NORMAL)) return;

        const onKeyDown = (event: KeyboardEvent) =>
        {
            if(event.key === 'Escape')
            {
                event.preventDefault();
                finishCatalogPreviewDrag();
            }
        };

        const onContextMenu = (event: MouseEvent) =>
        {
            event.preventDefault();
            finishCatalogPreviewDrag();
        };

        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('contextmenu', onContextMenu, true);

        return () =>
        {
            window.removeEventListener('keydown', onKeyDown, true);
            window.removeEventListener('contextmenu', onContextMenu, true);
        };
    }, [ objectMoverRequested, currentType, finishCatalogPreviewDrag ]);

    useEffect(() =>
    {
        if(!isVisible)
        {
            if(objectMoverRequested || previewOfferRef.current) return;

            pendingPageId.current = -1;
            setSearchResult(null);
            setCurrentOffer(null);
            setNavigationHidden(false);
            if(currentPage && (currentPage.pageId === -1))
            {
                setCurrentPage(null);
            }
        }
    }, [ isVisible, currentPage, objectMoverRequested ]);

    useEffect(() =>
    {
        if(isVisible && !searchResult && currentPage && (currentPage.pageId === -1) && (previousPageId !== -1))
        {
            openPageById(previousPageId);
        }
    }, [ isVisible, searchResult, currentPage, previousPageId, openPageById ]);

    useEffect(() =>
    {
        if(!currentOffer) return;

        setPurchaseOptions({ quantity: 1, extraData: null, extraParamRequired: false, previewStuffData: null });
    }, [ currentOffer ]);

    useEffect(() =>
    {
        if(!isVisible || rootNode) return;

        SendMessageComposer(new GetGiftWrappingConfigurationComposer());
        SendMessageComposer(new GetClubGiftInfo());
        SendMessageComposer(new GetCatalogIndexComposer(currentType));
        SendMessageComposer(new BuildersClubQueryFurniCountMessageComposer());
    }, [ isVisible, rootNode, currentType ]);

    useEffect(() =>
    {
        setRoomPreviewer(new RoomPreviewer(GetRoomEngine(), ++RoomPreviewer.PREVIEW_COUNTER));

        return () =>
        {
            setRoomPreviewer(prevValue =>
            {
                if(prevValue) prevValue.dispose();

                return null;
            });
        }
    }, []);

    // Auto-reparación del RoomPreviewer si fue creado antes de que room.nitro terminara de cargarse
    // o si los planos de suelo/pared fueron descartados por RoomPlane.dispose().
    useEffect(() =>
    {
        if(!isVisible || !roomPreviewer) return;

        const isPreviewRoomHealthy = (previewer: RoomPreviewer): boolean =>
        {
            if(!previewer || !previewer.isRoomEngineReady) return false;
            const roomObj = previewer.getRoomPreviewOwnRoomObject();
            if(!roomObj) return false;
            const mapData = roomObj.model?.getValue(RoomObjectVariable.ROOM_MAP_DATA);
            if(!mapData) return false;
            const vis = roomObj.visualization as any;
            if(!vis || !vis._data) return false;
            if(vis._isPlaneSet && (!Array.isArray(vis._planes) || vis._planes.length === 0)) return false;
            if(Array.isArray(vis._planes) && vis._planes.some((p: any) => p && p._disposed)) return false;
            return true;
        };

        if(isPreviewRoomHealthy(roomPreviewer)) return;

        let cancelled = false;
        let attempts = 0;

        const tryHeal = () =>
        {
            if(cancelled) return;
            attempts++;

            const engine = GetRoomEngine() as any;
            const loader = engine?._roomContentLoader;
            const hasRoomAsset = Boolean(loader?.getCollection?.('room'));

            if(hasRoomAsset)
            {
                setRoomPreviewer(prevValue =>
                {
                    if(prevValue) prevValue.dispose();
                    return new RoomPreviewer(GetRoomEngine(), ++RoomPreviewer.PREVIEW_COUNTER);
                });
                return;
            }

            if(attempts === 1 && loader && typeof loader.downloadAsset === 'function')
            {
                try { loader.downloadAsset('room', engine?._roomManager?.events || engine?.events); } catch (_) {}
            }

            if(attempts < 15) setTimeout(tryHeal, 300);
        };

        const timer = setTimeout(tryHeal, 50);

        return () =>
        {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [ isVisible, currentOffer, roomPreviewer ]);

    return { isVisible, setIsVisible, isBusy, pageId, previousPageId, currentType, rootNode, offersToNodes, currentPage, setCurrentPage, currentOffer, setCurrentOffer, activeNodes, searchResult, setSearchResult, frontPageItems, roomPreviewer, navigationHidden, setNavigationHidden, purchaseOptions, setPurchaseOptions, catalogOptions, setCatalogOptions, getNodeById, getNodeByName, activateNode, openPageById, openPageByName, openPageByOfferId, openPageByFurniName, openSearchByName, requestOfferToMover };
}

export const useCatalog = () => useBetween(useCatalogState);
