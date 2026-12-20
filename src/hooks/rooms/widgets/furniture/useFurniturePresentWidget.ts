import { IFurnitureData, IGetImageListener, PetFigureData, RoomEngineTriggerWidgetEvent, RoomObjectCategory, RoomObjectVariable, RoomSessionPresentEvent, TextureUtils, Vector3d } from '@nitrots/nitro-renderer';
import { useMemo, useState } from 'react';
import { useRoom } from '../../..';
import { GetRoomEngine, GetSessionDataManager, IsOwnerOfFurniture, LocalizeText, ProductTypeEnum } from '../../../../api';
import { useRoomEngineEvent, useRoomSessionManagerEvent } from '../../../events';
import { useFurniRemovedEvent } from '../../engine';

const FLOOR: string = 'floor';
const WALLPAPER: string = 'wallpaper';
const LANDSCAPE: string = 'landscape';
const POSTER: string = 'poster';

const cleanAdditiveBlackHalo = (src: string, onDone: (cleanedSrc: string) => void) =>
{
    if (!src || typeof document === 'undefined')
    {
        onDone(src);
        return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () =>
    {
        try
        {
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            if (!w || !h || w > 512 || h > 512)
            {
                onDone(src);
                return;
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx)
            {
                onDone(src);
                return;
            }
            ctx.drawImage(img, 0, 0);
            const idata = ctx.getImageData(0, 0, w, h);
            const d = idata.data;
            let opaqueCount = 0;
            let darkHaloCount = 0;
            let borderOpaque = 0;
            let borderDark = 0;
            for (let y = 0; y < h; y++)
            {
                for (let x = 0; x < w; x++)
                {
                    const i = (y * w + x) * 4;
                    const a = d[i + 3];
                    if (a < 200) continue;
                    opaqueCount++;
                    const maxC = Math.max(d[i], d[i + 1], d[i + 2]);
                    if (maxC <= 26) darkHaloCount++;
                    // Check if touches transparent neighbor
                    const touchesAlpha =
                        (x === 0 || d[i - 1] < 40) ||
                        (x === w - 1 || d[i + 7] < 40) ||
                        (y === 0 || d[((y - 1) * w + x) * 4 + 3] < 40) ||
                        (y === h - 1 || d[((y + 1) * w + x) * 4 + 3] < 40);
                    if (touchesAlpha)
                    {
                        borderOpaque++;
                        if (maxC <= 32) borderDark++;
                    }
                }
            }
            // Additive glow sprites extracted onto transparent canvas have a thick soft black/purple halo (>18% very dark opaque pixels + >65% dark outer fringe)
            if (opaqueCount > 200 && (darkHaloCount / opaqueCount) >= 0.18 && borderOpaque > 20 && (borderDark / borderOpaque) >= 0.65)
            {
                for (let i = 0; i < d.length; i += 4)
                {
                    if (d[i + 3] === 0) continue;
                    const r = d[i];
                    const g = d[i + 1];
                    const b = d[i + 2];
                    const maxC = Math.max(r, g, b);
                    const newA = Math.min(255, Math.round(maxC * 2.2));
                    if (newA <= 8)
                    {
                        d[i + 3] = 0;
                    }
                    else
                    {
                        // Un-premultiply color slightly so glow stays vivid on light backgrounds
                        const boost = 255 / Math.max(maxC, 1);
                        d[i] = Math.min(255, Math.round(r * Math.min(boost, 1.8)));
                        d[i + 1] = Math.min(255, Math.round(g * Math.min(boost, 1.8)));
                        d[i + 2] = Math.min(255, Math.round(b * Math.min(boost, 1.8)));
                        d[i + 3] = Math.round((d[i + 3] / 255) * newA);
                    }
                }
                ctx.putImageData(idata, 0, 0);
                onDone(canvas.toDataURL('image/png'));
                return;
            }
        }
        catch
        {
            // Fallback to original src
        }
        onDone(src);
    };
    img.onerror = () => onDone(src);
    img.src = src;
};

const useFurniturePresentWidgetState = () =>
{
    const [ objectId, setObjectId ] = useState(-1);
    const [ classId, setClassId ] = useState(-1);
    const [ itemType, setItemType ] = useState<string>(null);
    const [ text, setText ] = useState<string>(null);
    const [ isOwnerOfFurniture, setIsOwnerOfFurniture ] = useState(false);
    const [ senderName, setSenderName ] = useState<string>(null);
    const [ senderFigure, setSenderFigure ] = useState<string>(null);
    const [ placedItemId, setPlacedItemId ] = useState(-1);
    const [ placedItemType, setPlacedItemType ] = useState<string>(null);
    const [ placedInRoom, setPlacedInRoom ] = useState(false);
    const [ imageUrl, setImageUrl ] = useState<string>(null);
    const { roomSession = null } = useRoom();

    const onClose = () =>
    {
        setObjectId(-1);
        setClassId(-1);
        setItemType(null);
        setText(null);
        setIsOwnerOfFurniture(false);
        setSenderName(null);
        setSenderFigure(null);
        setPlacedItemId(-1);
        setPlacedItemType(null);
        setPlacedInRoom(false);
        setImageUrl(null);
    }

    const openPresent = () =>
    {
        if(objectId === -1) return;

        roomSession.openGift(objectId);
        
        GetRoomEngine().changeObjectModelData(GetRoomEngine().activeRoomId, objectId, RoomObjectCategory.FLOOR, RoomObjectVariable.FURNITURE_DISABLE_PICKING_ANIMATION, 1);
    }

    const imageListener: IGetImageListener = useMemo(() =>
    {
        return {
            imageReady: (id, texture, image) =>
            {
                if(!image && texture)
                {
                    image = TextureUtils.generateImage(texture);
                }

                if(image?.src) cleanAdditiveBlackHalo(image.src, setImageUrl);
            },
            imageFailed: null
        }
    }, []);

    useRoomSessionManagerEvent<RoomSessionPresentEvent>(RoomSessionPresentEvent.RSPE_PRESENT_OPENED, event =>
    {
        let furniData: IFurnitureData = null;

        if(event.itemType === ProductTypeEnum.FLOOR)
        {
            furniData = GetSessionDataManager().getFloorItemData(event.classId);
        }
        else if(event.itemType === ProductTypeEnum.WALL)
        {
            furniData = GetSessionDataManager().getWallItemData(event.classId);
        }

        let isOwnerOfFurni = false;

        if(event.placedInRoom)
        {
            const roomObject = GetRoomEngine().getRoomObject(roomSession.roomId, event.placedItemId, RoomObjectCategory.FLOOR);

            if(roomObject) isOwnerOfFurni = IsOwnerOfFurniture(roomObject);
        }

        let giftImage: string = null;

        switch(event.itemType)
        {
            case ProductTypeEnum.WALL: {
                if(furniData)
                {
                    switch(furniData.className)
                    {
                        case FLOOR:
                        case LANDSCAPE:
                        case WALLPAPER:
                            let imageType = null;
                            let message = null;

                            if(furniData.className === FLOOR)
                            {
                                imageType = 'packagecard_icon_floor';
                                message = LocalizeText('inventory.furni.item.floor.name');
                            }

                            else if(furniData.className === LANDSCAPE)
                            {
                                imageType = 'packagecard_icon_landscape';
                                message = LocalizeText('inventory.furni.item.landscape.name');
                            }

                            else
                            {
                                imageType = 'packagecard_icon_wallpaper';
                                message = LocalizeText('inventory.furni.item.wallpaper.name');
                            }
                           
                            setText(message);
                            //setImageUrl(getGiftImageUrl(imageType));
                            break;
                        case POSTER: {
                            const productCode = event.productCode;

                            let extras: string = null;

                            if(productCode.indexOf('poster') === 0) extras = productCode.replace('poster', '');

                            const productData = GetSessionDataManager().getProductData(productCode);

                            let name: string = null;

                            if(productData) name = productData.name;
                            else if(furniData) name = furniData.name;

                            setText(name);
                            setImageUrl(GetRoomEngine().getFurnitureWallIconUrl(event.classId, extras));

                            break;
                        }
                        default: {
                            setText(furniData.name || null);
                            setImageUrl(GetRoomEngine().getFurnitureWallIconUrl(event.classId));
                            break;
                        }
                    }
                }

                break;
            }
            case ProductTypeEnum.HABBO_CLUB:
                setText(LocalizeText('widget.furni.present.hc'));
                //setImageUrl(getGiftImageUrl('packagecard_icon_hc'));
                break;
            default: {
                if(event.placedItemType === ProductTypeEnum.PET)
                {
                    const petfigureString = event.petFigureString;

                    if(petfigureString && petfigureString.length)
                    {
                        const petFigureData = new PetFigureData(petfigureString);

                        const petImage = GetRoomEngine().getRoomObjectPetImage(petFigureData.typeId, petFigureData.paletteId, petFigureData.color, new Vector3d(90), 64, imageListener, true, 0, petFigureData.customParts);

                        if(petImage) setImageUrl(petImage.getImage().src);
                    }
                }
                else
                {
                    const furniImage = GetRoomEngine().getFurnitureFloorImage(event.classId, new Vector3d(90), 64, imageListener);

                    if(furniImage)
                    {
                        const rawSrc = furniImage.getImage().src;
                        cleanAdditiveBlackHalo(rawSrc, setImageUrl);
                    }
                }

                const productData = GetSessionDataManager().getProductData(event.productCode);

                setText((productData && productData.name) || furniData.name);
                break;
            }
        }

        setObjectId(0);
        setClassId(event.classId);
        setItemType(event.itemType);
        setIsOwnerOfFurniture(isOwnerOfFurni);
        setPlacedItemId(event.placedItemId);
        setPlacedItemType(event.placedItemType);
        setPlacedInRoom(event.placedInRoom);
    });

    useRoomEngineEvent<RoomEngineTriggerWidgetEvent>([
        RoomEngineTriggerWidgetEvent.REQUEST_PRESENT,
        RoomEngineTriggerWidgetEvent.REQUEST_ECOTRONBOX
    ], event =>
    {
        const roomObject = GetRoomEngine().getRoomObject(event.roomId, event.objectId, event.category);

        if(!roomObject) return null;

        onClose();

        const rawText = (roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_DATA) || '');
        const isEcotronBox = (event.type === RoomEngineTriggerWidgetEvent.REQUEST_ECOTRONBOX);

        setObjectId(event.objectId);
        setClassId(-1);
        setText(isEcotronBox ? (rawText ? `Caja Misteriosa Ecotrón (${ rawText })` : 'Caja Misteriosa Ecotrón') : rawText);
        setIsOwnerOfFurniture(IsOwnerOfFurniture(roomObject));
        setSenderName(isEcotronBox ? 'Ecotrón' : (roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_PURCHASER_NAME) || null));
        setSenderFigure(isEcotronBox ? null : (roomObject.model.getValue<string>(RoomObjectVariable.FURNITURE_PURCHASER_FIGURE) || null));
    });

    useFurniRemovedEvent((objectId !== -1), event =>
    {
        if(event.id === objectId) onClose();

        if(event.id === placedItemId)
        {
            if(placedInRoom) setPlacedInRoom(false);
        }
    });

    return { objectId, classId, itemType, text, isOwnerOfFurniture, senderName, senderFigure, placedItemId, placedItemType, placedInRoom, imageUrl, openPresent, onClose };
}

export const useFurniturePresentWidget = useFurniturePresentWidgetState;
