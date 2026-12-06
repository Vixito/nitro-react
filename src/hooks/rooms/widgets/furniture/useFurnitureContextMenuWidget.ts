import { ContextMenuEnum, GroupFurniContextMenuInfoMessageEvent, GroupFurniContextMenuInfoMessageParser, RoomEngineObjectEvent, RoomEngineTriggerWidgetEvent, RoomObjectCategory, RoomObjectVariable } from '@nitrots/nitro-renderer';
import { useRef, useState } from 'react';
import { CreateLinkEvent, GetFurnitureDataForRoomObject, GetRoomEngine, IsOwnerOfFurniture, LocalizeText, TryJoinGroup, TryVisitRoom } from '../../../../api';
import { dispatchRpFeedback, isRoleplayMode } from '../../../../components/roleplay/RoleplayService';
import { getRpPhysicalShopOffer, RpPhysicalShopOffer } from '../../../../components/roleplay/rpPhysicalShop';
import { useMessageEvent, useRoomEngineEvent } from '../../../events';
import { useNotification } from '../../../notification/useNotification';
import { useRoom } from '../../useRoom';

export const MONSTERPLANT_SEED_CONFIRMATION: string = 'MONSTERPLANT_SEED_CONFIRMATION';
export const PURCHASABLE_CLOTHING_CONFIRMATION: string = 'PURCHASABLE_CLOTHING_CONFIRMATION';
export const GROUP_FURNITURE: string = 'GROUP_FURNITURE';
export const EFFECTBOX_OPEN: string = 'EFFECTBOX_OPEN';
export const MYSTERYTROPHY_OPEN_DIALOG: string = 'MYSTERYTROPHY_OPEN_DIALOG';
export const RP_SHOP_FURNITURE: string = 'RP_SHOP_FURNITURE';
export const RP_DYNAMIC_FURNI: string = 'RP_DYNAMIC_FURNI';

export interface RpDynamicAction
{
    action: 'buy_furni' | 'take_handitem';
    label: string;
    price: number;
    zone?: 'mall' | 'luxury';
    itemId?: number;
    minLevel?: number;
    locked?: boolean;
    handitemId?: number;
    name?: string;
    free?: boolean;
}

export interface RpDynamicFurniMenu
{
    title: string;
    roomId: number;
    objectId: number;
    className: string;
    isOwnRoom: boolean;
    actions: RpDynamicAction[];
}

const useFurnitureContextMenuWidgetState = () =>
{
    const [ objectId, setObjectId ] = useState(-1);
    const [ objectCategory, setObjectCategory ] = useState<number>(RoomObjectCategory.FLOOR);
    const [ mode, setMode ] = useState<string>(null);
    const [ confirmMode, setConfirmMode ] = useState<string>(null);
    const [ confirmingObjectId, setConfirmingObjectId ] = useState(-1);
    const [ groupData, setGroupData ] = useState<GroupFurniContextMenuInfoMessageParser>(null);
    const [ isGroupMember, setIsGroupMember ] = useState(false);
    const [ objectOwnerId, setObjectOwnerId ] = useState(-1);
    const [ rpShopOffer, setRpShopOffer ] = useState<RpPhysicalShopOffer>(null);
    const [ rpDynamicMenu, setRpDynamicMenu ] = useState<RpDynamicFurniMenu>(null);
    const dynamicReqRef = useRef<number>(0);
    const { roomSession = null } = useRoom();
    const { simpleAlert = null } = useNotification();

    const onClose = () =>
    {
        dynamicReqRef.current++;
        setObjectId(-1);
        setObjectCategory(RoomObjectCategory.FLOOR);
        setGroupData(null);
        setIsGroupMember(false);
        setRpShopOffer(null);
        setRpDynamicMenu(null);
        setMode(null);
    }

    const closeConfirm = () =>
    {
        setConfirmMode(null);
        setConfirmingObjectId(-1);
    }

    const processAction = (name: string) =>
    {
        if(name)
        {
            switch(name)
            {
                case 'use_friend_furni':
                    roomSession.useMultistateItem(objectId);
                    break;
                case 'use_monsterplant_seed':
                    setConfirmMode(MONSTERPLANT_SEED_CONFIRMATION);
                    setConfirmingObjectId(objectId);
                    break;
                case 'use_random_teleport':
                    GetRoomEngine().useRoomObject(objectId, RoomObjectCategory.FLOOR);
                    break;
                case 'use_purchaseable_clothing':
                    setConfirmMode(PURCHASABLE_CLOTHING_CONFIRMATION);
                    setConfirmingObjectId(objectId);
                    break;
                case 'use_mystery_box':
                    roomSession.useMultistateItem(objectId);
                    break;
                case 'use_mystery_trophy':
                    setConfirmMode(MYSTERYTROPHY_OPEN_DIALOG);
                    setConfirmingObjectId(objectId);
                    break;
                case 'join_group':
                    TryJoinGroup(groupData.guildId);
                    setIsGroupMember(true);
                    return;
                case 'go_to_group_homeroom':
                    if(groupData) TryVisitRoom(groupData.guildHomeRoomId);
                    break;
                case 'open_forum':
                    if(groupData)
                    {
                        simpleAlert(LocalizeText('groupforum.view.error.forums_disabled'), null, null, null, LocalizeText('groupforum.view.window_title'));
                    }
                    break;
                case 'rp_buy_furni':
                    if(rpShopOffer)
                    {
                        if(rpShopOffer.slug === '__clothing_shop')
                        {
                            CreateLinkEvent('avatar-editor/show');
                        }
                        else
                        {
                            window.dispatchEvent(new CustomEvent('habbten-rp-add-to-cart', { detail: rpShopOffer }));
                        }
                    }
                    break;
            }
        }

        onClose();
    }

    const executeRpDynamicAction = async (act: RpDynamicAction) =>
    {
        if(!rpDynamicMenu || !act) return;
        const menu = rpDynamicMenu;
        onClose();

        if(act.locked)
        {
            dispatchRpFeedback({ ok: false, message: `Necesitas Nivel RP ${ act.minLevel || 1 } para adquirir este artículo.` });
            return;
        }

        try
        {
            if(act.action === 'buy_furni')
            {
                const res = await fetch('/api/rp/mall/buy', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        zone: act.zone || 'mall',
                        itemId: act.itemId,
                        quantity: 1,
                        paymentMethod: 'auto',
                        currentRoomId: menu.roomId
                    })
                });
                const json = await res.json();
                dispatchRpFeedback({
                    ok: Boolean(res.ok && json?.success),
                    message: json?.message || json?.error || 'No se pudo completar la compra.',
                    state: json?.state || null
                });
            }
            else if(act.action === 'take_handitem')
            {
                const res = await fetch('/api/rp/dispenser/take', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        roomId: menu.roomId,
                        objectId: menu.objectId,
                        className: menu.className,
                        handitemId: act.handitemId,
                        currentRoomId: menu.roomId
                    })
                });
                const json = await res.json();
                dispatchRpFeedback({
                    ok: Boolean(res.ok && json?.success),
                    message: json?.message || json?.error || 'No se pudo usar el dispensador.',
                    state: json?.state || null
                });
            }
        }
        catch (_)
        {
            dispatchRpFeedback({ ok: false, message: 'Error de conexión con el servidor RP.' });
        }
    };

    useRoomEngineEvent<RoomEngineObjectEvent>([
        RoomEngineObjectEvent.SELECTED,
        RoomEngineObjectEvent.DESELECTED
    ], event =>
    {
        if(!isRoleplayMode() || !roomSession) return;

        if(event.type === RoomEngineObjectEvent.DESELECTED)
        {
            if(mode === RP_SHOP_FURNITURE || mode === RP_DYNAMIC_FURNI) onClose();
            return;
        }

        if(event.category !== RoomObjectCategory.FLOOR && event.category !== RoomObjectCategory.WALL)
        {
            if(mode === RP_SHOP_FURNITURE || mode === RP_DYNAMIC_FURNI) onClose();
            return;
        }

        const furniMeta = GetFurnitureDataForRoomObject(roomSession.roomId, event.objectId, event.category);
        const offer = event.category === RoomObjectCategory.FLOOR
            ? getRpPhysicalShopOffer(roomSession.roomId, furniMeta?.name || '', furniMeta?.className || '')
            : null;

        if(offer)
        {
            dynamicReqRef.current++;
            setRpDynamicMenu(null);
            setObjectId(event.objectId);
            setObjectCategory(event.category);
            setRpShopOffer(offer);
            setMode(RP_SHOP_FURNITURE);
            return;
        }

        const reqId = ++dynamicReqRef.current;
        const rid = roomSession.roomId;
        const oid = event.objectId;
        const cat = event.category;
        const cls = furniMeta?.className || '';
        const qs = new URLSearchParams({
            roomId: String(rid),
            objectId: String(oid),
            className: cls
        });

        fetch(`/api/rp/furni-context?${ qs.toString() }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(reqId !== dynamicReqRef.current) return;
                if(data?.success && Array.isArray(data.actions) && data.actions.length > 0)
                {
                    setRpShopOffer(null);
                    setObjectId(oid);
                    setObjectCategory(cat);
                    setRpDynamicMenu({
                        title: data.title || furniMeta?.name || 'Artículo',
                        roomId: rid,
                        objectId: oid,
                        className: cls,
                        isOwnRoom: Boolean(data.isOwnRoom),
                        actions: data.actions
                    });
                    setMode(RP_DYNAMIC_FURNI);
                }
                else if(mode === RP_SHOP_FURNITURE || mode === RP_DYNAMIC_FURNI)
                {
                    onClose();
                }
            })
            .catch(() =>
            {
                if(reqId === dynamicReqRef.current && (mode === RP_SHOP_FURNITURE || mode === RP_DYNAMIC_FURNI))
                {
                    onClose();
                }
            });
    });

    useRoomEngineEvent<RoomEngineTriggerWidgetEvent>([
        RoomEngineTriggerWidgetEvent.OPEN_FURNI_CONTEXT_MENU,
        RoomEngineTriggerWidgetEvent.CLOSE_FURNI_CONTEXT_MENU,
        RoomEngineTriggerWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
        RoomEngineTriggerWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
        RoomEngineTriggerWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG,
        RoomEngineTriggerWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG,
        RoomEngineTriggerWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG
    ], event =>
    {
        const object = GetRoomEngine().getRoomObject(roomSession.roomId, event.objectId, event.category);

        if(!object) return;

        setObjectOwnerId(object.model.getValue<number>(RoomObjectVariable.FURNITURE_OWNER_ID));

        switch(event.type)
        {
            case RoomEngineTriggerWidgetEvent.REQUEST_MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG:
                if(!IsOwnerOfFurniture(object)) return;

                setConfirmingObjectId(object.id);
                setConfirmMode(MONSTERPLANT_SEED_CONFIRMATION);

                onClose();
                return;
            case RoomEngineTriggerWidgetEvent.REQUEST_EFFECTBOX_OPEN_DIALOG:
                if(!IsOwnerOfFurniture(object)) return;

                setConfirmingObjectId(object.id);
                setConfirmMode(EFFECTBOX_OPEN);

                onClose();
                return;
            case RoomEngineTriggerWidgetEvent.REQUEST_PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG:
                if(!IsOwnerOfFurniture(object)) return;

                setConfirmingObjectId(object.id);
                setConfirmMode(PURCHASABLE_CLOTHING_CONFIRMATION);

                onClose();
                return;
            case RoomEngineTriggerWidgetEvent.REQUEST_MYSTERYBOX_OPEN_DIALOG:
                roomSession.useMultistateItem(object.id);

                onClose();
                return;
            case RoomEngineTriggerWidgetEvent.REQUEST_MYSTERYTROPHY_OPEN_DIALOG:
                if(!IsOwnerOfFurniture(object)) return;

                setConfirmingObjectId(object.id);
                setConfirmMode(MYSTERYTROPHY_OPEN_DIALOG);

                onClose();
                return;
            case RoomEngineTriggerWidgetEvent.OPEN_FURNI_CONTEXT_MENU:

                setObjectId(object.id);

                switch(event.contextMenu)
                {
                    case ContextMenuEnum.FRIEND_FURNITURE:
                        setMode(ContextMenuEnum.FRIEND_FURNITURE);
                        return;
                    case ContextMenuEnum.MONSTERPLANT_SEED:
                        if(IsOwnerOfFurniture(object)) setMode(ContextMenuEnum.MONSTERPLANT_SEED);
                        return;
                    case ContextMenuEnum.MYSTERY_BOX:
                        setMode(ContextMenuEnum.MYSTERY_BOX);
                        return;
                    case ContextMenuEnum.MYSTERY_TROPHY:
                        if(IsOwnerOfFurniture(object)) setMode(ContextMenuEnum.MYSTERY_TROPHY);
                        return;
                    case ContextMenuEnum.RANDOM_TELEPORT:
                        setMode(ContextMenuEnum.RANDOM_TELEPORT);
                        return;
                    case ContextMenuEnum.PURCHASABLE_CLOTHING:
                        if(IsOwnerOfFurniture(object)) setMode(ContextMenuEnum.PURCHASABLE_CLOTHING);
                        return;
                }

                return;
            case RoomEngineTriggerWidgetEvent.CLOSE_FURNI_CONTEXT_MENU:
                if(object.id === objectId) onClose();
                return;
        }
    });

    useMessageEvent<GroupFurniContextMenuInfoMessageEvent>(GroupFurniContextMenuInfoMessageEvent, event =>
    {
        const parser = event.getParser();

        setObjectId(parser.objectId);
        setGroupData(parser);
        setIsGroupMember(parser.userIsMember);
        setMode(GROUP_FURNITURE);
    });

    return { objectId, objectCategory, mode, confirmMode, confirmingObjectId, groupData, isGroupMember, objectOwnerId, rpShopOffer, rpDynamicMenu, executeRpDynamicAction, closeConfirm, processAction, onClose };
}

export const useFurnitureContextMenuWidget = useFurnitureContextMenuWidgetState;
