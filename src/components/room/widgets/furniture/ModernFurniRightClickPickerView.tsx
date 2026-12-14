import { AdjustmentFilter, IRoomObjectSpriteVisualization, NitroPoint, RoomObjectCategory, RoomObjectVariable } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { GetFurnitureDataForRoomObject, GetNitroInstance, GetRoomEngine } from '../../../../api';
import { useRoom } from '../../../../hooks';
import { useEraTheme } from '../../../../hooks/era/useEraTheme';
import { isRoleplayMode } from '../../../roleplay/RoleplayService';
import './ModernFurniRightClickPickerView.scss';

interface PickedFurniItem
{
    objectId: number;
    category: number;
    name: string;
    iconUrl: string;
}

interface PickerMenuState
{
    x: number;
    y: number;
    roomId: number;
    items: PickedFurniItem[];
}

export const ModernFurniRightClickPickerView: FC<{}> = () =>
{
    const { roomSession = null } = useRoom();
    const { currentEra } = useEraTheme();
    const isModernClassic = (currentEra === 'modern') && !isRoleplayMode();

    const [ menu, setMenu ] = useState<PickerMenuState | null>(null);
    const [ hoveredIndex, setHoveredIndex ] = useState<number>(0);

    const menuRef = useRef<HTMLDivElement | null>(null);
    const highlightedRef = useRef<{
        roomId: number;
        objectId: number;
        category: number;
        viz: any;
        savedFilters: Array<{ sprite: any; filters: any }>;
    } | null>(null);
    const cyanFilterRef = useRef<AdjustmentFilter | null>(null);

    const clearHighlight = useCallback(() =>
    {
        const active = highlightedRef.current;
        if(!active) return;

        for(const entry of active.savedFilters)
        {
            try
            {
                if(entry.sprite)
                {
                    entry.sprite.filters = entry.filters;
                }
            }
            catch
            {
                // Ignore disposed sprites
            }
        }
        try
        {
            if(active.viz)
            {
                active.viz.updateSpriteCounter = (active.viz.updateSpriteCounter || 0) + 1;
            }
        }
        catch
        {
            // Ignore disposed visualization
        }
        highlightedRef.current = null;
    }, []);

    const applyHighlight = useCallback((roomId: number, objectId: number, category: number) =>
    {
        if(highlightedRef.current
            && highlightedRef.current.roomId === roomId
            && highlightedRef.current.objectId === objectId
            && highlightedRef.current.category === category)
        {
            return;
        }

        clearHighlight();

        try
        {
            const engine = GetRoomEngine();
            const roomObj = engine?.getRoomObject(roomId, objectId, category);
            const viz = roomObj?.visualization as IRoomObjectSpriteVisualization;
            if(!viz || !viz.spriteCount) return;

            if(!cyanFilterRef.current)
            {
                cyanFilterRef.current = new AdjustmentFilter({
                    red: 0.42,
                    green: 1.52,
                    blue: 1.36,
                    brightness: 1.34,
                    saturation: 1.28,
                    contrast: 1.05
                });
            }

            const filter = cyanFilterRef.current;
            const savedFilters: Array<{ sprite: any; filters: any }> = [];

            for(let i = 0; i < viz.spriteCount; i++)
            {
                const sp: any = viz.getSprite(i);
                if(!sp) continue;
                // Skip non-normal blend modes (ADD/SCREEN/MULTIPLY light halos render opaque black rectangles under PixiJS filters)
                if(sp.blendMode && sp.blendMode !== 0) continue;
                // Skip shadow and mask layers so only solid furni geometry glows cyan
                const assetName = typeof sp.libraryAssetName === 'string' ? sp.libraryAssetName : '';
                if(sp.tag === 'sd' || sp.tag === 'mask' || assetName.includes('_sd_') || assetName.includes('_mask_')) continue;

                const prev = Array.isArray(sp.filters) ? [ ...sp.filters ] : (sp.filters ? [ ...sp.filters ] : []);
                savedFilters.push({ sprite: sp, filters: prev });
                sp.filters = [ ...prev, filter ];
            }

            (viz as any).updateSpriteCounter = ((viz as any).updateSpriteCounter || 0) + 1;
            highlightedRef.current = { roomId, objectId, category, viz, savedFilters };
        }
        catch
        {
            // Ignore transient visualization state
        }
    }, [ clearHighlight ]);

    const closeMenu = useCallback(() =>
    {
        clearHighlight();
        setMenu(null);
    }, [ clearHighlight ]);

    // Update highlight whenever menu or hovered row changes
    useEffect(() =>
    {
        if(!menu || !menu.items.length)
        {
            clearHighlight();
            return;
        }
        const idx = Math.max(0, Math.min(menu.items.length - 1, hoveredIndex));
        const target = menu.items[idx];
        if(target)
        {
            applyHighlight(menu.roomId, target.objectId, target.category);
        }
    }, [ menu, hoveredIndex, applyHighlight, clearHighlight ]);

    // Clear on unmount, room change, or era switch
    useEffect(() =>
    {
        closeMenu();
    }, [ roomSession?.roomId, isModernClassic, closeMenu ]);

    useEffect(() => () => clearHighlight(), [ clearHighlight ]);

    // Attach right-click listener to room canvas in Modern Classic mode
    useEffect(() =>
    {
        if(!isModernClassic || !roomSession) return;

        const canvas = GetNitroInstance()?.application?.renderer?.view;
        if(!canvas) return;

        const roomId = roomSession.roomId;

        const onContextMenu = (e: MouseEvent) =>
        {
            const engine = GetRoomEngine();
            const rc: any = engine?.getRoomInstanceRenderingCanvas(roomId, 1);
            if(!engine || !rc) return;

            const rect = canvas.getBoundingClientRect();
            const scale = rc.scale || 1;
            const cx = Math.trunc((e.clientX - rect.left - (rc.screenOffsetX || 0)) / scale);
            const cy = Math.trunc((e.clientY - rect.top - (rc.screenOffsetY || 0)) / scale);

            // Map active floor & wall furni by RoomObject.instanceId (matches RoomSpriteCanvas extendedSprite.name)
            const objByInstance = new Map<string, { object: any; category: number }>();
            for(const category of [ RoomObjectCategory.FLOOR, RoomObjectCategory.WALL ])
            {
                const objs = engine.getRoomObjects(roomId, category) || [];
                for(const obj of objs)
                {
                    if(!obj) continue;
                    objByInstance.set(String(obj.instanceId), { object: obj, category });
                }
            }

            const seen = new Set<string>();
            const hits: PickedFurniItem[] = [];
            const activeCount = Number(rc._activeSpriteCount ?? rc._spriteCount ?? rc._display?.children?.length ?? 0);

            for(let spriteId = activeCount - 1; spriteId >= 0; spriteId--)
            {
                const extSprite = rc.getExtendedSprite?.(spriteId) || rc._display?.getChildAt?.(spriteId);
                if(!extSprite) continue;

                const pt = new NitroPoint(cx - extSprite.x, cy - extSprite.y);
                if(!extSprite.containsPoint?.(pt)) continue;

                const identifier = rc.getExtendedSpriteIdentifier?.(extSprite) || extSprite.name;
                if(!identifier) continue;

                const found = objByInstance.get(String(identifier));
                if(!found) continue;

                const dedupKey = `${ found.category }:${ found.object.id }`;
                if(seen.has(dedupKey)) continue;
                seen.add(dedupKey);

                const furniData = GetFurnitureDataForRoomObject(roomId, found.object.id, found.category);
                if(!furniData) continue;

                const typeId = found.object.model?.getValue?.(RoomObjectVariable.FURNITURE_TYPE_ID);
                const extra = found.object.model?.getValue?.(RoomObjectVariable.FURNITURE_EXTRADATA) || '';
                const iconUrl = found.category === RoomObjectCategory.FLOOR
                    ? engine.getFurnitureFloorIconUrl(typeId)
                    : engine.getFurnitureWallIconUrl(typeId, extra);

                hits.push({
                    objectId: found.object.id,
                    category: found.category,
                    name: furniData.name || furniData.className || 'Furni',
                    iconUrl: iconUrl || ''
                });
            }

            if(hits.length === 0)
            {
                closeMenu();
                return;
            }

            e.preventDefault();
            e.stopPropagation();

            const menuWidth = 285;
            const estHeight = Math.min(280, hits.length * 46 + 10);
            const clampedX = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, e.clientX + 6));
            const clampedY = Math.max(8, Math.min(window.innerHeight - estHeight - 38, e.clientY - 20));

            setHoveredIndex(0);
            setMenu({ x: clampedX, y: clampedY, roomId, items: hits });
        };

        canvas.addEventListener('contextmenu', onContextMenu);
        return () =>
        {
            canvas.removeEventListener('contextmenu', onContextMenu);
        };
    }, [ isModernClassic, roomSession, closeMenu ]);

    // Close menu on outside click or Escape key
    useEffect(() =>
    {
        if(!menu) return;

        const onMouseDown = (e: MouseEvent) =>
        {
            if(menuRef.current && menuRef.current.contains(e.target as Node)) return;
            closeMenu();
        };
        const onKeyDown = (e: KeyboardEvent) =>
        {
            if(e.key === 'Escape') closeMenu();
        };

        window.addEventListener('mousedown', onMouseDown, true);
        window.addEventListener('keydown', onKeyDown);
        return () =>
        {
            window.removeEventListener('mousedown', onMouseDown, true);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [ menu, closeMenu ]);

    const handleSelectFurni = (item: PickedFurniItem) =>
    {
        const targetRoomId = menu?.roomId;
        closeMenu();
        if(targetRoomId)
        {
            GetRoomEngine()?.selectRoomObject(targetRoomId, item.objectId, item.category);
        }
    };

    if(!menu || !isModernClassic) return null;

    return (
        <div
            ref={ menuRef }
            className="modern-furni-rc-picker"
            style={{ left: `${ menu.x }px`, top: `${ menu.y }px` }}
            onContextMenu={ e => e.preventDefault() }
        >
            <div className="modern-furni-rc-list">
                { menu.items.map((item, idx) => (
                    <button
                        key={ `${ item.category }-${ item.objectId }` }
                        type="button"
                        className={ `modern-furni-rc-row ${ idx === hoveredIndex ? 'is-active' : '' }` }
                        onMouseEnter={ () => setHoveredIndex(idx) }
                        onClick={ () => handleSelectFurni(item) }
                    >
                        <span className="modern-furni-rc-icon">
                            { item.iconUrl && <img src={ item.iconUrl } alt="" /> }
                        </span>
                        <span className="modern-furni-rc-name">{ item.name }</span>
                    </button>
                )) }
            </div>
        </div>
    );
};
