import { GetTickerTime, RoomObjectCategory, RoomPreviewer, Vector3d } from '@nitrots/nitro-renderer';
import { FC, MouseEvent, useEffect, useRef } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { FurniCategory, GetAvatarRenderManager, GetPetIndexFromLocalization, GetSessionDataManager, Offer, ProductTypeEnum } from '../../../../../api';
import { AutoGrid, Button, Column, LayoutGridItem, LayoutRoomPreviewerView, ROOM_PREVIEW_REFRESH_EVENT } from '../../../../../common';
import { useCatalog } from '../../../../../hooks';

export const CatalogViewProductWidgetView: FC<{ previewHeight?: number }> = props =>
{
    const { previewHeight = 140 } = props;
    const { currentOffer = null, roomPreviewer = null, purchaseOptions = null, requestOfferToMover = null } = useCatalog();
    const { previewStuffData = null } = purchaseOptions;
    const prevPreviewIsAvatar = useRef<boolean>(false);
    const lastPreviewKeyRef = useRef<string>('');
    const isPreviewMouseDownRef = useRef<boolean>(false);

    useEffect(() =>
    {
        const onWindowMouseUp = () =>
        {
            isPreviewMouseDownRef.current = false;
        };

        window.addEventListener('mouseup', onWindowMouseUp);

        return () =>
        {
            window.removeEventListener('mouseup', onWindowMouseUp);
        };
    }, []);

    useEffect(() =>
    {
        lastPreviewKeyRef.current = '';
        prevPreviewIsAvatar.current = false;
    }, [ roomPreviewer ]);

    useEffect(() =>
    {
        if(!currentOffer || (currentOffer.pricingModel === Offer.PRICING_MODEL_BUNDLE) || !roomPreviewer)
        {
            lastPreviewKeyRef.current = '';
            return;
        }

        const product = currentOffer.product;

        if(!product)
        {
            lastPreviewKeyRef.current = '';
            return;
        }

        const previewKey = `${ product.productType }:${ product.productClassId }:${ product.extraParam || '' }:${ product.furnitureData?.specialType || 0 }:${ previewStuffData ? 'stuff' : '' }`;
        if(lastPreviewKeyRef.current === previewKey) return;
        lastPreviewKeyRef.current = previewKey;

        switch(product.productType)
        {
            case ProductTypeEnum.FLOOR: {
                if(!product.furnitureData) return;

                if(product.furnitureData.specialType === FurniCategory.FIGURE_PURCHASABLE_SET)
                {
                    const furniData = GetSessionDataManager().getFloorItemData(product.furnitureData.id);
                    const customParts = furniData.customParams.split(',').map(value => parseInt(value));
                    const figureSets: number[] = [];

                    for(const part of customParts)
                    {
                        if(GetAvatarRenderManager().isValidFigureSetForGender(part, GetSessionDataManager().gender)) figureSets.push(part);
                    }

                    const figureString = GetAvatarRenderManager().getFigureStringWithFigureIds(GetSessionDataManager().figure, GetSessionDataManager().gender, figureSets);

                    if(prevPreviewIsAvatar.current)
                    {
                        roomPreviewer.updateObjectUserFigure(figureString, GetSessionDataManager().gender);
                    }
                    else
                    {
                        roomPreviewer.reset(false);
                        roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
                        roomPreviewer.updateObjectRoom('default', 'default', 'default');
                        roomPreviewer.addAvatarIntoRoom(figureString, product.productClassId);
                    }

                    prevPreviewIsAvatar.current = true;
                }
                else
                {
                    prevPreviewIsAvatar.current = false;
                    roomPreviewer.reset(false);
                    roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
                    roomPreviewer.updateObjectRoom('default', 'default', 'default');
                    const res = roomPreviewer.addFurnitureIntoRoom(product.productClassId, new Vector3d(90), previewStuffData, product.extraParam);
                    if(res === -1 && product.furnitureData && (roomPreviewer as any)._roomEngine)
                    {
                        const rp = roomPreviewer as any;
                        rp._currentPreviewObjectType = product.productClassId;
                        rp._currentPreviewObjectCategory = 10;
                        rp._currentPreviewObjectData = '';
                        rp._roomEngine.addFurnitureFloorByTypeName(rp._previewRoomId, 1, product.furnitureData.className, new Vector3d(RoomPreviewer.PREVIEW_OBJECT_LOCATION_X, RoomPreviewer.PREVIEW_OBJECT_LOCATION_Y, 0), new Vector3d(90), 0, previewStuffData || null, NaN, -1, 0, -1, '', true, false);
                        rp._previousAutomaticStateChangeTime = GetTickerTime();
                        rp._automaticStateChange = true;
                        roomPreviewer.updatePreviewRoomView();
                    }
                }
                window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
                return;
            }
            case ProductTypeEnum.WALL: {
                if(!product.furnitureData) return;

                prevPreviewIsAvatar.current = false;

                switch(product.furnitureData.specialType)
                {
                    case FurniCategory.FLOOR:
                        roomPreviewer.updateObjectRoom(product.extraParam);
                        return;
                    case FurniCategory.WALL_PAPER:
                        roomPreviewer.updateObjectRoom(null, product.extraParam);
                        return;
                    case FurniCategory.LANDSCAPE: {
                        roomPreviewer.updateObjectRoom(null, null, product.extraParam);

                        const furniData = GetSessionDataManager().getWallItemDataByName('window_double_default');

                        if(furniData) roomPreviewer.addWallItemIntoRoom(furniData.id, new Vector3d(90), furniData.customParams);
                        return;
                    }
                    default: {
                        roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
                        roomPreviewer.updateObjectRoom('default', 'default', 'default');
                        const res = roomPreviewer.addWallItemIntoRoom(product.productClassId, new Vector3d(90), product.extraParam);
                        if(res === -1 && product.furnitureData && (roomPreviewer as any)._roomEngine)
                        {
                            const rp = roomPreviewer as any;
                            rp._currentPreviewObjectType = product.productClassId;
                            rp._currentPreviewObjectCategory = 20;
                            rp._currentPreviewObjectData = product.extraParam || '';
                            rp._roomEngine.addFurnitureWall(rp._previewRoomId, 1, product.productClassId, new Vector3d(0.5, 2.3, 1.8), new Vector3d(90), 0, product.extraParam || '', 0, 0, -1, '', false);
                            rp._previousAutomaticStateChangeTime = GetTickerTime();
                            rp._automaticStateChange = true;
                            roomPreviewer.updatePreviewRoomView();
                        }
                        window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
                        return;
                    }
                }
            }
            case ProductTypeEnum.ROBOT:
                prevPreviewIsAvatar.current = true;
                roomPreviewer.reset(false);
                roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
                roomPreviewer.updateObjectRoom('default', 'default', 'default');
                roomPreviewer.addAvatarIntoRoom(product.extraParam, 0);
                window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
                return;
            case ProductTypeEnum.EFFECT:
                prevPreviewIsAvatar.current = true;
                roomPreviewer.reset(false);
                roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
                roomPreviewer.updateObjectRoom('default', 'default', 'default');
                roomPreviewer.addAvatarIntoRoom(GetSessionDataManager().figure, product.productClassId);
                window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
                return;
            case ProductTypeEnum.PET: {
                prevPreviewIsAvatar.current = false;
                roomPreviewer.reset(false);
                roomPreviewer.updateRoomWallsAndFloorVisibility(true, true);
                roomPreviewer.updateObjectRoom('default', 'default', 'default');
                let petType = 0;
                if(product.extraParam)
                {
                    const parsed = parseInt(product.extraParam);
                    if(!isNaN(parsed)) petType = parsed;
                }
                else if(currentOffer?.localizationId)
                {
                    const parsed = GetPetIndexFromLocalization(currentOffer.localizationId);
                    if(parsed > -1) petType = parsed;
                }
                roomPreviewer.addPetIntoRoom(`${ petType } 0`);
                window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
                return;
            }
        }
    }, [ currentOffer, previewStuffData, roomPreviewer ]);

    if(!currentOffer) return null;

    if(currentOffer.pricingModel === Offer.PRICING_MODEL_BUNDLE)
    {
        return (
            <Column fit overflow="hidden" className="bg-muted p-2 rounded">
                <AutoGrid fullWidth columnCount={ 4 } className="nitro-catalog-layout-bundle-grid">
                    { (currentOffer.products.length > 0) && currentOffer.products.map((product, index) =>
                    {
                        return <LayoutGridItem key={ index } itemImage={ product.getIconUrl(currentOffer) } itemCount={ product.productCount } />;
                    }) }
                </AutoGrid>
            </Column>
        );
    }
    
    const rotatePreview = (clockwise: boolean) => (e: MouseEvent<HTMLDivElement>) =>
    {
        e.stopPropagation();
        if(!roomPreviewer) return;

        const preview = roomPreviewer as any;
        const roomEngine = preview._roomEngine;
        const roomId = preview._previewRoomId;
        const category = preview._currentPreviewObjectCategory;
        const objectId = RoomPreviewer.PREVIEW_OBJECT_ID;

        if(!roomEngine || (category !== RoomObjectCategory.FLOOR && category !== RoomObjectCategory.WALL)) return;

        const roomObject = roomEngine.getRoomObject(roomId, objectId, category);
        if(!roomObject) return;

        const direction = roomEngine.objectEventHandler.getValidRoomObjectDirection(roomObject, clockwise);

        // Actualiza la dirección directamente en el objeto para evitar el rebote (_bouncingStep) de FurnitureLogic (~420ms de retraso)
        if(roomObject.logic)
        {
            const logic = roomObject.logic as any;
            logic._bouncingStep = 0;
            logic._storedRotateMessage = null;
        }

        if(category === RoomObjectCategory.FLOOR)
        {
            roomObject.setDirection(new Vector3d(direction, direction, direction));
        }
        else
        {
            roomObject.setDirection(new Vector3d(direction));
            if(typeof roomEngine.updateRoomObjectMask === 'function') roomEngine.updateRoomObjectMask(roomId, objectId);
        }

        preview._currentPreviewRectangle = null;

        // Fuerza un render inmediato del frame girado (sin esperar al siguiente tick del ticker)
        window.dispatchEvent(new CustomEvent(ROOM_PREVIEW_REFRESH_EVENT));
    };

    const rotateLeft = rotatePreview(false);
    const rotateRight = rotatePreview(true);
    const product = currentOffer?.product;
    const isRotatableFloorFurniture = product?.productType === ProductTypeEnum.FLOOR &&
        product.furnitureData?.specialType !== FurniCategory.FIGURE_PURCHASABLE_SET;
    const isRotatableWallFurniture = product?.productType === ProductTypeEnum.WALL &&
        product.furnitureData?.specialType !== FurniCategory.FLOOR &&
        product.furnitureData?.specialType !== FurniCategory.WALL_PAPER &&
        product.furnitureData?.specialType !== FurniCategory.LANDSCAPE;
    const showRotateControls = isRotatableFloorFurniture || isRotatableWallFurniture;

    const onPreviewMouseDown = (event: MouseEvent<HTMLDivElement>) =>
    {
        if(event.button !== 0) return;

        const target = event.target as HTMLElement | null;

        if(target && target.closest('.catalog-preview-rotate-controls')) return;

        isPreviewMouseDownRef.current = true;
    };

    const onPreviewMouseUp = () =>
    {
        isPreviewMouseDownRef.current = false;
    };

    const onPreviewMouseLeave = () =>
    {
        if(!isPreviewMouseDownRef.current) return;

        isPreviewMouseDownRef.current = false;

        if(currentOffer && requestOfferToMover) requestOfferToMover(currentOffer);
    };

    return (
        <div
            className="w-100 h-100 position-relative"
            onMouseDown={ onPreviewMouseDown }
            onMouseUp={ onPreviewMouseUp }
            onMouseLeave={ onPreviewMouseLeave }>
            <LayoutRoomPreviewerView roomPreviewer={ roomPreviewer } height={ previewHeight }>
                { showRotateControls && (
                    <div className="catalog-preview-rotate-controls" onClick={ e => e.stopPropagation() }>
                        <Button variant="secondary" size="sm" className="catalog-preview-rotate-btn" title="Rotar a la izquierda" onClick={ rotateLeft }>
                            <FaArrowLeft />
                        </Button>
                        <Button variant="secondary" size="sm" className="catalog-preview-rotate-btn" title="Rotar a la derecha" onClick={ rotateRight }>
                            <FaArrowRight />
                        </Button>
                    </div>
                ) }
            </LayoutRoomPreviewerView>
        </div>
    );
}
