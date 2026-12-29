import { IRoomSession, RoomObjectVariable, RoomPreviewer, Vector3d } from '@nitrots/nitro-renderer';
import { FC, useEffect, useState } from 'react';
import { attemptItemPlacement, DispatchUiEvent, FurniCategory, GetRoomEngine, GetSessionDataManager, GroupItem, LocalizeText, UnseenItemCategory } from '../../../../api';
import { AutoGrid, Button, Column, Grid, LayoutLimitedEditionCompactPlateView, LayoutRarityLevelView, LayoutRoomPreviewerView, ROOM_PREVIEW_REFRESH_EVENT, Text } from '../../../../common';
import { CatalogPostMarketplaceOfferEvent } from '../../../../events';
import { useInventoryFurni, useInventoryUnseenTracker } from '../../../../hooks';
import { useEraTheme } from '../../../../hooks/era/useEraTheme';
import { InventoryCategoryEmptyView } from '../InventoryCategoryEmptyView';
import { InventoryFurnitureItemView } from './InventoryFurnitureItemView';
import { InventoryFurnitureSearchView } from './InventoryFurnitureSearchView';
import invTradeableImg from '../../../../assets/images/inventory/tradeable.png';
import invNoRecycleImg from '../../../../assets/images/inventory/no_recycle.png';
import invProhibitedImg from '../../../../assets/images/inventory/prohibited.png';

interface InventoryFurnitureViewProps
{
    roomSession: IRoomSession;
    roomPreviewer: RoomPreviewer;
}

const attemptPlaceMarketplaceOffer = (groupItem: GroupItem) =>
{
    const item = groupItem.getLastItem();

    if(!item) return false;

    if(!item.sellable) return false;

    DispatchUiEvent(new CatalogPostMarketplaceOfferEvent(item));
}

export const InventoryFurnitureView: FC<InventoryFurnitureViewProps> = props =>
{
    const { roomSession = null, roomPreviewer = null } = props;
    const { currentEra } = useEraTheme();
    const [ isVisible, setIsVisible ] = useState(false);
    const [ filteredGroupItems, setFilteredGroupItems ] = useState<GroupItem[]>([]);
    const { groupItems = [], selectedItem = null, activate = null, deactivate = null } = useInventoryFurni();
    const { resetItems = null } = useInventoryUnseenTracker();

    useEffect(() =>
    {
        if(!selectedItem || !roomPreviewer) return;

        const furnitureItem = selectedItem.getLastItem();

        if(!furnitureItem) return;

        const roomEngine = GetRoomEngine();

        let wallType = roomEngine.getRoomInstanceVariable<string>(roomEngine.activeRoomId, RoomObjectVariable.ROOM_WALL_TYPE);
        let floorType = roomEngine.getRoomInstanceVariable<string>(roomEngine.activeRoomId, RoomObjectVariable.ROOM_FLOOR_TYPE);
        let landscapeType = roomEngine.getRoomInstanceVariable<string>(roomEngine.activeRoomId, RoomObjectVariable.ROOM_LANDSCAPE_TYPE);

        wallType = (wallType && wallType.length) ? wallType : '101';
        floorType = (floorType && floorType.length) ? floorType : '101';
        landscapeType = (landscapeType && landscapeType.length) ? landscapeType : '1.1';

        if(currentEra === 'flash2012')
        {
            wallType = 'default';
            floorType = 'default';
            landscapeType = 'default';
            roomPreviewer.backgroundColor = 0xECECE7;
        }

        roomPreviewer.reset(false);
        roomPreviewer.updateObjectRoom(floorType, wallType, landscapeType);
        roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);

        if((furnitureItem.category === FurniCategory.WALL_PAPER) || (furnitureItem.category === FurniCategory.FLOOR) || (furnitureItem.category === FurniCategory.LANDSCAPE))
        {
            floorType = ((furnitureItem.category === FurniCategory.FLOOR) ? selectedItem.stuffData.getLegacyString() : floorType);
            wallType = ((furnitureItem.category === FurniCategory.WALL_PAPER) ? selectedItem.stuffData.getLegacyString() : wallType);
            landscapeType = ((furnitureItem.category === FurniCategory.LANDSCAPE) ? selectedItem.stuffData.getLegacyString() : landscapeType);

            roomPreviewer.updateObjectRoom(floorType, wallType, landscapeType);

            if(furnitureItem.category === FurniCategory.LANDSCAPE)
            {
                const data = GetSessionDataManager().getWallItemDataByName('window_double_default');

                if(data) roomPreviewer.addWallItemIntoRoom(data.id, new Vector3d(90, 0, 0), data.customParams);
            }
        }
        else
        {
            if(selectedItem.isWallItem)
            {
                roomPreviewer.addWallItemIntoRoom(selectedItem.type, new Vector3d(90), furnitureItem.stuffData.getLegacyString());
            }
            else
            {
                roomPreviewer.addFurnitureIntoRoom(selectedItem.type, new Vector3d(90), selectedItem.stuffData, (furnitureItem.extra.toString()));
            }
        }
        window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
    }, [ roomPreviewer, selectedItem, currentEra ]);

    useEffect(() =>
    {
        if(!selectedItem || !selectedItem.hasUnseenItems) return;

        resetItems(UnseenItemCategory.FURNI, selectedItem.items.map(item => item.id));

        selectedItem.hasUnseenItems = false;
    }, [ selectedItem, resetItems ]);

    useEffect(() =>
    {
        if(!isVisible) return;

        const id = activate();

        return () => deactivate(id);
    }, [ isVisible, activate, deactivate ]);

    useEffect(() =>
    {
        setIsVisible(true);

        return () => setIsVisible(false);
    }, []);

    if(!groupItems || !groupItems.length) return <InventoryCategoryEmptyView title={ LocalizeText('inventory.empty.title') } desc={ LocalizeText('inventory.empty.desc') } />;

    const isFlash2012 = currentEra === 'flash2012';

    return (
        <Column fullHeight gap={ 2 } overflow="hidden">
            { isFlash2012 && (
                <InventoryFurnitureSearchView groupItems={ groupItems } setGroupItems={ setFilteredGroupItems } />
            ) }
            <Grid overflow="hidden" className="flex-grow-1">
                <Column size={ isFlash2012 ? 8 : 7 } overflow="hidden">
                    { !isFlash2012 && (
                        <InventoryFurnitureSearchView groupItems={ groupItems } setGroupItems={ setFilteredGroupItems } />
                    ) }
                    <AutoGrid
                        columnCount={ isFlash2012 ? 6 : 5 }
                        style={ isFlash2012 ? { gridTemplateColumns: 'repeat(6, minmax(0, 1fr))' } : undefined }
                    >
                        { filteredGroupItems && (filteredGroupItems.length > 0) && filteredGroupItems.map((item, index) => <InventoryFurnitureItemView key={ index } groupItem={ item } />) }
                    </AutoGrid>
                </Column>
                <Column size={ isFlash2012 ? 4 : 5 } overflow="auto">
                    <Column overflow="hidden" position="relative">
                        <LayoutRoomPreviewerView roomPreviewer={ roomPreviewer } height={ 140 } />
                        { selectedItem && selectedItem.stuffData.isUnique &&
                            <LayoutLimitedEditionCompactPlateView className="top-2 end-2" position="absolute" uniqueNumber={ selectedItem.stuffData.uniqueNumber } uniqueSeries={ selectedItem.stuffData.uniqueSeries } /> }
                        { (selectedItem && selectedItem.stuffData.rarityLevel > -1) &&
                            <LayoutRarityLevelView className="top-2 end-2" position="absolute" level={ selectedItem.stuffData.rarityLevel } /> }
                        { selectedItem && (
                            <div
                                className="position-absolute top-1 start-1 d-flex flex-column align-items-start inventory-preview-badges"
                                style={ { zIndex: 5, gap: 3, pointerEvents: 'auto' } }
                            >
                                <div className="d-flex align-items-center" style={ { gap: 4 } }>
                                    { selectedItem.isTradeable ? (
                                        <img
                                            src={ invTradeableImg }
                                            alt="Se puede tradear"
                                            title="Se puede tradear"
                                            style={ { width: 31, height: 15, imageRendering: 'pixelated', display: 'block' } }
                                        />
                                    ) : (
                                        <span
                                            title="No se puede tradear"
                                            className="position-relative d-inline-block"
                                            style={ { width: 31, height: 16 } }
                                        >
                                            <img
                                                src={ invTradeableImg }
                                                alt="No se puede tradear"
                                                style={ { width: 31, height: 15, imageRendering: 'pixelated', display: 'block' } }
                                            />
                                            <img
                                                src={ invProhibitedImg }
                                                alt=""
                                                style={ { position: 'absolute', right: 0, top: 0, width: 16, height: 16, imageRendering: 'pixelated' } }
                                            />
                                        </span>
                                    ) }
                                    { isFlash2012 && (
                                        <span className="inventory-trade-count">{ selectedItem.getTotalCount() }</span>
                                    ) }
                                </div>
                                { !selectedItem.isRecyclable && (
                                    <img
                                        src={ invNoRecycleImg }
                                        alt="No se puede reciclar en el Ecotrón"
                                        title="No se puede reciclar en el Ecotrón"
                                        style={ { width: 27, height: 16, imageRendering: 'pixelated', display: 'block' } }
                                    />
                                ) }
                            </div>
                        ) }
                    </Column>
                    { selectedItem &&
                        <Column grow justifyContent="between" gap={ 2 }>
                            <Text grow truncate className="inventory-item-title">{ selectedItem.name }</Text>
                            <Column gap={ 1 }>
                                { !!roomSession &&
                                    <Button variant="success" onClick={ event => attemptItemPlacement(selectedItem) }>
                                        { LocalizeText('inventory.furni.placetoroom') }
                                    </Button> }
                                { (selectedItem && selectedItem.isSellable) &&
                                    <Button onClick={ event => attemptPlaceMarketplaceOffer(selectedItem) }>
                                        { LocalizeText('inventory.marketplace.sell') }
                                    </Button> }
                            </Column>
                        </Column> }
                </Column>
            </Grid>
        </Column>
    );
}
