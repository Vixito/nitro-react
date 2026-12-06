import {
    FlatControllerAddedEvent,
    FlatControllerRemovedEvent,
    FlatControllersEvent,
    FloorHeightMapEvent,
    GetOccupiedTilesMessageComposer,
    GetRoomEntryTileMessageComposer,
    RemoveAllRightsMessageComposer,
    RoomEntryTileMessageEvent,
    RoomObjectVariable,
    RoomOccupiedTilesMessageEvent,
    RoomSettingsComposer,
    RoomSettingsDataEvent,
    RoomTakeRightsComposer,
    RoomUsersWithRightsComposer,
    RoomVariableEnum,
    RoomVisualizationSettingsEvent,
    SaveRoomSettingsComposer,
    UpdateFloorPropertiesMessageComposer,
    Vector3d
} from '@nitrots/nitro-renderer';
import { FC, MouseEvent as ReactMouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaCheck, FaDoorOpen, FaTimes, FaUndo } from 'react-icons/fa';
import toolFloorPlanIcon from '@/assets/images/roleplay/tool-floor-plan.png';
import toolRoomBuilderIcon from '@/assets/images/roleplay/tool-room-builder.png';
import toolRoomDimmerIcon from '@/assets/images/roleplay/tool-room-dimmer.png';
import toolRoomSettingsIcon from '@/assets/images/roleplay/tool-room-settings.png';
import toolWallDecorIcon from '@/assets/images/roleplay/tool-wall-decor.png';
import toolWallsFloorsIcon from '@/assets/images/roleplay/tool-walls-floors.png';
import toolWindowBgIcon from '@/assets/images/roleplay/tool-window-bg.png';
import {
    attemptItemPlacement,
    CreateLinkEvent,
    GetNitroInstance,
    GetRoomEngine,
    GetRoomSession,
    GetSessionDataManager,
    SendMessageComposer
} from '../../api';
import { useInventoryFurni, useMessageEvent } from '../../hooks';
import { convertNumbersForSaving, convertSettingToNumber } from '../floorplan-editor/common/Utils';

export type BuilderToolTab = null | 'settings' | 'lighting' | 'window' | 'walls' | 'decor' | 'floorplan';
type WallsSubTab = 'walls' | 'floors';
type FloorToolMode = 'add' | 'remove' | 'door';

interface RoomBuilderStyle
{
    lightColor: string;
    lightIntensity: number;
    lightBrightness: number;
    bgColor: string;
    paperFloor: string;
    paperWall: string;
    paperLandscape: string;
    hideWalls: boolean;
    thicknessWall: number;
    thicknessFloor: number;
    wallHeight: number;
}

interface RealRoomSettings
{
    roomId: number;
    roomName: string;
    roomDescription: string;
    categoryId: number;
    maxUsers: number;
    tags: string[];
    tradeState: number;
    allowWalkthrough: boolean;
    lockState: number;
    allowPets: boolean;
    allowPetsEat: boolean;
    hideWalls: boolean;
    wallThickness: number;
    floorThickness: number;
    chatMode: number;
    chatWeight: number;
    chatSpeed: number;
    chatDistance: number;
    chatProtection: number;
    allowMute: number;
    allowKick: number;
    allowBan: number;
}

const DEFAULT_STYLE: RoomBuilderStyle = {
    lightColor: '#ffffff',
    lightIntensity: 0,
    lightBrightness: 100,
    bgColor: '#000000',
    paperFloor: '0.0',
    paperWall: '0.0',
    paperLandscape: '0.0',
    hideWalls: false,
    thicknessWall: 0,
    thicknessFloor: 0,
    wallHeight: -1
};

const LANDSCAPE_GROUPS: Array<{ group: string; options: Array<{ id: string; label: string }> }> = [
    { group: 'Por defecto', options: [ { id: '0.0', label: 'Sin paisaje (Cielo por defecto)' } ] },
    {
        group: 'Ciudad y Cielo',
        options: [
            { id: '1.1', label: 'Ciudad 1 (Día)' },
            { id: '1.2', label: 'Ciudad 2 (Nubes)' },
            { id: '1.3', label: 'Ciudad 3 (Atardecer)' },
            { id: '1.4', label: 'Ciudad 4 (Noche)' },
            { id: '1.5', label: 'Ciudad 5 (Horizonte)' },
            { id: '1.6', label: 'Ciudad 6 (Cielo claro)' },
            { id: '1.7', label: 'Ciudad 7 (Cielo azul)' },
            { id: '1.8', label: 'Ciudad 8 (Nubes blancas)' },
            { id: '1.9', label: 'Ciudad 9 (Nublado)' },
            { id: '1.10', label: 'Ciudad 10 (Noche estrellada)' },
            { id: '1.11', label: 'Ciudad 11 (Urbano nocturno)' }
        ]
    },
    {
        group: 'Costa y Playa',
        options: [
            { id: '2.1', label: 'Costa 1' },
            { id: '2.3', label: 'Costa 2' },
            { id: '2.4', label: 'Costa 3' },
            { id: '2.5', label: 'Costa 4' },
            { id: '2.6', label: 'Costa 5' },
            { id: '2.7', label: 'Costa 6' }
        ]
    },
    {
        group: 'Montaña y Bosque',
        options: [
            { id: '3.1', label: 'Montaña 1' },
            { id: '3.3', label: 'Montaña 2' },
            { id: '3.4', label: 'Montaña 3' },
            { id: '3.5', label: 'Bosque 1' },
            { id: '3.6', label: 'Bosque 2' },
            { id: '3.7', label: 'Bosque 3' }
        ]
    },
    {
        group: 'Alhambra y Atardecer',
        options: [
            { id: '4.1', label: 'Alhambra 1' },
            { id: '4.3', label: 'Alhambra 2' },
            { id: '4.4', label: 'Alhambra 3' },
            { id: '4.5', label: 'Alhambra 4' },
            { id: '4.6', label: 'Alhambra 5' },
            { id: '4.7', label: 'Alhambra 6' }
        ]
    },
    {
        group: 'Clásicos y Especiales',
        options: [
            { id: '5.1', label: 'Paisaje 5.1' },
            { id: '5.3', label: 'Paisaje 5.3' },
            { id: '5.5', label: 'Paisaje 5.5' },
            { id: '6.1', label: 'Paisaje 6.1' },
            { id: '6.4', label: 'Paisaje 6.4' },
            { id: '7.1', label: 'Paisaje 7.1' },
            { id: '7.4', label: 'Paisaje 7.4' },
            { id: '7.7', label: 'Paisaje 7.7' }
        ]
    }
];

const WALLPAPER_OPTIONS: Array<{ id: string; label: string }> = [
    { id: '0.0', label: 'Pared clásica por defecto' },
    { id: '101', label: 'Liso claro (#101)' },
    { id: '102', label: 'Beige cálido (#102)' },
    { id: '103', label: 'Gris urbano (#103)' },
    { id: '104', label: 'Celeste suave (#104)' },
    { id: '105', label: 'Verde menta (#105)' },
    { id: '106', label: 'Amarillo crema (#106)' },
    { id: '107', label: 'Rosa pastel (#107)' },
    { id: '108', label: 'Azul marino (#108)' },
    { id: '109', label: 'Rojo ladrillo (#109)' },
    { id: '110', label: 'Gris oscuro (#110)' },
    { id: '201', label: 'Rayas clásicas (#201)' },
    { id: '202', label: 'Rayas elegantes (#202)' },
    { id: '203', label: 'Rayas azules (#203)' },
    { id: '204', label: 'Rayas verdes (#204)' },
    { id: '205', label: 'Rayas oscuras (#205)' },
    { id: '301', label: 'Ladrillo visto (#301)' },
    { id: '302', label: 'Piedra rústica (#302)' },
    { id: '303', label: 'Madera cálida (#303)' },
    { id: '304', label: 'Panel industrial (#304)' },
    { id: '401', label: 'Azulejo blanco (#401)' },
    { id: '402', label: 'Azulejo hospital (#402)' },
    { id: '403', label: 'Azulejo cocina (#403)' },
    { id: '501', label: 'Muro urbano (#501)' },
    { id: '502', label: 'Concreto gris (#502)' },
    { id: '1001', label: 'Acabado moderno 1 (#1001)' },
    { id: '1002', label: 'Acabado moderno 2 (#1002)' },
    { id: '1003', label: 'Acabado moderno 3 (#1003)' },
    { id: '1004', label: 'Acabado moderno 4 (#1004)' },
    { id: '1005', label: 'Acabado moderno 5 (#1005)' }
];

const FLOOR_OPTIONS: Array<{ id: string; label: string }> = [
    { id: '0.0', label: 'Suelo clásico por defecto' },
    { id: '101', label: 'Baldosas beige (#101)' },
    { id: '102', label: 'Baldosas gris (#102)' },
    { id: '103', label: 'Baldosas blancas (#103)' },
    { id: '104', label: 'Baldosas oscuras (#104)' },
    { id: '105', label: 'Baldosas azul (#105)' },
    { id: '106', label: 'Baldosas madera (#106)' },
    { id: '201', label: 'Madera clara (#201)' },
    { id: '202', label: 'Madera roble (#202)' },
    { id: '203', label: 'Madera oscura (#203)' },
    { id: '204', label: 'Parquet elegante (#204)' },
    { id: '301', label: 'Alfombra roja (#301)' },
    { id: '302', label: 'Alfombra azul (#302)' },
    { id: '303', label: 'Alfombra verde (#303)' },
    { id: '304', label: 'Alfombra gris (#304)' },
    { id: '401', label: 'Asfalto urbano (#401)' },
    { id: '402', label: 'Adoquín plaza (#402)' },
    { id: '403', label: 'Piedra exterior (#403)' },
    { id: '404', label: 'Mármol blanco (#404)' },
    { id: '501', label: 'Césped parque (#501)' },
    { id: '502', label: 'Arena playa (#502)' },
    { id: '503', label: 'Cemento taller (#503)' },
    { id: '601', label: 'Diseño especial 1 (#601)' },
    { id: '602', label: 'Diseño especial 2 (#602)' },
    { id: '604', label: 'Diseño especial 3 (#604)' },
    { id: '605', label: 'Diseño especial 4 (#605)' }
];

const THICKNESS_OPTIONS = [
    { value: -2, label: 'Muy fino' },
    { value: -1, label: 'Fino' },
    { value: 0, label: 'Normal' },
    { value: 1, label: 'Grueso' }
];

function dispatchRoomLighting(style: Pick<RoomBuilderStyle, 'lightColor' | 'lightIntensity' | 'lightBrightness' | 'bgColor'>): void
{
    window.dispatchEvent(new CustomEvent('habbten-rp-room-lighting', { detail: style }));
}

function parseTilemapToMap(tilemapStr: string): Map<string, string>
{
    const map = new Map<string, string>();
    if(!tilemapStr) return map;
    const rows = tilemapStr.replace(/\n/g, '').split('\r').filter(r => r.length > 0);
    for(let y = 0; y < rows.length; y++)
    {
        const row = rows[y];
        for(let x = 0; x < row.length; x++)
        {
            const ch = row.charAt(x).toLowerCase();
            if(ch && ch !== 'x') map.set(`${ x },${ y }`, ch);
        }
    }
    return map;
}

function getRoomScreenProjection(roomId: number)
{
    const engine = GetRoomEngine();
    const canvas = engine?.getRoomInstanceRenderingCanvas(roomId, 1);
    const geometry = canvas?.geometry;
    if(!canvas || !geometry) return null;

    const scale = canvas.scale || 1;
    const halfW = Math.round(canvas.width / 2) + canvas.screenOffsetX;
    const halfH = Math.round(canvas.height / 2) + canvas.screenOffsetY;

    const toScreen = (tx: number, ty: number, tz: number = 0): [ number, number ] | null =>
    {
        const pt = geometry.getScreenPoint(new Vector3d(tx, ty, tz));
        if(!pt) return null;
        return [
            (pt.x * scale) + halfW,
            (pt.y * scale) + halfH
        ];
    };

    const origin = toScreen(0, 0, 0);
    const px = toScreen(1, 0, 0);
    const py = toScreen(0, 1, 0);
    if(!origin || !px || !py) return null;

    const vxX = px[0] - origin[0];
    const vxY = px[1] - origin[1];
    const vyX = py[0] - origin[0];
    const vyY = py[1] - origin[1];
    const det = (vxX * vyY) - (vxY * vyX);
    if(Math.abs(det) < 1e-5) return null;

    const screenToTile = (sx: number, sy: number): [ number, number ] =>
    {
        const dx = sx - origin[0];
        const dy = sy - origin[1];
        const u = ((dx * vyY) - (dy * vyX)) / det;
        const v = ((vxX * dy) - (vxY * dx)) / det;
        return [ Math.floor(u + 0.5), Math.floor(v + 0.5) ];
    };

    return { canvas, scale, toScreen, screenToTile };
}

interface RoleplayRoomBuilderPanelProps
{
    isMobile: boolean;
    currentRoomName: string;
    onToast: (type: 'ok' | 'err' | 'warn', text: string) => void;
}

export const RoleplayRoomBuilderPanel: FC<RoleplayRoomBuilderPanelProps> = ({ isMobile, currentRoomName, onToast }) =>
{
    const [ barHovered, setBarHovered ] = useState<boolean>(false);
    const [ activeTab, setActiveTab ] = useState<BuilderToolTab>(null);
    const [ hoveredLabel, setHoveredLabel ] = useState<string>('');
    const [ wallsSubTab, setWallsSubTab ] = useState<WallsSubTab>('walls');
    const [ selectedRightUid, setSelectedRightUid ] = useState<string>('');
    const [ grantedRights, setGrantedRights ] = useState<Array<{ id: number; name: string }>>([]);
    const [ saving, setSaving ] = useState<boolean>(false);
    const [ selectedWallItemId, setSelectedWallItemId ] = useState<string>('');

    // Ajustes reales de la sala (sincronizados con Arcturus)
    const [ roomSettings, setRoomSettings ] = useState<RealRoomSettings | null>(null);
    const [ roomNameDraft, setRoomNameDraft ] = useState<string>(currentRoomName);
    const [ doorModeDraft, setDoorModeDraft ] = useState<number>(0);
    const [ walkthroughDraft, setWalkthroughDraft ] = useState<boolean>(true);
    const [ maxUsersDraft, setMaxUsersDraft ] = useState<number>(50);

    // Estilo real de la sala (iluminación WebGL + wallpaper/floor/landscape/grosores)
    const [ styleCfg, setStyleCfg ] = useState<RoomBuilderStyle>(DEFAULT_STYLE);
    const savedStyleRef = useRef<RoomBuilderStyle>(DEFAULT_STYLE);

    // Estado del Editor de plano en sala
    const [ floorTool, setFloorTool ] = useState<FloorToolMode>('add');
    const [ tileHeightChar, setTileHeightChar ] = useState<string>('0');
    const [ baseTilemapStr, setBaseTilemapStr ] = useState<string>(() => (window as any)?.__habbtenFloorplanCache?.tilemap || '');
    const [ rawWallHeight, setRawWallHeight ] = useState<number>(() =>
    {
        const cached = (window as any)?.__habbtenFloorplanCache?.wallHeight;
        return typeof cached === 'number' ? cached : -1;
    });
    const [ floorThickWall, setFloorThickWall ] = useState<number>(() => (window as any)?.__habbtenFloorplanCache?.thicknessWall ?? 1);
    const [ floorThickFloor, setFloorThickFloor ] = useState<number>(() => (window as any)?.__habbtenFloorplanCache?.thicknessFloor ?? 1);
    const [ doorPos, setDoorPos ] = useState<{ x: number; y: number; dir: number }>({ x: 0, y: 0, dir: 2 });
    const [ occupiedSet, setOccupiedSet ] = useState<Set<string>>(() => new Set());
    const [ undoDepth, setUndoDepth ] = useState<number>(0);

    const floorCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const baseTilesRef = useRef<Map<string, string>>(new Map());
    const draftTilesRef = useRef<Map<string, string>>(new Map());
    const historyRef = useRef<Array<Map<string, string>>>([]);
    const hoverTileRef = useRef<[ number, number ] | null>(null);
    const paintingRef = useRef<boolean>(false);
    const strokePushedRef = useRef<boolean>(false);
    const panningRef = useRef<{ active: boolean; lastX: number; lastY: number }>({ active: false, lastX: 0, lastY: 0 });
    const floorToolRef = useRef<FloorToolMode>('add');
    floorToolRef.current = floorTool;
    const tileHeightRef = useRef<string>('0');
    tileHeightRef.current = tileHeightChar;
    const doorPosRef = useRef<{ x: number; y: number; dir: number }>(doorPos);
    doorPosRef.current = doorPos;

    const { groupItems = [], activate: activateInventory } = useInventoryFurni();
    const wallInventoryItems = useMemo(() => (groupItems || []).filter(g => g && g.isWallItem && g.getTotalCount() > 0), [ groupItems ]);

    const roomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || 0;

    // Silenciar el modal clásico de RoomSettings mientras el panel RP está abierto
    useEffect(() =>
    {
        (window as any).__habbtenRpBuilderOpen = (activeTab !== null);
        return () =>
        {
            (window as any).__habbtenRpBuilderOpen = false;
        };
    }, [ activeTab ]);

    // Cargar estilo guardado del servidor al entrar a cualquier sala RP y aplicarlo en vivo
    const loadServerRoomStyle = useCallback(async (targetRoomId: number) =>
    {
        if(!targetRoomId || targetRoomId <= 0) return;
        try
        {
            const res = await fetch(`/api/rp/room-style/${ targetRoomId }`, { credentials: 'include' });
            const json = await res.json();
            if(json?.success && json.style)
            {
                const next: RoomBuilderStyle = {
                    lightColor: json.style.lightColor || '#ffffff',
                    lightIntensity: Number(json.style.lightIntensity ?? 0),
                    lightBrightness: Number(json.style.lightBrightness ?? 100),
                    bgColor: json.style.bgColor || '#000000',
                    paperFloor: String(json.style.paperFloor || '0.0'),
                    paperWall: String(json.style.paperWall || '0.0'),
                    paperLandscape: String(json.style.paperLandscape || '0.0'),
                    hideWalls: Boolean(json.style.hideWalls),
                    thicknessWall: Number(json.style.thicknessWall ?? 0),
                    thicknessFloor: Number(json.style.thicknessFloor ?? 0),
                    wallHeight: Number(json.style.wallHeight ?? -1)
                };
                savedStyleRef.current = next;
                setStyleCfg(next);
                dispatchRoomLighting(next);
                if(json.style.roomName) setRoomNameDraft(json.style.roomName);
            }
        }
        catch (_) {}
    }, []);

    useEffect(() =>
    {
        setRoomNameDraft(currentRoomName);
        if(activeTab === 'floorplan') setActiveTab(null);
        if(roomId > 0)
        {
            loadServerRoomStyle(roomId);
        }
        else
        {
            dispatchRoomLighting(DEFAULT_STYLE);
        }
    }, [ roomId, currentRoomName, loadServerRoomStyle ]);

    // Escuchar actualizaciones de estilo de sala enviadas por otros usuarios en tiempo real (via SSE -> custom event)
    useEffect(() =>
    {
        const onRemoteStyle = (ev: Event) =>
        {
            const st = (ev as CustomEvent)?.detail;
            if(!st || Number(st.roomId) !== Number(roomId)) return;
            const next: RoomBuilderStyle = {
                lightColor: st.lightColor || '#ffffff',
                lightIntensity: Number(st.lightIntensity ?? 0),
                lightBrightness: Number(st.lightBrightness ?? 100),
                bgColor: st.bgColor || '#000000',
                paperFloor: String(st.paperFloor || '0.0'),
                paperWall: String(st.paperWall || '0.0'),
                paperLandscape: String(st.paperLandscape || '0.0'),
                hideWalls: Boolean(st.hideWalls),
                thicknessWall: Number(st.thicknessWall ?? 0),
                thicknessFloor: Number(st.thicknessFloor ?? 0),
                wallHeight: Number(st.wallHeight ?? -1)
            };
            savedStyleRef.current = next;
            setStyleCfg(next);
            dispatchRoomLighting(next);
        };
        window.addEventListener('habbten-rp-remote-room-style', onRemoteStyle);
        return () => window.removeEventListener('habbten-rp-remote-room-style', onRemoteStyle);
    }, [ roomId ]);

    // Al abrir 'settings', pedir ajustes reales y lista de permisos a Arcturus
    useEffect(() =>
    {
        if(activeTab === 'settings' && roomId > 0)
        {
            (window as any).__habbtenRpBuilderOpen = true;
            try
            {
                SendMessageComposer(new RoomSettingsComposer(roomId));
                SendMessageComposer(new RoomUsersWithRightsComposer(roomId));
            }
            catch (_) {}
        }
        if(activeTab === 'decor' && activateInventory && wallInventoryItems.length === 0)
        {
            try { activateInventory(); } catch (_) {}
        }
    }, [ activeTab, roomId, activateInventory ]);

    // Escuchar ajustes reales de sala
    useMessageEvent<RoomSettingsDataEvent>(RoomSettingsDataEvent, event =>
    {
        const data = event.getParser()?.data;
        if(!data || data.roomId !== roomId) return;
        const parsed: RealRoomSettings = {
            roomId: data.roomId,
            roomName: data.name,
            roomDescription: data.description,
            categoryId: data.categoryId,
            maxUsers: data.maximumVisitorsLimit,
            tags: data.tags || [],
            tradeState: data.tradeMode,
            allowWalkthrough: data.allowWalkThrough,
            lockState: data.doorMode,
            allowPets: data.allowPets,
            allowPetsEat: data.allowFoodConsume,
            hideWalls: data.hideWalls,
            wallThickness: data.wallThickness,
            floorThickness: data.floorThickness,
            chatMode: data.chatSettings?.mode ?? 0,
            chatWeight: data.chatSettings?.weight ?? 1,
            chatSpeed: data.chatSettings?.speed ?? 1,
            chatDistance: data.chatSettings?.distance ?? 50,
            chatProtection: data.chatSettings?.protection ?? 1,
            allowMute: data.roomModerationSettings?.allowMute ?? 0,
            allowKick: data.roomModerationSettings?.allowKick ?? 0,
            allowBan: data.roomModerationSettings?.allowBan ?? 0
        };
        setRoomSettings(parsed);
        setRoomNameDraft(parsed.roomName);
        setDoorModeDraft(parsed.lockState);
        setWalkthroughDraft(parsed.allowWalkthrough);
        setMaxUsersDraft(parsed.maxUsers);
    });

    // Escuchar permisos reales de sala
    useMessageEvent<FlatControllersEvent>(FlatControllersEvent, event =>
    {
        const parser = event.getParser();
        if(!parser || parser.roomId !== roomId) return;
        const next: Array<{ id: number; name: string }> = [];
        parser.users.forEach((name, id) => next.push({ id, name }));
        setGrantedRights(next);
    });

    useMessageEvent<FlatControllerAddedEvent>(FlatControllerAddedEvent, event =>
    {
        const parser = event.getParser();
        if(!parser || parser.roomId !== roomId) return;
        setGrantedRights(prev => prev.some(u => u.id === parser.data.userId)
            ? prev
            : [ ...prev, { id: parser.data.userId, name: parser.data.userName } ]);
    });

    useMessageEvent<FlatControllerRemovedEvent>(FlatControllerRemovedEvent, event =>
    {
        const parser = event.getParser();
        if(!parser || parser.roomId !== roomId) return;
        setGrantedRights(prev => prev.filter(u => u.id !== parser.userId));
    });

    // Escuchar paquetes del plano de la sala en tiempo real
    useMessageEvent<FloorHeightMapEvent>(FloorHeightMapEvent, event =>
    {
        const parser = event.getParser();
        setBaseTilemapStr(parser.model);
        setRawWallHeight(parser.wallHeight);
    });

    useMessageEvent<RoomVisualizationSettingsEvent>(RoomVisualizationSettingsEvent, event =>
    {
        const parser = event.getParser();
        setFloorThickFloor(convertSettingToNumber(parser.thicknessFloor));
        setFloorThickWall(convertSettingToNumber(parser.thicknessWall));
    });

    useMessageEvent<RoomEntryTileMessageEvent>(RoomEntryTileMessageEvent, event =>
    {
        const parser = event.getParser();
        setDoorPos({ x: parser.x, y: parser.y, dir: parser.direction });
    });

    useMessageEvent<RoomOccupiedTilesMessageEvent>(RoomOccupiedTilesMessageEvent, event =>
    {
        const parser = event.getParser();
        const next = new Set<string>();
        const blocked = parser.blockedTilesMap;
        if(Array.isArray(blocked))
        {
            for(let y = 0; y < blocked.length; y++)
            {
                const row = blocked[y];
                if(!Array.isArray(row)) continue;
                for(let x = 0; x < row.length; x++)
                {
                    if(row[x]) next.add(`${ x },${ y }`);
                }
            }
        }
        setOccupiedSet(next);
    });

    // Inicializar borrador cuando se activa Editor de plano
    const initFloorplanDraft = useCallback(() =>
    {
        const cached = (window as any)?.__habbtenFloorplanCache || {};
        const modelStr = baseTilemapStr || cached.tilemap || '';
        const parsed = parseTilemapToMap(modelStr);

        if(parsed.size === 0 && roomId > 0)
        {
            const engine = GetRoomEngine();
            const minX = Math.max(0, Math.floor(engine?.getRoomInstanceVariable<number>(roomId, RoomVariableEnum.ROOM_MIN_X) || 0));
            const maxX = Math.min(40, Math.ceil(engine?.getRoomInstanceVariable<number>(roomId, RoomVariableEnum.ROOM_MAX_X) || 6));
            const minY = Math.max(0, Math.floor(engine?.getRoomInstanceVariable<number>(roomId, RoomVariableEnum.ROOM_MIN_Y) || 0));
            const maxY = Math.min(40, Math.ceil(engine?.getRoomInstanceVariable<number>(roomId, RoomVariableEnum.ROOM_MAX_Y) || 6));
            for(let y = minY; y <= maxY; y++)
            {
                for(let x = minX; x <= maxX; x++)
                {
                    parsed.set(`${ x },${ y }`, '0');
                }
            }
        }

        if(typeof cached.wallHeight === 'number' && rawWallHeight === -1) setRawWallHeight(cached.wallHeight);
        if(cached.thicknessFloor !== undefined) setFloorThickFloor(cached.thicknessFloor);
        if(cached.thicknessWall !== undefined) setFloorThickWall(cached.thicknessWall);

        baseTilesRef.current = new Map(parsed);
        draftTilesRef.current = new Map(parsed);
        historyRef.current = [];
        setUndoDepth(0);

        try
        {
            SendMessageComposer(new GetRoomEntryTileMessageComposer());
            SendMessageComposer(new GetOccupiedTilesMessageComposer());
        }
        catch (_) {}
    }, [ baseTilemapStr, rawWallHeight, roomId ]);

    // Render loop del grid isométrico en sala mientras activeTab === 'floorplan'
    useEffect(() =>
    {
        if(activeTab !== 'floorplan') return;
        initFloorplanDraft();

        const onKeyDown = (e: KeyboardEvent) =>
        {
            if(e.key === 'Escape') setActiveTab(null);
        };
        window.addEventListener('keydown', onKeyDown);

        let rafId = 0;
        const drawFrame = () =>
        {
            const canvasEl = floorCanvasRef.current;
            const activeRoomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || 0;
            if(canvasEl && activeRoomId > 0)
            {
                const dpr = Math.min(2, window.devicePixelRatio || 1);
                const w = window.innerWidth;
                const h = window.innerHeight;
                if(canvasEl.width !== Math.floor(w * dpr) || canvasEl.height !== Math.floor(h * dpr))
                {
                    canvasEl.width = Math.floor(w * dpr);
                    canvasEl.height = Math.floor(h * dpr);
                }

                const ctx = canvasEl.getContext('2d');
                if(ctx)
                {
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                    ctx.clearRect(0, 0, w, h);

                    const proj = getRoomScreenProjection(activeRoomId);
                    if(proj)
                    {
                        const { toScreen, screenToTile } = proj;

                        const corners = [
                            screenToTile(0, 0),
                            screenToTile(w, 0),
                            screenToTile(0, h),
                            screenToTile(w, h)
                        ];
                        let minX = Math.max(-16, Math.min(...corners.map(c => c[0])) - 2);
                        let maxX = Math.min(64, Math.max(...corners.map(c => c[0])) + 2);
                        let minY = Math.max(-16, Math.min(...corners.map(c => c[1])) - 2);
                        let maxY = Math.min(64, Math.max(...corners.map(c => c[1])) + 2);

                        ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        for(let x = minX; x <= maxX + 1; x++)
                        {
                            const p1 = toScreen(x - 0.5, minY - 0.5, 0);
                            const p2 = toScreen(x - 0.5, maxY + 0.5, 0);
                            if(p1 && p2) { ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); }
                        }
                        for(let y = minY; y <= maxY + 1; y++)
                        {
                            const p1 = toScreen(minX - 0.5, y - 0.5, 0);
                            const p2 = toScreen(maxX + 0.5, y - 0.5, 0);
                            if(p1 && p2) { ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); }
                        }
                        ctx.stroke();

                        const drawDiamond = (tx: number, ty: number, fill: string, stroke: string, lineWidth: number = 1.5, withX: boolean = false) =>
                        {
                            const pTop = toScreen(tx - 0.5, ty - 0.5, 0);
                            const pRight = toScreen(tx + 0.5, ty - 0.5, 0);
                            const pBot = toScreen(tx + 0.5, ty + 0.5, 0);
                            const pLeft = toScreen(tx - 0.5, ty + 0.5, 0);
                            if(!pTop || !pRight || !pBot || !pLeft) return;

                            ctx.beginPath();
                            ctx.moveTo(pTop[0], pTop[1]);
                            ctx.lineTo(pRight[0], pRight[1]);
                            ctx.lineTo(pBot[0], pBot[1]);
                            ctx.lineTo(pLeft[0], pLeft[1]);
                            ctx.closePath();

                            if(fill) { ctx.fillStyle = fill; ctx.fill(); }
                            if(stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
                            if(withX)
                            {
                                ctx.beginPath();
                                ctx.moveTo(pTop[0] + (pBot[0] - pTop[0]) * 0.25, pTop[1] + (pBot[1] - pTop[1]) * 0.25);
                                ctx.lineTo(pTop[0] + (pBot[0] - pTop[0]) * 0.75, pTop[1] + (pBot[1] - pTop[1]) * 0.75);
                                ctx.moveTo(pLeft[0] + (pRight[0] - pLeft[0]) * 0.25, pLeft[1] + (pRight[1] - pLeft[1]) * 0.25);
                                ctx.lineTo(pLeft[0] + (pRight[0] - pLeft[0]) * 0.75, pLeft[1] + (pRight[1] - pLeft[1]) * 0.75);
                                ctx.strokeStyle = 'rgba(254, 202, 202, 0.9)';
                                ctx.lineWidth = 1.5;
                                ctx.stroke();
                            }
                        };

                        const base = baseTilesRef.current;
                        const draft = draftTilesRef.current;

                        draft.forEach((hCh, key) =>
                        {
                            if(!base.has(key) || base.get(key) !== hCh)
                            {
                                const [ tx, ty ] = key.split(',').map(Number);
                                drawDiamond(tx, ty, 'rgba(34, 197, 94, 0.34)', 'rgba(134, 239, 172, 0.92)', 1.5);
                            }
                        });

                        base.forEach((_, key) =>
                        {
                            if(!draft.has(key))
                            {
                                const [ tx, ty ] = key.split(',').map(Number);
                                drawDiamond(tx, ty, 'rgba(220, 38, 38, 0.42)', 'rgba(248, 113, 113, 0.95)', 1.5, true);
                            }
                        });

                        // Marcar baldosa de la puerta en dorado
                        const curDoor = doorPosRef.current;
                        if(draft.has(`${ curDoor.x },${ curDoor.y }`))
                        {
                            drawDiamond(curDoor.x, curDoor.y, 'rgba(250, 204, 21, 0.45)', 'rgba(254, 240, 138, 0.98)', 2);
                        }

                        const hov = hoverTileRef.current;
                        if(hov)
                        {
                            const mode = floorToolRef.current;
                            const fill = mode === 'add'
                                ? 'rgba(96, 165, 250, 0.42)'
                                : mode === 'door'
                                    ? 'rgba(250, 204, 21, 0.5)'
                                    : 'rgba(239, 68, 68, 0.42)';
                            const stroke = mode === 'add'
                                ? 'rgba(226, 232, 240, 0.95)'
                                : mode === 'door'
                                    ? 'rgba(254, 240, 138, 1)'
                                    : 'rgba(254, 202, 202, 0.95)';
                            drawDiamond(hov[0], hov[1], fill, stroke, 1.6);
                        }
                    }
                }
            }
            rafId = requestAnimationFrame(drawFrame);
        };

        rafId = requestAnimationFrame(drawFrame);
        return () =>
        {
            cancelAnimationFrame(rafId);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [ activeTab, initFloorplanDraft ]);

    const applyTileEdit = useCallback((tx: number, ty: number) =>
    {
        if(tx < 0 || ty < 0 || tx >= 64 || ty >= 64) return;
        const key = `${ tx },${ ty }`;
        const draft = draftTilesRef.current;

        if(floorToolRef.current === 'door')
        {
            if(!draft.has(key))
            {
                onToast('warn', 'La puerta debe ir sobre una baldosa existente.');
                return;
            }
            setDoorPos(prev => ({ ...prev, x: tx, y: ty }));
            onToast('ok', `Puerta movida a (${ tx }, ${ ty }). Guarda para aplicar.`);
            return;
        }

        if(floorToolRef.current === 'add')
        {
            const targetHeight = tileHeightRef.current || '0';
            if(draft.get(key) === targetHeight) return;
            if(!strokePushedRef.current)
            {
                historyRef.current.push(new Map(draft));
                strokePushedRef.current = true;
                setUndoDepth(historyRef.current.length);
            }
            draft.set(key, targetHeight);
        }
        else
        {
            if(!draft.has(key)) return;
            if(tx === doorPosRef.current.x && ty === doorPosRef.current.y)
            {
                if(!strokePushedRef.current) onToast('warn', 'No puedes borrar la baldosa de la puerta.');
                return;
            }
            if(occupiedSet.has(key))
            {
                if(!strokePushedRef.current) onToast('warn', 'Quita primero el furni sobre esa baldosa.');
                return;
            }
            if(!strokePushedRef.current)
            {
                historyRef.current.push(new Map(draft));
                strokePushedRef.current = true;
                setUndoDepth(historyRef.current.length);
            }
            draft.delete(key);
        }
    }, [ occupiedSet, onToast ]);

    const handleFloorPointerDown = (e: ReactMouseEvent<HTMLCanvasElement>) =>
    {
        if(e.button === 2 || e.button === 1)
        {
            panningRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
            return;
        }
        if(e.button !== 0) return;
        const activeRoomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || 0;
        const proj = getRoomScreenProjection(activeRoomId);
        if(!proj) return;

        paintingRef.current = (floorToolRef.current !== 'door');
        strokePushedRef.current = false;
        const [ tx, ty ] = proj.screenToTile(e.clientX, e.clientY);
        hoverTileRef.current = [ tx, ty ];
        applyTileEdit(tx, ty);
    };

    const handleFloorPointerMove = (e: ReactMouseEvent<HTMLCanvasElement>) =>
    {
        const activeRoomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || 0;
        if(panningRef.current.active)
        {
            const canvas = GetRoomEngine()?.getRoomInstanceRenderingCanvas(activeRoomId, 1);
            if(canvas)
            {
                canvas.screenOffsetX += (e.clientX - panningRef.current.lastX);
                canvas.screenOffsetY += (e.clientY - panningRef.current.lastY);
                GetNitroInstance()?.application?.render();
            }
            panningRef.current.lastX = e.clientX;
            panningRef.current.lastY = e.clientY;
            return;
        }

        const proj = getRoomScreenProjection(activeRoomId);
        if(!proj) return;
        const [ tx, ty ] = proj.screenToTile(e.clientX, e.clientY);
        hoverTileRef.current = [ tx, ty ];
        if(paintingRef.current) applyTileEdit(tx, ty);
    };

    const handleFloorPointerUp = () =>
    {
        paintingRef.current = false;
        strokePushedRef.current = false;
        panningRef.current.active = false;
    };

    const handleFloorUndo = () =>
    {
        if(historyRef.current.length === 0) return;
        const prev = historyRef.current.pop();
        if(prev) draftTilesRef.current = prev;
        setUndoDepth(historyRef.current.length);
    };

    const handleFloorCancel = () =>
    {
        draftTilesRef.current = new Map(baseTilesRef.current);
        historyRef.current = [];
        setUndoDepth(0);
        setActiveTab(null);
    };

    const handleFloorSave = () =>
    {
        const draft = draftTilesRef.current;
        if(draft.size === 0)
        {
            onToast('err', 'La sala debe tener al menos una baldosa.');
            return;
        }

        let maxX = 0;
        let maxY = 0;
        draft.forEach((_, key) =>
        {
            const [ x, y ] = key.split(',').map(Number);
            if(x > maxX) maxX = x;
            if(y > maxY) maxY = y;
        });

        const width = Math.min(64, maxX + 1);
        const height = Math.min(64, maxY + 1);
        const rows: string[] = [];
        for(let y = 0; y < height; y++)
        {
            let row = '';
            for(let x = 0; x < width; x++)
            {
                row += draft.get(`${ x },${ y }`) || 'x';
            }
            rows.push(row);
        }

        let doorX = doorPos.x;
        let doorY = doorPos.y;
        if(!draft.has(`${ doorX },${ doorY }`))
        {
            const firstKey = draft.keys().next().value as string;
            const [ fx, fy ] = firstKey.split(',').map(Number);
            doorX = fx;
            doorY = fy;
        }

        const tilemapString = rows.join('\r');

        try
        {
            SendMessageComposer(new UpdateFloorPropertiesMessageComposer(
                tilemapString,
                doorX,
                doorY,
                doorPos.dir,
                convertNumbersForSaving(floorThickWall),
                convertNumbersForSaving(floorThickFloor),
                rawWallHeight
            ));
            onToast('ok', 'Plano de suelo guardado en la sala.');
            setActiveTab(null);
        }
        catch (_)
        {
            onToast('err', 'No tienes permisos para editar el plano de esta sala.');
        }
    };

    // Usuarios reales actualmente dentro de la sala
    const roomUsers = useMemo(() =>
    {
        try
        {
            const session = GetRoomSession();
            const ownId = GetSessionDataManager()?.userId;
            const list: Array<{ id: number; name: string }> = [];
            const mgr: any = session?.userDataManager;
            const map = mgr?._userDataByRoomIndex || mgr?._usersByIndex || mgr?._userDataByIndex;
            if(map && typeof map.forEach === 'function')
            {
                map.forEach((u: any) =>
                {
                    if(u && u.type === 1 && u.webID && u.webID !== ownId && !list.some(x => x.id === u.webID))
                    {
                        list.push({ id: u.webID, name: u.name || `Usuario #${ u.webID }` });
                    }
                });
            }
            return list;
        }
        catch (_)
        {
            return [];
        }
    }, [ activeTab, roomId ]);

    const applyVisualPreview = useCallback((next: RoomBuilderStyle) =>
    {
        dispatchRoomLighting(next);

        const activeRoomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || -1;
        if(activeRoomId <= 0) return;

        try
        {
            const engine = GetRoomEngine();
            if(engine)
            {
                const curFloor = engine.getRoomInstanceVariable<string>(activeRoomId, RoomObjectVariable.ROOM_FLOOR_TYPE) || '0.0';
                const curWall = engine.getRoomInstanceVariable<string>(activeRoomId, RoomObjectVariable.ROOM_WALL_TYPE) || '0.0';
                const curLand = engine.getRoomInstanceVariable<string>(activeRoomId, RoomObjectVariable.ROOM_LANDSCAPE_TYPE) || '0.0';

                engine.updateRoomInstancePlaneType(
                    activeRoomId,
                    next.paperFloor || curFloor,
                    next.paperWall || curWall,
                    next.paperLandscape || curLand,
                    true
                );
                engine.updateRoomInstancePlaneVisibility(activeRoomId, !next.hideWalls, true);
                engine.updateRoomInstancePlaneThickness(activeRoomId, next.thicknessWall, next.thicknessFloor);
                GetNitroInstance()?.application?.render();
            }
        }
        catch (_) {}
    }, []);

    const updateStyle = (patch: Partial<RoomBuilderStyle>) =>
    {
        setStyleCfg(prev =>
        {
            const next = { ...prev, ...patch };
            applyVisualPreview(next);
            return next;
        });
    };

    const handleReset = () =>
    {
        if(activeTab === 'lighting')
        {
            updateStyle({ lightColor: '#ffffff', lightIntensity: 0, lightBrightness: 100, bgColor: '#000000' });
            onToast('ok', 'Iluminación restablecida. Pulsa Guardar para aplicar.');
        }
        else if(activeTab === 'window')
        {
            updateStyle({ paperLandscape: '0.0' });
            onToast('ok', 'Fondo de ventana restablecido. Pulsa Guardar para aplicar.');
        }
        else if(activeTab === 'walls')
        {
            updateStyle({ paperWall: '0.0', paperFloor: '0.0', hideWalls: false, thicknessWall: 0, thicknessFloor: 0, wallHeight: -1 });
            onToast('ok', 'Paredes y suelos restablecidos. Pulsa Guardar para aplicar.');
        }
        else if(activeTab === 'settings' && roomSettings)
        {
            setRoomNameDraft(roomSettings.roomName);
            setDoorModeDraft(roomSettings.lockState);
            setWalkthroughDraft(roomSettings.allowWalkthrough);
            setMaxUsersDraft(roomSettings.maxUsers);
        }
    };

    const handleCancel = () =>
    {
        const restored = savedStyleRef.current;
        setStyleCfg(restored);
        applyVisualPreview(restored);
        if(roomSettings)
        {
            setRoomNameDraft(roomSettings.roomName);
            setDoorModeDraft(roomSettings.lockState);
            setWalkthroughDraft(roomSettings.allowWalkthrough);
            setMaxUsersDraft(roomSettings.maxUsers);
        }
        setActiveTab(null);
    };

    const handleSave = async () =>
    {
        if(roomId <= 0 || saving) return;
        setSaving(true);

        try
        {
            if(activeTab === 'settings')
            {
                const cleanName = roomNameDraft.trim();
                if(cleanName.length < 3)
                {
                    onToast('err', 'El nombre de la sala debe tener al menos 3 caracteres.');
                    setSaving(false);
                    return;
                }

                const base = roomSettings || {
                    roomId,
                    roomName: cleanName,
                    roomDescription: '',
                    categoryId: 14,
                    maxUsers: maxUsersDraft,
                    tags: [],
                    tradeState: 0,
                    allowWalkthrough: walkthroughDraft,
                    lockState: doorModeDraft,
                    allowPets: true,
                    allowPetsEat: false,
                    hideWalls: styleCfg.hideWalls,
                    wallThickness: styleCfg.thicknessWall,
                    floorThickness: styleCfg.thicknessFloor,
                    chatMode: 0,
                    chatWeight: 1,
                    chatSpeed: 1,
                    chatDistance: 50,
                    chatProtection: 1,
                    allowMute: 0,
                    allowKick: 0,
                    allowBan: 0
                };

                SendMessageComposer(new SaveRoomSettingsComposer(
                    roomId,
                    cleanName,
                    base.roomDescription,
                    doorModeDraft,
                    null,
                    maxUsersDraft,
                    base.categoryId,
                    base.tags.length,
                    base.tags,
                    base.tradeState,
                    base.allowPets,
                    base.allowPetsEat,
                    walkthroughDraft,
                    base.hideWalls,
                    base.wallThickness,
                    base.floorThickness,
                    base.allowMute,
                    base.allowKick,
                    base.allowBan,
                    base.chatMode,
                    base.chatWeight,
                    base.chatSpeed,
                    base.chatDistance,
                    base.chatProtection
                ));
                onToast('ok', 'Ajustes de la sala guardados.');
                setActiveTab(null);
                setSaving(false);
                return;
            }

            // Iluminación, Fondo de ventana o Paredes y suelos -> guardar en MySQL + Arcturus RCON + broadcast SSE
            const res = await fetch(`/api/rp/room-style/${ roomId }`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(styleCfg)
            });
            const json = await res.json();
            if(!res.ok || !json?.success)
            {
                onToast('err', json?.error || 'No tienes permisos para guardar cambios en esta sala.');
            }
            else
            {
                savedStyleRef.current = styleCfg;
                applyVisualPreview(styleCfg);
                onToast('ok', 'Diseño de la sala guardado y aplicado para todos.');
                setActiveTab(null);
            }
        }
        catch (_)
        {
            onToast('err', 'Error al guardar los cambios de la sala.');
        }
        finally
        {
            setSaving(false);
        }
    };

    const handleGiveRights = () =>
    {
        const uid = Number(selectedRightUid);
        if(!uid) return;
        const user = roomUsers.find(u => u.id === uid);
        try
        {
            GetRoomSession()?.sendGiveRightsMessage(uid);
            setSelectedRightUid('');
            onToast('ok', `Permisos otorgados a ${ user?.name || 'usuario' }.`);
        }
        catch (_)
        {
            onToast('err', 'Necesitas ser dueño o Staff para dar permisos.');
        }
    };

    const handleRevokeRights = (uid: number, name: string) =>
    {
        try
        {
            SendMessageComposer(new RoomTakeRightsComposer(uid));
            onToast('warn', `Permisos retirados a ${ name }.`);
        }
        catch (_)
        {
            onToast('err', 'No se pudieron retirar los permisos.');
        }
    };

    const handlePlaceWallDecor = () =>
    {
        const group = wallInventoryItems.find(g => String(g.id) === selectedWallItemId) || wallInventoryItems[0];
        if(!group)
        {
            onToast('warn', 'No tienes objetos de pared en tu inventario.');
            return;
        }
        attemptItemPlacement(group);
        setActiveTab(null);
        onToast('ok', `Colocando "${ group.name }": haz clic en la pared de la sala.`);
    };

    const openTool = (tab: BuilderToolTab) =>
    {
        setActiveTab(prev => (prev === tab ? null : tab));
    };

    const tools: Array<{ id: Exclude<BuilderToolTab, null>; label: string; icon: string }> = [
        { id: 'settings', label: 'Ajustes de sala', icon: toolRoomSettingsIcon },
        { id: 'lighting', label: 'Iluminación', icon: toolRoomDimmerIcon },
        { id: 'window', label: 'Fondo de ventana', icon: toolWindowBgIcon },
        { id: 'walls', label: 'Paredes y suelos', icon: toolWallsFloorsIcon },
        { id: 'decor', label: 'Decoración de pared', icon: toolWallDecorIcon },
        { id: 'floorplan', label: 'Editor de plano', icon: toolFloorPlanIcon }
    ];

    const ribbonTitle: Record<Exclude<BuilderToolTab, null>, string> = {
        settings: 'Ajustes Generales',
        lighting: 'Iluminación',
        window: 'Fondo de ventana',
        walls: 'Paredes y suelos',
        decor: 'Decoración de pared',
        floorplan: 'Editor de plano'
    };

    const isExpanded = barHovered || activeTab !== null;

    return (
        <>
            { activeTab === 'floorplan' && typeof document !== 'undefined' && createPortal(
                <canvas
                    ref={ floorCanvasRef }
                    className="rp-floorplan-canvas"
                    onMouseDown={ handleFloorPointerDown }
                    onMouseMove={ handleFloorPointerMove }
                    onMouseUp={ handleFloorPointerUp }
                    onMouseLeave={ () => { hoverTileRef.current = null; handleFloorPointerUp(); } }
                    onContextMenu={ e => e.preventDefault() } />,
                document.body
            ) }

            <div
                className={ `rp-builder-hover-wrap ${ isExpanded ? 'is-open' : '' }` }
                onMouseEnter={ () => !isMobile && setBarHovered(true) }
                onMouseLeave={ () => { if(!isMobile) { setBarHovered(false); setHoveredLabel(''); } } }>

                <div className={ `rp-builder-dock-card ${ isExpanded ? 'is-open' : '' } ${ activeTab ? 'has-panel' : '' }` }>
                    <div className="rp-builder-icon-row" role="menu" aria-label="Herramientas de sala">
                        { tools.map(tool => (
                            <button
                                key={ tool.id }
                                type="button"
                                className={ `rp-builder-sq-btn ${ activeTab === tool.id ? 'is-selected' : '' }` }
                                title={ tool.label }
                                onMouseEnter={ () => setHoveredLabel(tool.label) }
                                onMouseLeave={ () => setHoveredLabel('') }
                                onClick={ () => openTool(tool.id) }>
                                <img src={ tool.icon } alt={ tool.label } className="rp-builder-sprite" />
                            </button>
                        )) }
                    </div>

                    { activeTab && (
                        <div className="rp-builder-drawer">
                            <div className="rp-builder-divider-top" />
                            <div className="rp-builder-ribbon">
                                <span>{ ribbonTitle[activeTab] }</span>
                            </div>

                            {/* 1. AJUSTES GENERALES (REALES EN ARCTURUS) */}
                            { activeTab === 'settings' && (
                                <div className="rp-builder-content">
                                    <label className="rp-b-field-label">Nombre de sala</label>
                                    <input
                                        type="text"
                                        className="rp-b-white-input"
                                        maxLength={ 60 }
                                        value={ roomNameDraft }
                                        onChange={ e => setRoomNameDraft(e.target.value) }
                                        placeholder="Nombre de la sala" />

                                    <div className="rp-b-inline-row">
                                        <span>Acceso</span>
                                        <select
                                            className="rp-b-white-select is-sm"
                                            value={ doorModeDraft }
                                            onChange={ e => setDoorModeDraft(Number(e.target.value)) }>
                                            <option value={ 0 }>Abierta</option>
                                            <option value={ 1 }>Timbre (bloqueada)</option>
                                            <option value={ 3 }>Invisible</option>
                                        </select>
                                    </div>

                                    <div className="rp-b-inline-row">
                                        <span>Aforo máx.</span>
                                        <select
                                            className="rp-b-white-select is-sm"
                                            value={ maxUsersDraft }
                                            onChange={ e => setMaxUsersDraft(Number(e.target.value)) }>
                                            { [ 10, 25, 50, 75, 100 ].map(n => <option key={ n } value={ n }>{ n } usuarios</option>) }
                                        </select>
                                    </div>

                                    <label className="rp-b-check-row">
                                        <span>Permitir atravesar usuarios</span>
                                        <input
                                            type="checkbox"
                                            checked={ walkthroughDraft }
                                            onChange={ e => setWalkthroughDraft(e.target.checked) } />
                                    </label>

                                    <div className="rp-b-hr" />

                                    <div className="rp-b-sec-title">Permisos de sala</div>
                                    <label className="rp-b-field-label">Usuarios en esta sala</label>
                                    <select
                                        className="rp-b-select is-muted"
                                        value={ selectedRightUid }
                                        onChange={ e => setSelectedRightUid(e.target.value) }>
                                        <option value="">{ roomUsers.length === 0 ? 'No hay otros usuarios en sala' : 'Selecciona un usuario...' }</option>
                                        { roomUsers.map(u => (
                                            <option key={ u.id } value={ String(u.id) }>{ u.name }</option>
                                        )) }
                                    </select>

                                    <button
                                        type="button"
                                        className="rp-b-rights-btn"
                                        disabled={ !selectedRightUid }
                                        onClick={ handleGiveRights }>
                                        Dar permisos
                                    </button>

                                    { grantedRights.length === 0 ? (
                                        <div className="rp-b-note">Ningún usuario tiene permisos todavía.</div>
                                    ) : (
                                        <>
                                            <div className="rp-b-rights-list">
                                                { grantedRights.map(u => (
                                                    <span key={ u.id } className="rp-b-right-chip">
                                                        { u.name }
                                                        <button
                                                            type="button"
                                                            title="Quitar permisos"
                                                            style={ { background: 'none', border: 0, color: 'inherit', marginLeft: 4, cursor: 'pointer', fontWeight: 700 } }
                                                            onClick={ () => handleRevokeRights(u.id, u.name) }>
                                                            ×
                                                        </button>
                                                    </span>
                                                )) }
                                            </div>
                                            <button
                                                type="button"
                                                className="rp-b-gray-btn"
                                                style={ { marginTop: 4, fontSize: 11 } }
                                                onClick={ () => {
                                                    SendMessageComposer(new RemoveAllRightsMessageComposer(roomId));
                                                    setGrantedRights([]);
                                                    onToast('warn', 'Todos los permisos de la sala fueron retirados.');
                                                } }>
                                                Quitar todos los permisos
                                            </button>
                                        </>
                                    ) }
                                </div>
                            ) }

                            {/* 2. ILUMINACIÓN REAL (FILTRO WEBGL + GUARDADO EN SALA) */}
                            { activeTab === 'lighting' && (
                                <div className="rp-builder-content">
                                    <div className="rp-b-inline-row">
                                        <span>Tinte de luz</span>
                                        <div className="rp-b-color-pair">
                                            <input
                                                type="color"
                                                className="rp-b-color-swatch"
                                                value={ styleCfg.lightColor }
                                                onChange={ e => updateStyle({ lightColor: e.target.value }) } />
                                            <input
                                                type="text"
                                                className="rp-b-hex-input"
                                                value={ styleCfg.lightColor }
                                                onChange={ e => updateStyle({ lightColor: e.target.value }) } />
                                        </div>
                                    </div>

                                    <div className="rp-b-slider-row">
                                        <span>Intensidad</span>
                                        <input
                                            type="range"
                                            min={ 0 }
                                            max={ 100 }
                                            value={ styleCfg.lightIntensity }
                                            onChange={ e => updateStyle({ lightIntensity: Number(e.target.value) }) } />
                                        <b>{ styleCfg.lightIntensity }%</b>
                                    </div>

                                    <div className="rp-b-slider-row">
                                        <span>Brillo</span>
                                        <input
                                            type="range"
                                            min={ 20 }
                                            max={ 100 }
                                            value={ styleCfg.lightBrightness }
                                            onChange={ e => updateStyle({ lightBrightness: Number(e.target.value) }) } />
                                        <b>{ styleCfg.lightBrightness }%</b>
                                    </div>

                                    <div className="rp-b-inline-row">
                                        <span>Fondo exterior</span>
                                        <div className="rp-b-color-pair">
                                            <input
                                                type="color"
                                                className="rp-b-color-swatch"
                                                value={ styleCfg.bgColor }
                                                onChange={ e => updateStyle({ bgColor: e.target.value }) } />
                                            <input
                                                type="text"
                                                className="rp-b-hex-input"
                                                value={ styleCfg.bgColor }
                                                onChange={ e => updateStyle({ bgColor: e.target.value }) } />
                                        </div>
                                    </div>

                                    <div className="rp-b-note">La iluminación se previsualiza al instante y se guarda para todos al pulsar Guardar.</div>
                                </div>
                            ) }

                            {/* 3. FONDO DE VENTANA REAL (HABBO LANDSCAPE) */}
                            { activeTab === 'window' && (
                                <div className="rp-builder-content">
                                    <label className="rp-b-field-label">Paisaje de ventanas</label>
                                    <select
                                        className="rp-b-white-select"
                                        value={ styleCfg.paperLandscape }
                                        onChange={ e => updateStyle({ paperLandscape: e.target.value }) }>
                                        { LANDSCAPE_GROUPS.map(g => (
                                            <optgroup key={ g.group } label={ g.group }>
                                                { g.options.map(opt => (
                                                    <option key={ opt.id } value={ opt.id }>{ opt.label }</option>
                                                )) }
                                            </optgroup>
                                        )) }
                                    </select>
                                    <div className="rp-b-note">Aplica el paisaje real a las ventanas colocadas en esta sala.</div>
                                </div>
                            ) }

                            {/* 4. PAREDES Y SUELOS REALES (HABBO WALLPAPER, FLOOR, GROSOR Y ALTURA) */}
                            { activeTab === 'walls' && (
                                <div className="rp-builder-content is-compact">
                                    <div className="rp-b-subtabs">
                                        <button type="button" className={ wallsSubTab === 'walls' ? 'is-active' : '' } onClick={ () => setWallsSubTab('walls') }>Paredes</button>
                                        <button type="button" className={ wallsSubTab === 'floors' ? 'is-active' : '' } onClick={ () => setWallsSubTab('floors') }>Suelos</button>
                                    </div>

                                    <div className="rp-b-subscroll">
                                        { wallsSubTab === 'walls' && (
                                            <div className="rp-b-stack">
                                                <label className="rp-b-check-row">
                                                    <span>Ocultar paredes</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={ styleCfg.hideWalls }
                                                        onChange={ e => updateStyle({ hideWalls: e.target.checked }) } />
                                                </label>

                                                <div className="rp-b-inline-row">
                                                    <span>Papel tapiz</span>
                                                    <select
                                                        className="rp-b-white-select is-sm"
                                                        value={ styleCfg.paperWall }
                                                        onChange={ e => updateStyle({ paperWall: e.target.value }) }>
                                                        { WALLPAPER_OPTIONS.map(opt => (
                                                            <option key={ opt.id } value={ opt.id }>{ opt.label }</option>
                                                        )) }
                                                    </select>
                                                </div>

                                                <div className="rp-b-inline-row">
                                                    <span>Grosor</span>
                                                    <select
                                                        className="rp-b-white-select is-sm"
                                                        value={ styleCfg.thicknessWall }
                                                        onChange={ e => updateStyle({ thicknessWall: Number(e.target.value) }) }>
                                                        { THICKNESS_OPTIONS.map(opt => (
                                                            <option key={ opt.value } value={ opt.value }>{ opt.label }</option>
                                                        )) }
                                                    </select>
                                                </div>

                                                <div className="rp-b-inline-row">
                                                    <span>Altura</span>
                                                    <select
                                                        className="rp-b-white-select is-sm"
                                                        value={ styleCfg.wallHeight }
                                                        onChange={ e => updateStyle({ wallHeight: Number(e.target.value) }) }>
                                                        <option value={ -1 }>Automática</option>
                                                        { [ 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15 ].map(h => (
                                                            <option key={ h } value={ h }>Nivel { h }</option>
                                                        )) }
                                                    </select>
                                                </div>
                                            </div>
                                        ) }

                                        { wallsSubTab === 'floors' && (
                                            <div className="rp-b-stack">
                                                <div className="rp-b-inline-row">
                                                    <span>Diseño suelo</span>
                                                    <select
                                                        className="rp-b-white-select is-sm"
                                                        value={ styleCfg.paperFloor }
                                                        onChange={ e => updateStyle({ paperFloor: e.target.value }) }>
                                                        { FLOOR_OPTIONS.map(opt => (
                                                            <option key={ opt.id } value={ opt.id }>{ opt.label }</option>
                                                        )) }
                                                    </select>
                                                </div>

                                                <div className="rp-b-inline-row">
                                                    <span>Grosor</span>
                                                    <select
                                                        className="rp-b-white-select is-sm"
                                                        value={ styleCfg.thicknessFloor }
                                                        onChange={ e => updateStyle({ thicknessFloor: Number(e.target.value) }) }>
                                                        { THICKNESS_OPTIONS.map(opt => (
                                                            <option key={ opt.value } value={ opt.value }>{ opt.label }</option>
                                                        )) }
                                                    </select>
                                                </div>
                                            </div>
                                        ) }
                                    </div>
                                </div>
                            ) }

                            {/* 5. DECORACIÓN DE PARED (OBJETOS DE PARED REALES DEL INVENTARIO) */}
                            { activeTab === 'decor' && (
                                <div className="rp-builder-content">
                                    <label className="rp-b-field-label">Objetos de pared en tu inventario ({ wallInventoryItems.length })</label>

                                    { wallInventoryItems.length > 0 ? (
                                        <>
                                            <select
                                                className="rp-b-white-select"
                                                value={ selectedWallItemId || String(wallInventoryItems[0].id) }
                                                onChange={ e => setSelectedWallItemId(e.target.value) }>
                                                { wallInventoryItems.map(item => (
                                                    <option key={ item.id } value={ String(item.id) }>
                                                        { item.name } (x{ item.getTotalCount() })
                                                    </option>
                                                )) }
                                            </select>

                                            <button
                                                type="button"
                                                className="rp-b-green-btn"
                                                style={ { width: '100%' } }
                                                onClick={ handlePlaceWallDecor }>
                                                Colocar en pared
                                            </button>
                                        </>
                                    ) : (
                                        <div className="rp-b-note">
                                            No tienes carteles, ventanas ni cuadros de pared en tu inventario todavía.
                                        </div>
                                    ) }

                                    <div className="rp-b-decor-btns">
                                        <button
                                            type="button"
                                            className="rp-furni-white-btn"
                                            style={ { flex: 1 } }
                                            onClick={ () => { setActiveTab(null); CreateLinkEvent('inventory/show'); } }>
                                            Inventario
                                        </button>
                                        <button
                                            type="button"
                                            className="rp-furni-white-btn"
                                            style={ { flex: 1 } }
                                            onClick={ () => { setActiveTab(null); CreateLinkEvent('catalog/show'); } }>
                                            Catálogo
                                        </button>
                                    </div>
                                </div>
                            ) }

                            {/* 6. EDITOR DE PLANO EN SALA (AÑADIR, QUITAR, ALTURA, PUERTA, DESHACER, GUARDAR) */}
                            { activeTab === 'floorplan' && (
                                <div className="rp-builder-content is-floorbar">
                                    <div className="rp-b-floor-tools">
                                        <button
                                            type="button"
                                            className={ `rp-b-floor-btn ${ floorTool === 'add' ? 'is-active' : '' }` }
                                            title="Añadir o elevar baldosas (clic o arrastrar)"
                                            onClick={ () => setFloorTool('add') }>
                                            <svg viewBox="0 0 28 22" width="24" height="19" aria-hidden="true">
                                                <polygon points="10,4 19,9 10,14 1,9" fill="#e5d4be" stroke="#181a1e" strokeWidth="1.6" strokeLinejoin="round" />
                                                <polygon points="1,9 10,14 10,17 1,12" fill="#bfa68a" stroke="#181a1e" strokeWidth="1.3" strokeLinejoin="round" />
                                                <polygon points="19,9 10,14 10,17 19,12" fill="#9e8569" stroke="#181a1e" strokeWidth="1.3" strokeLinejoin="round" />
                                                <circle cx="21" cy="14" r="6" fill="#16a34a" stroke="#14532d" strokeWidth="1.3" />
                                                <path d="M21 11v6M18 14h6" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            className={ `rp-b-floor-btn ${ floorTool === 'remove' ? 'is-active' : '' }` }
                                            title="Quitar baldosas (clic o arrastrar)"
                                            onClick={ () => setFloorTool('remove') }>
                                            <svg viewBox="0 0 28 22" width="24" height="19" aria-hidden="true">
                                                <polygon points="10,4 19,9 10,14 1,9" fill="#e5d4be" stroke="#181a1e" strokeWidth="1.6" strokeLinejoin="round" />
                                                <polygon points="1,9 10,14 10,17 1,12" fill="#bfa68a" stroke="#181a1e" strokeWidth="1.3" strokeLinejoin="round" />
                                                <polygon points="19,9 10,14 10,17 19,12" fill="#9e8569" stroke="#181a1e" strokeWidth="1.3" strokeLinejoin="round" />
                                                <circle cx="21" cy="14" r="6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.3" />
                                                <path d="M18.6 11.6l4.8 4.8M23.4 11.6l-4.8 4.8" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            className={ `rp-b-floor-btn ${ floorTool === 'door' ? 'is-active' : '' }` }
                                            title="Mover puerta (clic en una baldosa)"
                                            onClick={ () => setFloorTool('door') }>
                                            <FaDoorOpen />
                                        </button>
                                        <button
                                            type="button"
                                            className="rp-b-floor-btn is-gray"
                                            title="Deshacer último trazo"
                                            disabled={ undoDepth === 0 }
                                            onClick={ handleFloorUndo }>
                                            <FaUndo />
                                        </button>
                                        <button
                                            type="button"
                                            className="rp-b-floor-btn is-red"
                                            title="Cancelar cambios"
                                            onClick={ handleFloorCancel }>
                                            <FaTimes />
                                        </button>
                                        <button
                                            type="button"
                                            className="rp-b-floor-btn is-green"
                                            title="Guardar plano en la sala"
                                            onClick={ handleFloorSave }>
                                            <FaCheck />
                                        </button>
                                    </div>
                                    { floorTool === 'add' && (
                                        <div className="rp-b-inline-row" style={ { marginTop: 6 } }>
                                            <span>Altura baldosa</span>
                                            <select
                                                className="rp-b-white-select is-sm"
                                                value={ tileHeightChar }
                                                onChange={ e => setTileHeightChar(e.target.value) }>
                                                { [ '0', '1', '2', '3', '4', '5', '6', '7', '8', '9' ].map(h => (
                                                    <option key={ h } value={ h }>Nivel { h }</option>
                                                )) }
                                            </select>
                                        </div>
                                    ) }
                                </div>
                            ) }

                            { activeTab !== 'decor' && activeTab !== 'floorplan' && (
                                <div className="rp-builder-footer">
                                    <button type="button" className="rp-furni-white-btn is-foot" disabled={ saving } onClick={ handleReset }>Reiniciar</button>
                                    <div className="rp-builder-footer-right">
                                        <button type="button" className="rp-furni-white-btn is-foot" disabled={ saving } onClick={ handleCancel }>Cancelar</button>
                                        <button type="button" className="rp-b-green-btn is-foot" disabled={ saving } onClick={ handleSave }>
                                            { saving ? '...' : 'Guardar' }
                                        </button>
                                    </div>
                                </div>
                            ) }
                        </div>
                    ) }
                </div>

                <div className="rp-builder-trigger-box">
                    <button
                        type="button"
                        className={ `rp-square-btn ${ isExpanded ? 'is-active' : '' }` }
                        title="Herramientas de sala"
                        onMouseEnter={ () => setHoveredLabel('Herramientas de sala') }
                        onMouseLeave={ () => setHoveredLabel('') }
                        onClick={ () => {
                            if(activeTab) setActiveTab(null);
                            else setBarHovered(v => !v);
                        } }>
                        <img src={ toolRoomBuilderIcon } alt="Herramientas de sala" className="rp-pixel-sprite" />
                    </button>

                    { hoveredLabel && !activeTab && (
                        <div className="rp-builder-tooltip" role="tooltip">{ hoveredLabel }</div>
                    ) }
                </div>
            </div>
        </>
    );
};
