import { AvatarExpressionEnum, RoomEngineObjectEvent, RoomObjectCategory, RoomSessionEvent, RoomUnitChatComposer, RoomUnitChatShoutComposer, RoomUnitEffectEvent, UserSettingsCameraFollowComposer } from '@nitrots/nitro-renderer';
import { CSSProperties, FC, FormEvent, PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    FaBolt,
    FaChevronRight,
    FaCommentDots,
    FaDownload,
    FaHeart,
    FaLock,
    FaLockOpen,
    FaMinus,
    FaMoneyBillWave,
    FaPlus,
    FaSearch,
    FaShoppingCart,
    FaTimes,
    FaTrash
} from 'react-icons/fa';
import dockInventoryIcon from '@/assets/images/roleplay/dock-inventory.png';
import dockShopIcon from '@/assets/images/roleplay/dock-shop.png';
import helpLifebuoyImg from '@/assets/images/roleplay/help-lifebuoy.png';
import helpTripleQIcon from '@/assets/images/roleplay/help-triple-q.png';
import itemBandageIcon from '@/assets/images/roleplay/item-bandage.png';
import itemBatIcon from '@/assets/images/roleplay/item-bat.png';
import itemBikeIcon from '@/assets/images/roleplay/item-bike.png';
import itemBurgerIcon from '@/assets/images/roleplay/item-burger.png';
import itemCarIcon from '@/assets/images/roleplay/item-car.png';
import itemCoffeeIcon from '@/assets/images/roleplay/item-coffee.png';
import itemEnergyIcon from '@/assets/images/roleplay/item-energy.png';
import itemFistsIcon from '@/assets/images/roleplay/item-fists.png';
import itemGymIcon from '@/assets/images/roleplay/item-gym.png';
import itemHandcuffsIcon from '@/assets/images/roleplay/item-handcuffs.png';
import itemKevlarIcon from '@/assets/images/roleplay/item-kevlar.png';
import itemLockpickIcon from '@/assets/images/roleplay/item-lockpick.png';
import itemMedkitIcon from '@/assets/images/roleplay/item-medkit.png';
import itemMotoIcon from '@/assets/images/roleplay/item-moto.png';
import itemPistolIcon from '@/assets/images/roleplay/item-pistol.png';
import itemPoliceCarIcon from '@/assets/images/roleplay/item-police-car.png';
import itemRifleIcon from '@/assets/images/roleplay/item-rifle.png';
import itemShotgunIcon from '@/assets/images/roleplay/item-shotgun.png';
import itemTaserIcon from '@/assets/images/roleplay/item-taser.png';
import itemTurboIcon from '@/assets/images/roleplay/item-turbo.png';
import itemVestIcon from '@/assets/images/roleplay/item-vest.png';
import phone911Icon from '@/assets/images/roleplay/phone-911.png';
import phoneAchievementsIcon from '@/assets/images/roleplay/phone-achievements.png';
import phoneBackBtnIcon from '@/assets/images/roleplay/phone-back-btn.png';
import phoneCameraIcon from '@/assets/images/roleplay/phone-camera.png';
import phoneContactsIcon from '@/assets/images/roleplay/phone-contacts.png';
import phoneMessagesIcon from '@/assets/images/roleplay/phone-messages.png';
import phoneSettingsIcon from '@/assets/images/roleplay/phone-settings.png';
import questCombIcon from '@/assets/images/roleplay/quest-comb.png';
import questHangerIcon from '@/assets/images/roleplay/quest-hanger.png';
import statFarmingIcon from '@/assets/images/roleplay/stat-farming.png';
import statFishingIcon from '@/assets/images/roleplay/stat-fishing.png';
import toolWallDecorIcon from '@/assets/images/roleplay/tool-wall-decor.png';
import iconCatalog from '@/assets/images/toolbar/icons/catalog.png';
import iconHouse from '@/assets/images/toolbar/icons/house.png';
import iconInventory from '@/assets/images/toolbar/icons/inventory.png';
import iconRooms from '@/assets/images/toolbar/icons/rooms.png';
import iconAnnouncements from '@/assets/images/toolbar/icons/me-menu/announcements.png';
import iconForums from '@/assets/images/toolbar/icons/me-menu/forums.png';
import iconProfile from '@/assets/images/toolbar/icons/me-menu/profile.png';
import iconTalents from '@/assets/images/toolbar/icons/me-menu/talents.png';
import { CreateLinkEvent, CreateRoomSession, GetFurnitureDataForRoomObject, GetNitroInstance, GetRoomEngine, GetRoomSession, GetSessionDataManager, GetUserProfile, MessengerThreadChat, SendMessageComposer } from '../../api';
import { useFriends, useMessageEvent, useMessenger, useObjectSelectedEvent, useRoomEngineEvent, useRoomSessionManagerEvent, useSessionInfo } from '../../hooks';
import { RoleplayRoomBuilderPanel } from './RoleplayRoomBuilderPanel';
import { PixelMicIcon } from '../room/widgets/voice/PixelMicIcon';
import {
    isRoleplayMode,
    RpFullState,
    RpGang,
    RpItem,
    rpGetFarming,
    rpGetFishing,
    rpGetGangs,
    rpGetNews,
    rpGetProfile,
    rpGetRankings,
    rpDisableTwoFactor,
    rpEnableTwoFactor,
    rpGetSecurity,
    rpGetState,
    rpPost,
    rpRequestSecurityEmail,
    RpSecurityStatus,
    rpSetPhoneHolding,
    rpSetupTwoFactor
} from './RoleplayService';
import './RoleplayHudView.scss';

type SideModalTab = null | 'shop' | 'inventory' | 'help' | 'commands' | 'profile';
type HelpTopicId = 'around' | 'rooms' | 'character' | 'phone' | 'chat';
type PhoneApp = 'lock' | 'home' | 'contacts' | 'messages' | 'camera' | 'photos' | 'achievements' | 'farming' | 'fishing' | 'news' | 'map' | 'jobs' | 'bank' | 'gangs' | 'actions' | 'rankings' | 'settings';

interface SavedPhoto
{
    id: string;
    dataUrl: string;
    roomName: string;
    takenAt: string;
}

interface RpClientPrefs
{
    furniPopup: boolean;
    furniGlow: boolean;
    followChar: boolean;
    roomZoom: number;
}

interface TargetHudInfo
{
    webId: number;
    name: string;
    figure: string;
    motto: string;
}

const RP_PHOTOS_KEY = 'habbten_rp_phone_photos_v1';
const RP_PREFS_KEY = 'habbten_rp_client_prefs_v1';
const RP_MAX_PHOTOS = 25;

const DEFAULT_RP_PREFS: RpClientPrefs = {
    furniPopup: true,
    furniGlow: true,
    followChar: true,
    roomZoom: 100
};

function loadRpPrefs(): RpClientPrefs
{
    try
    {
        const raw = localStorage.getItem(RP_PREFS_KEY);
        if(!raw) return DEFAULT_RP_PREFS;
        const p = JSON.parse(raw);
        return {
            furniPopup: typeof p.furniPopup === 'boolean' ? p.furniPopup : true,
            furniGlow: typeof p.furniGlow === 'boolean' ? p.furniGlow : true,
            followChar: typeof p.followChar === 'boolean' ? p.followChar : true,
            roomZoom: Math.max(50, Math.min(200, Number(p.roomZoom) || 100))
        };
    }
    catch (_)
    {
        return DEFAULT_RP_PREFS;
    }
}

function saveRpPrefs(prefs: RpClientPrefs): void
{
    try
    {
        localStorage.setItem(RP_PREFS_KEY, JSON.stringify(prefs));
    }
    catch (_) {}
}

function shouldShowContactAvatar(id?: number, name?: string, figure?: string): boolean
{
    if(!id || id <= 0) return false;
    if(!figure || !figure.trim()) return false;
    const n = (name || '').trim().toLowerCase();
    if(n.includes('staff chat') || n === 'staff' || n.includes('sistema')) return false;
    return true;
}

const RP_COMMANDS_CATALOG: Array<{ cmd: string; group: string; desc: string }> = [
    { cmd: ':me <acción>', group: 'Rol', desc: 'Describe una acción de tu personaje en sala.' },
    { cmd: ':do <entorno>', group: 'Rol', desc: 'Describe un detalle del entorno o escena.' },
    { cmd: ':comandos', group: 'General', desc: 'Abre esta tabla filtrable de comandos RP.' },
    { cmd: ':ayuda', group: 'General', desc: 'Muestra ayuda rápida de comandos RP.' },
    { cmd: ':trabajar', group: 'Empleo', desc: 'Realiza un turno de tu empleo actual.' },
    { cmd: ':turno', group: 'Empleo', desc: 'Activa o desactiva tu turno de servicio.' },
    { cmd: ':plantar', group: 'Agricultura', desc: 'Planta semillas en una parcela libre.' },
    { cmd: ':cosechar', group: 'Agricultura', desc: 'Cosecha todas las parcelas listas.' },
    { cmd: ':pescar', group: 'Pesca', desc: 'Lanza la caña para pescar (bonus en el Muelle).' },
    { cmd: ':pagar <usuario> <monto>', group: 'Economía', desc: 'Entrega dinero en efectivo a otro jugador.' },
    { cmd: ':golpear <usuario>', group: 'Combate', desc: 'Ataque cuerpo a cuerpo en zonas PVP.' },
    { cmd: ':disparar <usuario>', group: 'Combate', desc: 'Dispara tu arma equipada al objetivo.' },
    { cmd: ':robar <usuario>', group: 'Combate', desc: 'Intenta robar efectivo en zonas PVP.' },
    { cmd: ':esposar <usuario>', group: 'Policía y Médicos', desc: 'Esposa a un sospechoso (Policía HPD).' },
    { cmd: ':arrestar <usuario>', group: 'Policía y Médicos', desc: 'Envía a prisión a un jugador esposado.' },
    { cmd: ':curar <usuario>', group: 'Policía y Médicos', desc: 'Sana heridas de un ciudadano (Médicos).' },
    { cmd: ':revivir <usuario>', group: 'Policía y Médicos', desc: 'Reanima a un ciudadano abatido.' },
    { cmd: ':911 <mensaje>', group: 'Policía y Médicos', desc: 'Envía una alerta de emergencia.' },
    { cmd: 'o/', group: 'Sala', desc: 'Saluda con la mano.' },
    { cmd: ':sit / :stand', group: 'Sala', desc: 'Sentarse o levantarse en la sala.' },
    { cmd: ':idle', group: 'Sala', desc: 'Pone tu personaje en estado ausente (zZz).' }
];

function loadSavedPhotos(): SavedPhoto[]
{
    try
    {
        const raw = localStorage.getItem(RP_PHOTOS_KEY);
        if(!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.slice(0, RP_MAX_PHOTOS) : [];
    }
    catch (_)
    {
        return [];
    }
}

function persistSavedPhotos(photos: SavedPhoto[]): void
{
    try
    {
        localStorage.setItem(RP_PHOTOS_KEY, JSON.stringify(photos.slice(0, RP_MAX_PHOTOS)));
    }
    catch (_) {}
}

interface ToastMsg
{
    id: number;
    type: 'ok' | 'err' | 'warn';
    text: string;
}

interface RoleplayHudViewProps
{
    isMobile?: boolean;
    isInRoom?: boolean;
}

const RP_CHAT_COMMANDS = new Set([
    'me', 'do', 'golpear', 'disparar', 'atacar', 'esposar', 'arrestar',
    'curar', 'revivir', 'pagar', '911', 'trabajar', 'turno', 'robar',
    'pescar', 'plantar', 'cosechar', 'entrenar', 'ayuda', 'rp'
]);

const SHOP_CATEGORIES: Array<{ id: string; label: string; icon: string; banner: string }> = [
    { id: 'all', label: 'Todo', icon: dockShopIcon, banner: '/img/rp_city_banner_hd.jpg' },
    { id: 'food', label: 'Comida y Café', icon: itemBurgerIcon, banner: '/img/rp_city_night_hd.jpg' },
    { id: 'medical', label: 'Farmacia', icon: itemMedkitIcon, banner: '/img/rp_city_banner_hd.jpg' },
    { id: 'weapon', label: 'Armería', icon: itemPistolIcon, banner: '/img/rp_city_night_hd.jpg' },
    { id: 'armor', label: 'Chalecos', icon: itemKevlarIcon, banner: '/img/rp_city_banner_hd.jpg' },
    { id: 'tool', label: 'Herramientas', icon: itemHandcuffsIcon, banner: '/img/rp_city_banner_hd.jpg' },
    { id: 'vehicle', label: 'Vehículos', icon: itemCarIcon, banner: '/img/rp_city_night_hd.jpg' },
    { id: 'gym', label: 'Gimnasio', icon: itemGymIcon, banner: '/img/rp_city_night_hd.jpg' }
];

const INV_CATEGORIES: Array<{ id: string; label: string; icon: string }> = [
    { id: 'all', label: 'Todo', icon: dockInventoryIcon },
    { id: 'weapon', label: 'Armas', icon: itemPistolIcon },
    { id: 'armor', label: 'Chalecos', icon: itemKevlarIcon },
    { id: 'food', label: 'Comida', icon: itemBurgerIcon },
    { id: 'medical', label: 'Salud', icon: itemMedkitIcon },
    { id: 'tool', label: 'Útiles', icon: itemHandcuffsIcon },
    { id: 'vehicle', label: 'Vehículos', icon: itemCarIcon }
];

function getItemSpriteIcon(slugOrCategory: string, category?: string): string
{
    const s = (slugOrCategory || '').toLowerCase();
    switch(s)
    {
        case 'coffee': return itemCoffeeIcon;
        case 'burger': return itemBurgerIcon;
        case 'pizza': return toolWallDecorIcon;
        case 'energy_drink': return itemEnergyIcon;
        case 'bandage': return itemBandageIcon;
        case 'medkit': return itemMedkitIcon;
        case 'vest_light': return itemVestIcon;
        case 'vest_kevlar': return itemKevlarIcon;
        case 'fists': return itemFistsIcon;
        case 'bat': return itemBatIcon;
        case 'taser': return itemTaserIcon;
        case 'pistol_9mm': return itemPistolIcon;
        case 'shotgun': return itemShotgunIcon;
        case 'assault_rifle': return itemRifleIcon;
        case 'handcuffs': return itemHandcuffsIcon;
        case 'lockpick': return itemLockpickIcon;
        case 'bike_urban': return itemBikeIcon;
        case 'moto_urban':
        case 'scooter_pro':
        case 'hover_urban':
        case 'moto_sport': return itemMotoIcon;
        case 'car_classic':
        case 'car_sedan':
        case 'car_truck': return itemCarIcon;
        case 'car_ambulance':
        case 'car_police': return itemPoliceCarIcon;
        case 'car_turbo':
        case 'car_f1': return itemTurboIcon;
        case '__gym_strength':
        case '__gym_stamina':
            return itemGymIcon;
    }

    switch(category || s)
    {
        case 'food': return itemBurgerIcon;
        case 'medical': return itemMedkitIcon;
        case 'weapon': return itemPistolIcon;
        case 'armor': return itemVestIcon;
        case 'tool': return itemHandcuffsIcon;
        case 'vehicle': return itemCarIcon;
        case 'gym': return itemGymIcon;
        default: return iconCatalog;
    }
}

function formatLocalTime24(d: Date): string
{
    try
    {
        return d.toLocaleTimeString('es-CO', {
            timeZone: 'America/Bogota',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    }
    catch (_)
    {
        return `${ String(d.getHours()).padStart(2, '0') }:${ String(d.getMinutes()).padStart(2, '0') }`;
    }
}

function formatLocalDateLabel(d: Date): string
{
    try
    {
        return new Intl.DateTimeFormat('es-ES', {
            timeZone: 'America/Bogota',
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        }).format(d);
    }
    catch (_)
    {
        return 'Habbten RP';
    }
}

export const RoleplayHudView: FC<RoleplayHudViewProps> = ({ isMobile = false }) =>
{
    const rpActive = isRoleplayMode();
    const { chatStyleId = 0 } = useSessionInfo();
    const { onlineFriends = [], offlineFriends = [], requests = [], requestResponse = null, followFriend = null } = useFriends();
    const { visibleThreads = [], activeThread = null, getMessageThread = null, setActiveThreadId = null, sendMessage = null } = useMessenger();

    const [ state, setState ] = useState<RpFullState | null>(null);
    const [ liveRoomId, setLiveRoomId ] = useState<number>(() => Number(GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || 0));
    const [ sideModal, setSideModal ] = useState<SideModalTab>(null);
    const [ rpVoiceUi, setRpVoiceUi ] = useState<{
        inRoom: boolean;
        configured: boolean;
        roomEnabled: boolean;
        canManage: boolean;
        connected: boolean;
        speaking: boolean;
        peerCount: number;
        expanded: boolean;
    }>({
        inRoom: false,
        configured: false,
        roomEnabled: false,
        canManage: false,
        connected: false,
        speaking: false,
        peerCount: 0,
        expanded: false
    });

    useEffect(() =>
    {
        const onVoiceState = (e: Event) =>
        {
            const detail = (e as CustomEvent)?.detail;
            if(detail && typeof detail === 'object') setRpVoiceUi(prev => ({ ...prev, ...detail }));
        };
        window.addEventListener('habbten-voice-ui-state', onVoiceState);
        return () => window.removeEventListener('habbten-voice-ui-state', onVoiceState);
    }, []);

    useRoomSessionManagerEvent<RoomSessionEvent>(RoomSessionEvent.CREATED, event =>
    {
        const nextId = Number(event?.session?.roomId || GetRoomSession()?.roomId || 0);
        if(nextId > 0) setLiveRoomId(nextId);
    });

    useRoomSessionManagerEvent<RoomSessionEvent>(RoomSessionEvent.ENDED, () =>
    {
        setLiveRoomId(0);
    });
    const [ helpTopic, setHelpTopic ] = useState<HelpTopicId>('around');

    const [ phoneOpen, setPhoneOpen ] = useState<boolean>(false);
    const [ phoneUnlocked, setPhoneUnlocked ] = useState<boolean>(false);
    const [ phoneUnlocking, setPhoneUnlocking ] = useState<boolean>(false);
    const [ phoneApp, setPhoneApp ] = useState<PhoneApp>('lock');
    const [ phoneSplash, setPhoneSplash ] = useState<{ label: string; icon: string } | null>(null);
    const phoneSplashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [ nowClock, setNowClock ] = useState<Date>(() => new Date());
    const [ busy, setBusy ] = useState<boolean>(false);
    const [ toasts, setToasts ] = useState<ToastMsg[]>([]);
    const [ activeFx, setActiveFx ] = useState<{ id: number; kind: string; title: string; detail: string } | null>(null);
    const activeFxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const playRpFxSound = useCallback((kind: string) =>
    {
        try
        {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if(!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;

            if(kind === 'gunshot')
            {
                const bufSize = Math.floor(ctx.sampleRate * 0.16);
                const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
                const data = buf.getChannelData(0);
                for(let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
                const src = ctx.createBufferSource();
                src.buffer = buf;
                const filt = ctx.createBiquadFilter();
                filt.type = 'lowpass';
                filt.frequency.setValueAtTime(1600, now);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.32, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                src.connect(filt).connect(gain).connect(ctx.destination);
                src.start(now);
            }
            else if(kind === 'taser')
            {
                const osc = ctx.createOscillator();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(190, now);
                osc.frequency.linearRampToValueAtTime(420, now + 0.15);
                osc.frequency.linearRampToValueAtTime(160, now + 0.35);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
                osc.connect(gain).connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.38);
            }
            else if(kind === 'melee' || kind === 'ko' || kind === 'bleed')
            {
                const osc = ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(kind === 'ko' ? 110 : 145, now);
                osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.28, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                osc.connect(gain).connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.24);
            }
            else if(kind === 'robbed' || kind === 'cuffed' || kind === 'arrested')
            {
                const osc = ctx.createOscillator();
                osc.type = 'square';
                osc.frequency.setValueAtTime(660, now);
                osc.frequency.setValueAtTime(520, now + 0.14);
                osc.frequency.setValueAtTime(660, now + 0.28);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
                osc.connect(gain).connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.44);
            }
            else if(kind === 'healed')
            {
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523, now);
                osc.frequency.setValueAtTime(659, now + 0.1);
                osc.frequency.setValueAtTime(784, now + 0.2);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0.14, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
                osc.connect(gain).connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.38);
            }
            setTimeout(() => { try { ctx.close(); } catch (_) {} }, 700);
        }
        catch (_) {}
    }, []);

    // Agricultura, Pesca y Carrito de Tienda Física en sala
    const [ farmingData, setFarmingData ] = useState<any>(null);
    const [ selectedCropSlug, setSelectedCropSlug ] = useState<string>('wheat');
    const [ fishingData, setFishingData ] = useState<any>(null);
    const [ shopCart, setShopCart ] = useState<Array<{ slug: string; name: string; price: number; qty: number }>>([]);

    // Logros / Misiones dentro del celular
    const [ achTab, setAchTab ] = useState<'quests' | 'achievements'>('quests');

    // Cámara (lente detrás del celular) y Fotos
    const [ cameraZoom, setCameraZoom ] = useState<number>(1);
    const [ cameraFlash, setCameraFlash ] = useState<boolean>(false);
    const [ savedPhotos, setSavedPhotos ] = useState<SavedPhoto[]>(() => loadSavedPhotos());
    const [ selectedPhoto, setSelectedPhoto ] = useState<SavedPhoto | null>(null);
    const camViewfinderRef = useRef<HTMLDivElement | null>(null);
    const camCanvasRef = useRef<HTMLCanvasElement | null>(null);

    // Arrastre del celular desde la barra superior (al lado del botón de cerrar)
    const phoneDeviceRef = useRef<HTMLElement | null>(null);
    const [ phonePos, setPhonePos ] = useState<{ x: number; y: number } | null>(null);
    const [ isDraggingPhone, setIsDraggingPhone ] = useState<boolean>(false);
    const phoneDragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

    // Preferencias del cliente RP + Zoom de sala
    const [ rpPrefs, setRpPrefs ] = useState<RpClientPrefs>(() => loadRpPrefs());

    // Seguridad del personaje RP (correo de recuperación + 2FA) dentro del Celular RP
    const [ security, setSecurity ] = useState<RpSecurityStatus | null>(null);
    const [ securityLoading, setSecurityLoading ] = useState<boolean>(false);
    const [ securityBusy, setSecurityBusy ] = useState<boolean>(false);
    const [ securityEmail, setSecurityEmail ] = useState<string>('');
    const [ securityPassword, setSecurityPassword ] = useState<string>('');
    const [ securityCode, setSecurityCode ] = useState<string>('');
    const [ securitySetup, setSecuritySetup ] = useState<{ secret: string; qrDataUrl: string } | null>(null);
    const [ securityMsg, setSecurityMsg ] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    // HUD de objetivo en sala (estilo PixelRP) + filtro :comandos + perfil de otro jugador
    const [ targetHud, setTargetHud ] = useState<TargetHudInfo | null>(null);
    const [ targetLocked, setTargetLocked ] = useState<boolean>(false);
    const [ cmdFilter, setCmdFilter ] = useState<string>('');
    const [ viewedProfile, setViewedProfile ] = useState<{ isOwn: boolean; user: { id: number; username: string; look: string }; character: any } | null>(null);

    // Swipe-to-unlock real (arrastre físico mouse/touch desde cualquier punto del carril)
    const unlockTrackRef = useRef<HTMLDivElement | null>(null);
    const dragStartXRef = useRef<number>(0);
    const swipeXRef = useRef<number>(0);
    const maxDragRef = useRef<number>(0);

    // Escala del celular en móvil horizontal: se mantiene vertical y entra completo en el alto de la pantalla
    const [ phoneFit, setPhoneFit ] = useState<number>(1);
    const phoneFitRef = useRef<number>(1);

    useEffect(() =>
    {
        if(!isMobile)
        {
            phoneFitRef.current = 1;
            setPhoneFit(1);
            return;
        }

        const update = () =>
        {
            const w = window.innerWidth;
            const h = window.innerHeight;
            const fit = (w > h) ? Math.max(0.5, Math.min(1, (h - 10) / 520)) : 1;

            phoneFitRef.current = fit;
            setPhoneFit(fit);
        };

        update();
        window.addEventListener('resize', update);
        window.addEventListener('orientationchange', update);

        return () =>
        {
            window.removeEventListener('resize', update);
            window.removeEventListener('orientationchange', update);
        };
    }, [ isMobile ]);
    const [ swipeX, setSwipeX ] = useState<number>(0);
    const [ isSwiping, setIsSwiping ] = useState<boolean>(false);
    const chatInputRef = useRef<HTMLInputElement | null>(null);
    const typingSentRef = useRef<boolean>(false);

    // Contactos y Mensajes dentro del celular
    const [ contactSearch, setContactSearch ] = useState<string>('');
    const [ phoneChatInput, setPhoneChatInput ] = useState<string>('');
    const [ activeChatUserId, setActiveChatUserId ] = useState<number | null>(null);

    // Catálogo / Tienda 3 columnas
    const [ shopCategory, setShopCategory ] = useState<string>('all');
    const [ shopSearch, setShopSearch ] = useState<string>('');
    const [ selectedShopSlug, setSelectedShopSlug ] = useState<string>('');
    const [ shopQty, setShopQty ] = useState<number>(1);

    // Inventario 3 columnas
    const [ invCategory, setInvCategory ] = useState<string>('all');
    const [ invSearch, setInvSearch ] = useState<string>('');
    const [ selectedInvSlug, setSelectedInvSlug ] = useState<string>('');

    // Apps internas del celular
    const [ bankAmount, setBankAmount ] = useState<string>('250');
    const [ bankTarget, setBankTarget ] = useState<string>('');
    const [ targetPlayer, setTargetPlayer ] = useState<string>('');
    const [ arrestReason, setArrestReason ] = useState<string>('Delitos en Habbten RP');
    const [ call911Msg, setCall911Msg ] = useState<string>('');
    const [ chatText, setChatText ] = useState<string>('');
    const [ mobileChatOpen, setMobileChatOpen ] = useState<boolean>(false);

    const [ gangsList, setGangsList ] = useState<RpGang[]>([]);
    const [ gangForm, setGangForm ] = useState({ name: '', tag: '', color: '#dc2626', motto: '' });
    const [ rankings, setRankings ] = useState<any>(null);
    const [ newsData, setNewsData ] = useState<{ articles: any[]; events: any[] }>({ articles: [], events: [] });
    const [ selectedArticle, setSelectedArticle ] = useState<any>(null);

    const lastServerLocRef = useRef<string>('');
    const initialRoomEnteredRef = useRef<boolean>(false);

    const pushToast = useCallback((type: 'ok' | 'err' | 'warn', text: string) =>
    {
        const id = Date.now() + Math.floor(Math.random() * 999);
        setToasts(prev => [ ...prev.slice(-3), { id, type, text } ]);
        setTimeout(() =>
        {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4200);
    }, []);

    const refreshState = useCallback(async () =>
    {
        if(!rpActive) return;
        try
        {
            const json = await rpGetState();
            if(json && json.success)
            {
                const nextLocSlug = String(json.character?.current_location || '');
                const homeRoomId = Number(json.character?.home_room_id || 0);
                const targetLoc = (json.locations || []).find(l => l.slug === nextLocSlug) || (json.locations || [])[0];
                const nextRoomId = (nextLocSlug === 'home' && homeRoomId > 0)
                    ? homeRoomId
                    : Number(targetLoc?.room_id || homeRoomId || 0);
                // Al iniciar sesión en RP, la sala personal (home_room_id) actúa siempre como recibidor
                const initialRoomId = homeRoomId > 0 ? homeRoomId : nextRoomId;

                if(!initialRoomEnteredRef.current && initialRoomId > 0)
                {
                    initialRoomEnteredRef.current = true;
                    let attempts = 0;
                    const tryEnterInitialRoom = () =>
                    {
                        attempts++;
                        let ready = false;
                        try { ready = (GetSessionDataManager()?.userId || 0) > 0; }
                        catch (_) { ready = false; }

                        if(ready)
                        {
                            if(!GetRoomSession()?.roomId)
                            {
                                CreateRoomSession(initialRoomId);
                            }
                            return;
                        }
                        if(attempts < 40) setTimeout(tryEnterInitialRoom, 350);
                    };
                    setTimeout(tryEnterInitialRoom, 600);
                }
                else if(nextLocSlug && lastServerLocRef.current && nextLocSlug !== lastServerLocRef.current)
                {
                    if(nextRoomId > 0 && GetRoomSession()?.roomId !== nextRoomId)
                    {
                        CreateRoomSession(nextRoomId);
                    }
                }
                if(nextLocSlug) lastServerLocRef.current = nextLocSlug;
                setState(json);
            }
        }
        catch (_) {}
    }, [ rpActive ]);

    const reloadSecurity = useCallback(async () =>
    {
        try
        {
            const r = await rpGetSecurity();
            if(r?.success)
            {
                setSecurity(r);
                setSecurityEmail(r.email || r.pendingEmail || '');
            }
        }
        catch (_) {}
    }, []);

    const handleSecurityEmail = useCallback(async () =>
    {
        if(securityBusy) return;
        setSecurityMsg(null);
        if(!securityEmail.trim() || !securityPassword)
        {
            setSecurityMsg({ type: 'err', text: 'Escribe tu correo y confirma con tu contraseña actual.' });
            return;
        }
        setSecurityBusy(true);
        try
        {
            const r = await rpRequestSecurityEmail(securityEmail.trim(), securityPassword);
            if(r?.success)
            {
                setSecurityMsg({ type: 'ok', text: r.message || 'Revisa tu correo para confirmar el enlace.' });
                setSecurity(prev => prev ? { ...prev, pendingEmail: r.pendingEmail || securityEmail.trim() } : prev);
                setSecurityPassword('');
            }
            else
            {
                setSecurityMsg({ type: 'err', text: r?.error || 'No se pudo enviar la verificación.' });
            }
        }
        catch (_)
        {
            setSecurityMsg({ type: 'err', text: 'Error de conexión con el servidor RP.' });
        }
        finally
        {
            setSecurityBusy(false);
        }
    }, [ securityBusy, securityEmail, securityPassword ]);

    const handleSecuritySetup2FA = useCallback(async () =>
    {
        if(securityBusy) return;
        setSecurityMsg(null);
        if(!securityPassword)
        {
            setSecurityMsg({ type: 'err', text: 'Confirma con tu contraseña actual para configurar el 2FA.' });
            return;
        }
        setSecurityBusy(true);
        try
        {
            const r = await rpSetupTwoFactor(securityPassword);
            if(r?.success && !r.enabled)
            {
                setSecuritySetup({ secret: r.secret, qrDataUrl: r.qrDataUrl });
                setSecurityMsg({ type: 'ok', text: 'Escanea el código QR con Google Authenticator o Authy.' });
            }
            else if(r?.success && r.enabled)
            {
                await reloadSecurity();
                setSecurityMsg({ type: 'ok', text: 'El 2FA ya está activo en este personaje.' });
            }
            else
            {
                setSecurityMsg({ type: 'err', text: r?.error || 'No se pudo iniciar la configuración de 2FA.' });
            }
        }
        catch (_)
        {
            setSecurityMsg({ type: 'err', text: 'Error de conexión con el servidor RP.' });
        }
        finally
        {
            setSecurityBusy(false);
        }
    }, [ securityBusy, securityPassword, reloadSecurity ]);

    const handleSecurityEnable2FA = useCallback(async () =>
    {
        if(securityBusy) return;
        setSecurityMsg(null);
        if(!/^\d{6}$/.test(securityCode.trim()))
        {
            setSecurityMsg({ type: 'err', text: 'Introduce el código de 6 dígitos que muestra tu app autenticadora.' });
            return;
        }
        setSecurityBusy(true);
        try
        {
            const r = await rpEnableTwoFactor(securityPassword, securityCode.trim());
            if(r?.success)
            {
                setSecuritySetup(null);
                setSecurityCode('');
                setSecurityPassword('');
                await reloadSecurity();
                setSecurityMsg({ type: 'ok', text: r.message || '2FA activado.' });
            }
            else
            {
                setSecurityMsg({ type: 'err', text: r?.error || 'Código 2FA incorrecto.' });
            }
        }
        catch (_)
        {
            setSecurityMsg({ type: 'err', text: 'Error de conexión con el servidor RP.' });
        }
        finally
        {
            setSecurityBusy(false);
        }
    }, [ securityBusy, securityCode, securityPassword, reloadSecurity ]);

    const handleSecurityDisable2FA = useCallback(async () =>
    {
        if(securityBusy) return;
        setSecurityMsg(null);
        if(!securityPassword && !securityCode.trim())
        {
            setSecurityMsg({ type: 'err', text: 'Introduce tu contraseña actual o un código 2FA válido.' });
            return;
        }
        setSecurityBusy(true);
        try
        {
            const r = await rpDisableTwoFactor(securityPassword, securityCode.trim());
            if(r?.success)
            {
                setSecurityCode('');
                setSecurityPassword('');
                await reloadSecurity();
                setSecurityMsg({ type: 'ok', text: r.message || '2FA desactivado.' });
            }
            else
            {
                setSecurityMsg({ type: 'err', text: r?.error || 'No se pudo desactivar el 2FA.' });
            }
        }
        catch (_)
        {
            setSecurityMsg({ type: 'err', text: 'Error de conexión con el servidor RP.' });
        }
        finally
        {
            setSecurityBusy(false);
        }
    }, [ securityBusy, securityCode, securityPassword, reloadSecurity ]);

    useEffect(() =>
    {
        if(!rpActive) return;
        refreshState();
        const interval = setInterval(refreshState, 12000);
        const onFeedback = (ev: Event) =>
        {
            const detail = (ev as CustomEvent)?.detail;
            if(!detail) return;
            if(detail.state) setState(prev => prev ? { ...prev, ...detail.state } : detail.state);
            if(detail.message) pushToast(detail.ok ? 'ok' : 'err', detail.message);
        };
        const onOpenProfile = (ev: Event) =>
        {
            const detail = (ev as CustomEvent)?.detail;
            const uid = Number(detail?.userId || 0);
            const ownId = GetSessionDataManager()?.userId;
            if(!uid || uid === ownId)
            {
                setViewedProfile(null);
                setSideModal('profile');
                return;
            }
            setViewedProfile({
                isOwn: false,
                user: { id: uid, username: detail?.username || 'Ciudadano', look: detail?.figure || '' },
                character: {
                    rp_level: 1,
                    rp_xp: 0,
                    xpForNextLevel: 100,
                    hp: 100,
                    max_hp: 100,
                    energy: 100,
                    max_energy: 100,
                    stat_health: 0,
                    stat_energy: 0,
                    stat_farming: 0,
                    stat_fishing: 0,
                    availableSkillPoints: 0
                }
            });
            setSideModal('profile');
            rpGetProfile(uid).then(res =>
            {
                if(res?.success && res.user && res.character)
                {
                    setViewedProfile({ isOwn: false, user: res.user, character: res.character });
                }
            }).catch(() => {});
        };
        const onAddToCart = (ev: Event) =>
        {
            const d = (ev as CustomEvent)?.detail;
            if(!d || !d.slug) return;
            setShopCart(prev =>
            {
                const idx = prev.findIndex(x => x.slug === d.slug);
                if(idx >= 0)
                {
                    const copy = [ ...prev ];
                    copy[idx] = { ...copy[idx], qty: Math.min(20, copy[idx].qty + 1) };
                    return copy;
                }
                return [ ...prev, { slug: d.slug, name: d.name || d.slug, price: Number(d.price || 0), qty: 1 } ];
            });
            pushToast('ok', `${ d.name || 'Artículo' } añadido al carrito ($${ d.price || 0 }).`);
        };
        window.addEventListener('habbten-rp-action-feedback', onFeedback);
        window.addEventListener('habbten-rp-open-profile', onOpenProfile);
        window.addEventListener('habbten-rp-add-to-cart', onAddToCart);

        let sse: EventSource | null = null;
        try
        {
            sse = new EventSource('/api/rp/stream', { withCredentials: true });
            sse.addEventListener('rp:fx', (ev: MessageEvent) =>
            {
                try
                {
                    const fx = JSON.parse(ev.data || '{}');
                    const kind = String(fx.kind || 'melee');
                    const duration = Math.max(1200, Math.min(6500, Number(fx.durationMs || 2600)));
                    setActiveFx({
                        id: Date.now(),
                        kind,
                        title: String(fx.title || 'EVENTO RP'),
                        detail: String(fx.detail || '')
                    });
                    playRpFxSound(kind);
                    if(activeFxTimerRef.current) clearTimeout(activeFxTimerRef.current);
                    activeFxTimerRef.current = setTimeout(() => setActiveFx(null), duration);
                }
                catch (_) {}
            });
            sse.addEventListener('rp:toast', (ev: MessageEvent) =>
            {
                try
                {
                    const d = JSON.parse(ev.data || '{}');
                    const t = d.type === 'danger' ? 'err' : d.type === 'warning' ? 'warn' : 'ok';
                    if(d.text) pushToast(t, String(d.text));
                }
                catch (_) {}
            });
            sse.addEventListener('rp:force_room', (ev: MessageEvent) =>
            {
                try
                {
                    const d = JSON.parse(ev.data || '{}');
                    const targetRid = Number(d.roomId || 0);
                    if(targetRid > 0) TryVisitRoom(targetRid);
                    refreshState();
                }
                catch (_) {}
            });
            sse.addEventListener('rp:state_sync', () =>
            {
                refreshState();
            });
            sse.addEventListener('rp:dispatch', (ev: MessageEvent) =>
            {
                try
                {
                    const d = JSON.parse(ev.data || '{}');
                    if(d.title || d.message)
                    {
                        pushToast('warn', `911 · ${ d.title || 'Alerta' }: ${ d.message || '' }`);
                    }
                }
                catch (_) {}
            });
            sse.addEventListener('rp:room_style', (ev: MessageEvent) =>
            {
                try
                {
                    const st = JSON.parse(ev.data || '{}');
                    window.dispatchEvent(new CustomEvent('habbten-rp-remote-room-style', { detail: st }));
                }
                catch (_) {}
            });
        }
        catch (_) {}

        return () =>
        {
            clearInterval(interval);
            if(sse) try { sse.close(); } catch (_) {}
            if(activeFxTimerRef.current) clearTimeout(activeFxTimerRef.current);
            window.removeEventListener('habbten-rp-action-feedback', onFeedback);
            window.removeEventListener('habbten-rp-open-profile', onOpenProfile);
            window.removeEventListener('habbten-rp-add-to-cart', onAddToCart);
        };
    }, [ rpActive, refreshState, pushToast ]);

    // Anti-evasión: si está en Prisión o en el Hospital, forzar retorno inmediato si entra a otra sala
    useEffect(() =>
    {
        if(!rpActive || !state?.character || !liveRoomId) return;
        const ch = state.character;
        if(ch.jailSecondsLeft > 0)
        {
            const prison = (state.locations || []).find(l => l.slug === 'police_hq');
            if(prison && prison.room_id > 0 && liveRoomId !== prison.room_id)
            {
                TryVisitRoom(prison.room_id);
                pushToast('warn', 'Sigues cumpliendo condena en la Prisión Estatal.');
            }
            return;
        }
        if(ch.hospitalSecondsLeft > 0)
        {
            const hosp = (state.locations || []).find(l => l.slug === 'hospital');
            if(hosp && hosp.room_id > 0 && liveRoomId !== hosp.room_id)
            {
                TryVisitRoom(hosp.room_id);
                pushToast('warn', 'Debes permanecer en el Hospital Central hasta recibir el alta.');
            }
        }
    }, [ rpActive, liveRoomId, state?.character?.jailSecondsLeft, state?.character?.hospitalSecondsLeft, state?.locations, pushToast ]);

    const prevRoomIdRef = useRef<number>(0);
    const lastGpsTravelTsRef = useRef<number>(0);

    // Sincronizar transición de sala: gastar energía al moverse a pie entre salas (0 si vas en vehículo) y reaplicar efecto de vehículo
    useEffect(() =>
    {
        if(!rpActive || !liveRoomId) return;
        const prevRid = prevRoomIdRef.current;
        prevRoomIdRef.current = liveRoomId;

        const isRoomChange = prevRid > 0 && prevRid !== liveRoomId;
        const recentGpsTravel = (Date.now() - lastGpsTravelTsRef.current) < 4500;
        const hasVehicle = Boolean(state?.character?.active_vehicle);

        if(!isRoomChange && !hasVehicle) return;

        const timer = window.setTimeout(() =>
        {
            fetch('/api/rp/room/enter', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fromRoomId: prevRid,
                    toRoomId: liveRoomId,
                    currentRoomId: liveRoomId,
                    skipEnergyCost: recentGpsTravel || !isRoomChange
                })
            })
                .then(r => r.json())
                .then(json =>
                {
                    if(json?.success && json.state)
                    {
                        setState(prev => prev ? { ...prev, ...json.state } : json.state);
                    }
                    if(json?.energySpent > 0 && typeof json.energyRemaining === 'number' && json.energyRemaining <= 20)
                    {
                        pushToast('warn', `Tu energía está baja (${ json.energyRemaining }). Come o bebe algo para recuperarte.`);
                    }
                })
                .catch(() => {});
        }, 700);

        return () => window.clearTimeout(timer);
    }, [ rpActive, liveRoomId, state?.character?.active_vehicle, pushToast ]);

    useMessageEvent<RoomUnitEffectEvent>(RoomUnitEffectEvent, event =>
    {
        if(!rpActive) return;
        const effectId = event.getParser()?.effectId || 0;
        if(effectId === 114 || effectId === 193 || effectId === 194 || effectId === 195)
        {
            window.setTimeout(() =>
            {
                rpGetState().then(res =>
                {
                    if(res?.success) setState(prev => prev ? { ...prev, ...res } : res);
                }).catch(() => {});
            }, 600);
        }
    });

    // Sincronizar periódicamente barras de Energía y Vida mientras el personaje descansa o entrena
    useEffect(() =>
    {
        if(!rpActive || !state?.character) return;
        const needsSync = (state.character.energy < state.character.max_energy) || (state.character.hp < state.character.max_hp);
        if(!needsSync) return;
        const timer = window.setInterval(() =>
        {
            rpGetState().then(res =>
            {
                if(res?.success) setState(prev => prev ? { ...prev, ...res } : res);
            }).catch(() => {});
        }, 7000);
        return () => window.clearInterval(timer);
    }, [ rpActive, state?.character?.energy, state?.character?.max_energy, state?.character?.hp, state?.character?.max_hp ]);

    useEffect(() =>
    {
        if(!rpActive || !phoneOpen) return;
        if(phoneApp === 'gangs')
        {
            rpGetGangs().then(r => { if(r?.success) setGangsList(r.gangs || []); }).catch(() => {});
        }
        else if(phoneApp === 'rankings')
        {
            rpGetRankings().then(r => { if(r?.success) setRankings(r); }).catch(() => {});
        }
        else if(phoneApp === 'news')
        {
            rpGetNews().then(r => { if(r?.success) setNewsData({ articles: r.articles || [], events: r.events || [] }); }).catch(() => {});
        }
        else if(phoneApp === 'farming')
        {
            rpGetFarming(Number(GetRoomSession()?.roomId || 0)).then(r => { if(r?.success) setFarmingData(r); }).catch(() => {});
        }
        else if(phoneApp === 'fishing')
        {
            rpGetFishing(Number(GetRoomSession()?.roomId || 0)).then(r => { if(r?.success) setFishingData(r); }).catch(() => {});
        }
        else if(phoneApp === 'settings')
        {
            setSecurityLoading(true);
            rpGetSecurity()
                .then(r =>
                {
                    if(r?.success)
                    {
                        setSecurity(r);
                        setSecurityEmail(r.email || r.pendingEmail || '');
                        if(r.emailVerified && !r.pendingEmail)
                        {
                            setSecurityMsg(prev => (prev?.text?.includes('Enviamos un enlace') ? { type: 'ok', text: '✓ Tu correo ya está verificado.' } : prev));
                        }
                    }
                })
                .catch(() => {})
                .finally(() => setSecurityLoading(false));
        }
    }, [ rpActive, phoneOpen, phoneApp ]);

    // Sincronización en tiempo real del estado de verificación de correo en Ajustes del celular RP
    useEffect(() =>
    {
        if(!rpActive || !phoneOpen || phoneApp !== 'settings') return;

        let cancelled = false;
        const syncSecurityNow = async () =>
        {
            try
            {
                const r = await rpGetSecurity();
                if(cancelled || !r?.success) return;
                setSecurity(prev =>
                {
                    const justVerified = Boolean(r.emailVerified) && !r.pendingEmail && (!prev?.emailVerified || Boolean(prev?.pendingEmail) || prev?.email !== r.email);
                    if(justVerified)
                    {
                        setSecurityEmail(r.email || '');
                        setSecurityMsg({ type: 'ok', text: '✓ ¡Correo electrónico verificado correctamente!' });
                    }
                    else if(r.emailVerified && !r.pendingEmail)
                    {
                        setSecurityMsg(m => (m?.text?.includes('Enviamos un enlace') ? { type: 'ok', text: '✓ ¡Correo electrónico verificado correctamente!' } : m));
                    }
                    return r;
                });
            }
            catch (_) {}
        };

        const needsPoll = !security?.emailVerified || Boolean(security?.pendingEmail);
        const pollId = needsPoll ? window.setInterval(syncSecurityNow, 4000) : null;

        const onFocus = () => { syncSecurityNow(); };
        const onVis = () => { if(document.visibilityState === 'visible') syncSecurityNow(); };
        const onStorage = (ev: StorageEvent) => { if(ev.key === 'habbten_rp_email_verified_at') syncSecurityNow(); };
        window.addEventListener('focus', onFocus);
        document.addEventListener('visibilitychange', onVis);
        window.addEventListener('storage', onStorage);

        let bc: BroadcastChannel | null = null;
        try
        {
            if(typeof BroadcastChannel === 'function')
            {
                bc = new BroadcastChannel('habbten-rp-email-verified');
                bc.onmessage = () => { syncSecurityNow(); };
            }
        }
        catch (_) {}

        return () =>
        {
            cancelled = true;
            if(pollId !== null) window.clearInterval(pollId);
            window.removeEventListener('focus', onFocus);
            document.removeEventListener('visibilitychange', onVis);
            window.removeEventListener('storage', onStorage);
            try { bc?.close(); } catch (_) {}
        };
    }, [ rpActive, phoneOpen, phoneApp, security?.emailVerified, security?.pendingEmail ]);

    // Cuenta regresiva en vivo de cultivos mientras la app Granja está abierta
    useEffect(() =>
    {
        if(!rpActive || !phoneOpen || phoneApp !== 'farming') return;
        const t = setInterval(() =>
        {
            setFarmingData((prev: any) =>
            {
                if(!prev || !Array.isArray(prev.plots)) return prev;
                const nowSec = Math.floor(Date.now() / 1000);
                return {
                    ...prev,
                    plots: prev.plots.map((p: any) =>
                    {
                        const left = Math.max(0, Number(p.ready_at || 0) - nowSec);
                        return { ...p, secondsLeft: left, ready: left === 0 };
                    })
                };
            });
        }, 1000);
        return () => clearInterval(t);
    }, [ rpActive, phoneOpen, phoneApp ]);

    // Reloj local sincronizado entre la barra del celular, la pantalla de bloqueo y las fotos
    useEffect(() =>
    {
        if(!rpActive) return;
        const timer = setInterval(() => setNowClock(new Date()), 10000);
        return () => clearInterval(timer);
    }, [ rpActive ]);

    // Navegación animada dentro del celular con pantalla de carga (estilo captura HabboRP)
    const navigatePhoneApp = useCallback((nextApp: PhoneApp, splashMeta?: { label: string; icon: string }) =>
    {
        if(phoneSplashTimerRef.current)
        {
            clearTimeout(phoneSplashTimerRef.current);
            phoneSplashTimerRef.current = null;
        }
        if(splashMeta)
        {
            setPhoneSplash(splashMeta);
            phoneSplashTimerRef.current = setTimeout(() =>
            {
                setPhoneApp(nextApp);
                setPhoneSplash(null);
                phoneSplashTimerRef.current = null;
            }, 280);
        }
        else
        {
            setPhoneSplash(null);
            setPhoneApp(nextApp);
        }
    }, []);

    // Lente real detrás del celular: recorte estricto 1:1 sin deformación
    const renderCameraBehindPhone = useCallback(() =>
    {
        const vf = camViewfinderRef.current;
        const outCanvas = camCanvasRef.current;
        if(!vf || !outCanvas) return;

        const ctx = outCanvas.getContext('2d');
        if(!ctx) return;

        try
        {
            const nitro = GetNitroInstance();
            const srcCanvas = nitro?.application?.renderer?.view as HTMLCanvasElement | undefined;
            if(!srcCanvas || srcCanvas.width <= 0 || srcCanvas.height <= 0) return;

            nitro?.application?.render();

            const srcRect = srcCanvas.getBoundingClientRect();
            const vfRect = vf.getBoundingClientRect();
            if(srcRect.width <= 0 || srcRect.height <= 0 || vfRect.width <= 0 || vfRect.height <= 0) return;

            const scaleX = srcCanvas.width / srcRect.width;
            const scaleY = srcCanvas.height / srcRect.height;

            // Usar el mismo lado cuadrado en píxeles CSS para evitar estiramiento vertical/horizontal
            const baseSideCss = Math.min(vfRect.width, vfRect.height);
            const zoom = Math.max(1, cameraZoom);
            const cropCss = baseSideCss / zoom;
            const cropW = cropCss * scaleX;
            const cropH = cropCss * scaleY;

            const centerX = ((vfRect.left - srcRect.left) + (vfRect.width / 2)) * scaleX;
            const centerY = ((vfRect.top - srcRect.top) + (vfRect.height / 2)) * scaleY;

            const sx = centerX - (cropW / 2);
            const sy = centerY - (cropH / 2);

            ctx.fillStyle = '#1a1d21';
            ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(srcCanvas, sx, sy, cropW, cropH, 0, 0, outCanvas.width, outCanvas.height);
        }
        catch (_) {}
    }, [ cameraZoom ]);

    useEffect(() =>
    {
        if(!rpActive || !phoneOpen || phoneApp !== 'camera') return;
        renderCameraBehindPhone();
        const timer = setInterval(renderCameraBehindPhone, 65);
        return () => clearInterval(timer);
    }, [ rpActive, phoneOpen, phoneApp, phonePos, cameraZoom, renderCameraBehindPhone ]);

    // Aplicar zoom guardado y preferencias del cliente RP
    const updateRpPrefs = useCallback((patch: Partial<RpClientPrefs>) =>
    {
        setRpPrefs(prev =>
        {
            const next: RpClientPrefs = {
                ...prev,
                ...patch,
                roomZoom: Math.max(50, Math.min(200, patch.roomZoom ?? prev.roomZoom))
            };
            saveRpPrefs(next);

            if(typeof patch.roomZoom === 'number')
            {
                const roomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || -1;
                if(roomId > 0)
                {
                    try
                    {
                        GetRoomEngine().setRoomInstanceRenderingCanvasScale(roomId, 1, next.roomZoom / 100, null, null, false);
                    }
                    catch (_) {}
                }
            }
            if(typeof patch.followChar === 'boolean')
            {
                try { SendMessageComposer(new UserSettingsCameraFollowComposer(!next.followChar)); } catch (_) {}
            }
            return next;
        });
    }, []);

    // Casilla roja SOLO cuando la baldosa exacta del cursor tiene un furni no caminable (con caché de casilla O(1) para cero lag)
    useEffect(() =>
    {
        if(!rpActive) return;

        let lastTint = 0xFFFFFF;
        let lastRoomId = -1;
        let lastCx = Number.NaN;
        let lastCy = Number.NaN;

        const setCursorTint = (roomId: number, hexColor: number) =>
        {
            if(hexColor === lastTint) return;
            lastTint = hexColor;
            try
            {
                const cursors = GetRoomEngine()?.getRoomObjects(roomId, RoomObjectCategory.CURSOR) || [];
                for(const cur of cursors)
                {
                    const vis = cur?.visualization as any;
                    if(vis && Array.isArray(vis._sprites))
                    {
                        for(const sp of vis._sprites)
                        {
                            if(sp) sp.color = hexColor;
                        }
                    }
                    else if(vis && typeof vis.getSprite === 'function')
                    {
                        for(let i = 0; i < 4; i++)
                        {
                            const sp = vis.getSprite(i);
                            if(sp) sp.color = hexColor;
                        }
                    }
                }
            }
            catch (_) {}
        };

        const evaluateCursorTile = () =>
        {
            const roomId = GetRoomSession()?.roomId || GetRoomEngine()?.activeRoomId || -1;
            if(roomId <= 0) return;
            try
            {
                const engine = GetRoomEngine();
                const cursors = engine?.getRoomObjects(roomId, RoomObjectCategory.CURSOR) || [];
                const cursor = cursors[0];
                if(!cursor)
                {
                    lastCx = Number.NaN;
                    lastCy = Number.NaN;
                    setCursorTint(roomId, 0xFFFFFF);
                    return;
                }
                const cLoc = cursor.getLocation();
                const cx = Math.round(cLoc.x);
                const cy = Math.round(cLoc.y);

                // Salida inmediata si el cursor sigue en la misma casilla (evita escanear furnis cada píxel)
                if(roomId === lastRoomId && cx === lastCx && cy === lastCy) return;
                lastRoomId = roomId;
                lastCx = cx;
                lastCy = cy;

                const floorObjs = engine.getRoomObjects(roomId, RoomObjectCategory.FLOOR) || [];
                let isBlocked = false;

                for(const obj of floorObjs)
                {
                    if(!obj) continue;
                    const oLoc = obj.getLocation();
                    const ox = Math.round(oLoc.x);
                    const oy = Math.round(oLoc.y);

                    if(cx < ox || cy < oy || cx > ox + 8 || cy > oy + 8) continue;

                    const fData = GetFurnitureDataForRoomObject(roomId, obj.id, RoomObjectCategory.FLOOR);
                    if(!fData) continue;

                    const dir = (Math.round((obj.getDirection()?.x || 0) / 90) % 4 + 4) % 4;
                    const rawX = Math.max(1, Number((fData as any).xDimension || (fData as any).tileSizeX || 1));
                    const rawY = Math.max(1, Number((fData as any).yDimension || (fData as any).tileSizeY || 1));
                    const spanX = (dir === 1 || dir === 3) ? rawY : rawX;
                    const spanY = (dir === 1 || dir === 3) ? rawX : rawY;

                    if(cx >= ox && cx < ox + spanX && cy >= oy && cy < oy + spanY)
                    {
                        if(!fData.canStandOn && !fData.canSitOn && !fData.canLayOn)
                        {
                            isBlocked = true;
                            break;
                        }
                    }
                }

                setCursorTint(roomId, isBlocked ? 0xEF4444 : 0xFFFFFF);
            }
            catch (_) {}
        };

        let rafPending = false;
        const scheduleEval = () =>
        {
            if(rafPending) return;
            rafPending = true;
            requestAnimationFrame(() =>
            {
                rafPending = false;
                evaluateCursorTile();
            });
        };

        window.addEventListener('pointermove', scheduleEval, { passive: true });
        return () => window.removeEventListener('pointermove', scheduleEval);
    }, [ rpActive ]);

    // Escuchar selección de otro avatar para el HUD de objetivo (estilo PixelRP)
    useObjectSelectedEvent(event =>
    {
        if(!rpActive) return;
        if(event.category !== RoomObjectCategory.UNIT)
        {
            if(!targetLocked) setTargetHud(null);
            return;
        }
        const session = GetRoomSession();
        const userData = session?.userDataManager?.getUserDataByIndex(event.id);
        const ownId = GetSessionDataManager()?.userId;
        if(!userData || userData.type !== 1 || userData.webID === ownId)
        {
            if(!targetLocked) setTargetHud(null);
            return;
        }
        if(targetLocked && targetHud && targetHud.webId !== userData.webID) return;
        setTargetHud({
            webId: userData.webID,
            name: userData.name || 'Ciudadano',
            figure: userData.figure || '',
            motto: userData.custom || ''
        });
    });

    // Arrastrar el celular desde la barra superior o barra de estado (funciona en escritorio y táctil móvil)
    const onPhoneDragStart = (e: PointerEvent<HTMLDivElement>) =>
    {
        const target = e.target as HTMLElement | null;
        if(target && target.closest('button')) return;
        const dev = phoneDeviceRef.current;
        if(!dev) return;
        e.preventDefault();
        const rect = dev.getBoundingClientRect();
        try { e.currentTarget.setPointerCapture(e.pointerId); }
        catch (_) {}
        phoneDragOffsetRef.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
        setPhonePos({ x: rect.left, y: rect.top });
        setIsDraggingPhone(true);
    };

    const onPhoneDragMove = (e: PointerEvent<HTMLDivElement>) =>
    {
        if(!isDraggingPhone) return;
        const dev = phoneDeviceRef.current;
        const fit = isMobile ? phoneFitRef.current : 1;
        const w = (dev ? dev.offsetWidth : 294) * fit;
        const h = (dev ? dev.offsetHeight : (isMobile ? 520 : 552)) * fit;
        const pad = isMobile ? 4 : 8;
        const maxX = Math.max(pad, window.innerWidth - w - pad);
        const maxY = Math.max(pad, window.innerHeight - h - pad);
        const nextX = Math.max(pad, Math.min(maxX, e.clientX - phoneDragOffsetRef.current.dx));
        const nextY = Math.max(pad, Math.min(maxY, e.clientY - phoneDragOffsetRef.current.dy));
        setPhonePos({ x: nextX, y: nextY });
    };

    const onPhoneDragEnd = (e?: PointerEvent<HTMLDivElement>) =>
    {
        if(e)
        {
            try
            {
                if(e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
            }
            catch (_) {}
        }
        if(isDraggingPhone) setIsDraggingPhone(false);
    };

    // Enfocar la barra de chat al escribir directamente en la sala (como Habbo original)
    useEffect(() =>
    {
        if(!rpActive || isMobile) return;
        const onGlobalKey = (e: KeyboardEvent) =>
        {
            if(e.ctrlKey || e.metaKey || e.altKey) return;
            if(e.key.length !== 1) return;
            const active = document.activeElement;
            if(active && (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || (active as HTMLElement).isContentEditable)) return;
            if(chatInputRef.current) chatInputRef.current.focus();
        };
        window.addEventListener('keydown', onGlobalKey);
        return () => window.removeEventListener('keydown', onGlobalKey);
    }, [ rpActive, isMobile ]);

    // Al cerrar o abrir el celular se reinicia su ubicación inicial y vuelve a bloquearse
    const togglePhone = useCallback((forceState?: boolean) =>
    {
        setPhoneOpen(prev =>
        {
            const next = typeof forceState === 'boolean' ? forceState : !prev;
            if(next !== prev)
            {
                rpSetPhoneHolding(next);
                if(phoneSplashTimerRef.current)
                {
                    clearTimeout(phoneSplashTimerRef.current);
                    phoneSplashTimerRef.current = null;
                }
                setPhoneSplash(null);
                setPhonePos(null);
                setIsDraggingPhone(false);
                setSwipeX(0);
                setIsSwiping(false);
                setPhoneUnlocking(false);
                setPhoneUnlocked(false);
                setPhoneApp('lock');
                setSelectedPhoto(null);
                setSelectedArticle(null);
                setActiveChatUserId(null);
                if(next)
                {
                    setSideModal(null);
                    setNowClock(new Date());
                }
            }
            return next;
        });
    }, []);

    useEffect(() =>
    {
        return () =>
        {
            if(rpActive) rpSetPhoneHolding(false);
        };
    }, [ rpActive ]);

    const runAction = useCallback(async (path: string, body: Record<string, any> = {}, onSuccess?: (res: any) => void) =>
    {
        if(busy) return;
        setBusy(true);
        try
        {
            const liveRoomId = Number(GetRoomSession()?.roomId || 0);
            const payload = liveRoomId > 0 ? { currentRoomId: liveRoomId, ...body } : body;
            const res = await rpPost(path, payload);
            if(res && res.success)
            {
                if(res.state) setState(prev => prev ? { ...prev, ...res.state } : res.state);
                if(res.message) pushToast('ok', res.message);
                if(onSuccess) onSuccess(res);
            }
            else
            {
                pushToast('err', res?.error || 'No se pudo completar la acción.');
            }
        }
        catch (_)
        {
            pushToast('err', 'Error de conexión con el servidor RP.');
        }
        finally
        {
            setBusy(false);
        }
    }, [ busy, pushToast ]);

    const currentLocation = useMemo(() =>
    {
        if(!state) return null;
        const activeId = liveRoomId || Number(GetRoomSession()?.roomId || 0);
        const homeRoomId = Number(state.character.home_room_id || 0);

        if(activeId > 0)
        {
            const byRoom = state.locations.find(l => Number(l.room_id) === activeId);
            if(byRoom) return byRoom;
            if(homeRoomId > 0 && activeId === homeRoomId)
            {
                return {
                    id: 0,
                    slug: 'home',
                    name: 'Mi Sala (Recibidor)',
                    district: 'Personal',
                    description: 'Tu sala privada de inicio en Habbten RP.',
                    room_id: activeId,
                    is_safe_zone: 1,
                    color: '#22c55e',
                    online_users: 1
                } as any;
            }
            return {
                id: 0,
                slug: `room_${ activeId }`,
                name: `Sala privada #${ activeId }`,
                district: 'Ciudad',
                description: 'Sala personalizada en Habbten RP.',
                room_id: activeId,
                is_safe_zone: 1,
                color: '#64748b',
                online_users: 1
            } as any;
        }

        if(state.character.current_location === 'home' && homeRoomId > 0)
        {
            return {
                id: 0,
                slug: 'home',
                name: 'Mi Sala (Recibidor)',
                district: 'Personal',
                description: 'Tu sala privada de inicio en Habbten RP.',
                room_id: homeRoomId,
                is_safe_zone: 1,
                color: '#22c55e',
                online_users: 1
            } as any;
        }

        return state.locations.find(l => l.slug === state.character.current_location) || null;
    }, [ state, liveRoomId ]);

    const formattedDate = useMemo(() =>
    {
        try
        {
            return new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
        }
        catch (_)
        {
            return 'Habbten RP';
        }
    }, []);

    const gymVirtualItems: RpItem[] = useMemo(() => ([
        {
            slug: '__gym_strength',
            name: 'Entrenar Fuerza',
            category: 'tool',
            description: 'Sesión de pesas en el Gimnasio para aumentar tu daño físico (+1 Fuerza).',
            price: 35,
            damage: 1,
            heal_hp: 0,
            restore_energy: 0,
            restore_hunger: 0,
            armor_value: 0,
            speed_bonus: 0,
            legal: 1,
            min_level: 1
        },
        {
            slug: '__gym_stamina',
            name: 'Entrenar Resistencia',
            category: 'tool',
            description: 'Entrenamiento cardiovascular en el Gimnasio (+1 Resistencia y mayor vida máxima).',
            price: 35,
            damage: 0,
            heal_hp: 5,
            restore_energy: 0,
            restore_hunger: 0,
            armor_value: 0,
            speed_bonus: 0,
            legal: 1,
            min_level: 1
        }
    ]), []);

    const filteredShop = useMemo(() =>
    {
        if(!state) return [];
        const base = shopCategory === 'gym'
            ? gymVirtualItems
            : state.catalog.filter(it => shopCategory === 'all' || it.category === shopCategory);
        const q = shopSearch.trim().toLowerCase();
        if(!q) return base;
        return base.filter(it => it.name.toLowerCase().includes(q) || (it.description || '').toLowerCase().includes(q));
    }, [ state, shopCategory, shopSearch, gymVirtualItems ]);

    const selectedShopItem = useMemo(() =>
    {
        if(filteredShop.length === 0) return null;
        return filteredShop.find(i => i.slug === selectedShopSlug) || filteredShop[0];
    }, [ filteredShop, selectedShopSlug ]);

    const filteredInv = useMemo(() =>
    {
        if(!state) return [];
        const base = state.inventory.filter(it => invCategory === 'all' || it.category === invCategory);
        const q = invSearch.trim().toLowerCase();
        if(!q) return base;
        return base.filter(it => it.name.toLowerCase().includes(q) || (it.description || '').toLowerCase().includes(q));
    }, [ state, invCategory, invSearch ]);

    const selectedInvItem = useMemo(() =>
    {
        if(filteredInv.length === 0) return null;
        return filteredInv.find(i => (i.item_slug || i.slug) === selectedInvSlug) || filteredInv[0];
    }, [ filteredInv, selectedInvSlug ]);

    const allContacts = useMemo(() =>
    {
        const merged = [ ...onlineFriends, ...offlineFriends ];
        const q = contactSearch.trim().toLowerCase();
        if(!q) return merged;
        return merged.filter(f => (f.name || '').toLowerCase().includes(q));
    }, [ onlineFriends, offlineFriends, contactSearch ]);

    const currentPhoneThread = useMemo(() =>
    {
        if(activeChatUserId !== null)
        {
            const byUser = visibleThreads.find(t => t.participant?.id === activeChatUserId);
            if(byUser) return byUser;
        }
        return activeThread || null;
    }, [ activeChatUserId, visibleThreads, activeThread ]);

    if(!rpActive || !state) return null;

    const { character, job, clock } = state;
    const hpPct = Math.max(0, Math.min(100, Math.round((character.hp / Math.max(1, character.max_hp)) * 100)));
    const enPct = Math.max(0, Math.min(100, Math.round((character.energy / Math.max(1, character.max_energy)) * 100)));
    const hunPct = Math.max(0, Math.min(100, Math.round(character.hunger)));
    const xpPct = Math.max(0, Math.min(100, Math.round((character.rp_xp / Math.max(1, character.xpForNextLevel)) * 100)));
    const claimableMissions = (state.missions || []).filter(m => m.canClaim).length;
    const activeShopMeta = SHOP_CATEGORIES.find(c => c.id === shopCategory) || SHOP_CATEGORIES[0];

    const openContactChat = (userId: number) =>
    {
        if(getMessageThread)
        {
            const thread = getMessageThread(userId);
            if(thread && setActiveThreadId) setActiveThreadId(thread.threadId);
        }
        setActiveChatUserId(userId);
        setPhoneApp('messages');
    };

    const handlePhoneMsgSend = (e: FormEvent) =>
    {
        e.preventDefault();
        const text = phoneChatInput.trim();
        if(!text || !currentPhoneThread || !sendMessage) return;
        sendMessage(currentPhoneThread, GetSessionDataManager().userId, text);
        setPhoneChatInput('');
    };

    const handleTravel = (slug: string, useTaxi: boolean) =>
    {
        lastGpsTravelTsRef.current = Date.now();
        runAction('/travel', { locationSlug: slug, useTaxi }, res =>
        {
            lastServerLocRef.current = slug;
            const targetRoomId = Number(res?.roomId || 0);
            if(targetRoomId > 0 && GetRoomSession()?.roomId !== targetRoomId)
            {
                CreateRoomSession(targetRoomId);
            }
            togglePhone(false);
        });
    };

    const handleShopBuy = async () =>
    {
        if(!selectedShopItem || busy) return;
        if(selectedShopItem.slug === '__gym_strength')
        {
            runAction('/gym/train', { stat: 'strength' });
            return;
        }
        if(selectedShopItem.slug === '__gym_stamina')
        {
            runAction('/gym/train', { stat: 'stamina' });
            return;
        }
        const count = Math.max(1, Math.min(20, Number(shopQty) || 1));
        setBusy(true);
        try
        {
            let lastRes: any = null;
            for(let i = 0; i < count; i++)
            {
                const res = await rpPost('/shop/buy', { itemSlug: selectedShopItem.slug });
                if(!res?.success)
                {
                    pushToast('err', res?.error || 'No se pudo completar la compra.');
                    break;
                }
                lastRes = res;
            }
            if(lastRes?.state) setState(prev => prev ? { ...prev, ...lastRes.state } : lastRes.state);
            if(lastRes?.message) pushToast('ok', count > 1 ? `Compraste ${ count }× ${ selectedShopItem.name }.` : lastRes.message);
        }
        catch (_)
        {
            pushToast('err', 'Error de conexión con el servidor RP.');
        }
        finally
        {
            setBusy(false);
        }
    };

    const submitRoomChat = (rawText: string, isShout: boolean = false) =>
    {
        const text = rawText.trim();
        if(!text) return;
        setChatText('');

        const session = GetRoomSession();
        if(typingSentRef.current)
        {
            typingSentRef.current = false;
            try { session?.sendChatTypingMessage(false); } catch (_) {}
        }

        const lower = text.toLowerCase();
        if(lower === 'o/' || lower === '_o/')
        {
            try { session?.sendExpressionMessage(AvatarExpressionEnum.WAVE.ordinal); } catch (_) {}
            if(isMobile) setMobileChatOpen(false);
            return;
        }
        if(lower === ':idle')
        {
            try { session?.sendExpressionMessage(AvatarExpressionEnum.IDLE.ordinal); } catch (_) {}
            if(isMobile) setMobileChatOpen(false);
            return;
        }
        if(lower === '_b')
        {
            try { session?.sendExpressionMessage(AvatarExpressionEnum.RESPECT.ordinal); } catch (_) {}
            if(isMobile) setMobileChatOpen(false);
            return;
        }

        if(lower === ':plantar')
        {
            runAction('/farming/plant', { cropSlug: selectedCropSlug }, r => { if(r?.farming) setFarmingData(r.farming); });
            if(isMobile) setMobileChatOpen(false);
            return;
        }
        if(lower === ':cosechar')
        {
            runAction('/farming/harvest', {}, r => { if(r?.farming) setFarmingData(r.farming); });
            if(isMobile) setMobileChatOpen(false);
            return;
        }
        if(lower === ':pescar')
        {
            runAction('/fishing/cast', {}, r => { if(r?.fishing) setFishingData(r.fishing); });
            if(isMobile) setMobileChatOpen(false);
            return;
        }

        if(lower === ':cmds' || lower === ':commands' || lower === ':comandos')
        {
            setCmdFilter('');
            openSideModal('commands');
            if(isMobile) setMobileChatOpen(false);
            return;
        }

        if(text.startsWith(':') || text.startsWith('/'))
        {
            const firstWord = text.slice(1).split(/\s+/)[0].toLowerCase();
            if(RP_CHAT_COMMANDS.has(firstWord))
            {
                runAction('/command', { command: text });
                if(isMobile) setMobileChatOpen(false);
                return;
            }
        }

        const style = Number.isFinite(chatStyleId) ? chatStyleId : 0;
        try
        {
            if(session)
            {
                if(isShout) session.sendShoutMessage(text, style);
                else session.sendChatMessage(text, style);
            }
            else
            {
                SendMessageComposer(isShout ? new RoomUnitChatShoutComposer(text, style) : new RoomUnitChatComposer(text, style));
            }
        }
        catch (_)
        {
            SendMessageComposer(isShout ? new RoomUnitChatShoutComposer(text, style) : new RoomUnitChatComposer(text, style));
        }

        if(isMobile) setMobileChatOpen(false);
    };

    const handleChatInputChange = (val: string) =>
    {
        setChatText(val);
        const session = GetRoomSession();
        if(!session) return;
        const hasText = val.trim().length > 0;
        if(hasText && !typingSentRef.current)
        {
            typingSentRef.current = true;
            try { session.sendChatTypingMessage(true); } catch (_) {}
        }
        else if(!hasText && typingSentRef.current)
        {
            typingSentRef.current = false;
            try { session.sendChatTypingMessage(false); } catch (_) {}
        }
    };

    const handleChatSubmit = (e: FormEvent) =>
    {
        e.preventDefault();
        submitRoomChat(chatText, false);
    };

    const handleTakePhonePhoto = () =>
    {
        if(savedPhotos.length >= RP_MAX_PHOTOS)
        {
            pushToast('warn', `Has alcanzado el límite de ${ RP_MAX_PHOTOS } fotos. Elimina alguna para tomar nuevas.`);
            return;
        }

        renderCameraBehindPhone();
        const outCanvas = camCanvasRef.current;
        if(!outCanvas)
        {
            pushToast('err', 'No se pudo capturar la imagen del visor.');
            return;
        }

        setCameraFlash(true);
        setTimeout(() => setCameraFlash(false), 180);

        try
        {
            const now = new Date();
            setNowClock(now);
            const finalUrl = outCanvas.toDataURL('image/jpeg', 0.9);
            const day = String(now.getDate()).padStart(2, '0');
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const photo: SavedPhoto = {
                id: `${ Date.now() }-${ Math.floor(Math.random() * 999) }`,
                dataUrl: finalUrl,
                roomName: currentLocation?.name || 'Habbten RP',
                takenAt: `${ day }/${ month }, ${ formatLocalTime24(now) }`
            };
            setSavedPhotos(prev =>
            {
                const next = [ photo, ...prev ].slice(0, RP_MAX_PHOTOS);
                persistSavedPhotos(next);
                return next;
            });
            pushToast('ok', `Foto guardada (${ Math.min(RP_MAX_PHOTOS, savedPhotos.length + 1) } / ${ RP_MAX_PHOTOS }).`);
        }
        catch (_)
        {
            pushToast('err', 'Error al guardar la foto.');
        }
    };

    const handleDeletePhoto = (photoId: string) =>
    {
        setSavedPhotos(prev =>
        {
            const next = prev.filter(p => p.id !== photoId);
            persistSavedPhotos(next);
            return next;
        });
        if(selectedPhoto?.id === photoId) setSelectedPhoto(null);
    };

    const navigateParent = (path: string) =>
    {
        try
        {
            if(window.top && window.top !== window) window.top.location.href = path;
            else window.location.href = path;
        }
        catch (_)
        {
            window.location.href = path;
        }
    };

    const openSideModal = (tab: SideModalTab) =>
    {
        if(tab && phoneOpen) togglePhone(false);
        setSideModal(prev => (prev === tab ? null : tab));
    };

    // Arrastre físico real para Deslizar para Desbloquear desde cualquier punto del carril
    const computeSwipeX = (clientX: number): number =>
    {
        const track = unlockTrackRef.current;
        if(!track) return 0;
        const rect = track.getBoundingClientRect();
        const scale = (rect.width > 0 && track.clientWidth > 0) ? (rect.width / track.clientWidth) : (phoneFitRef.current || 1);
        const maxDrag = Math.max(0, track.clientWidth - 44);
        maxDragRef.current = maxDrag;
        const localX = (clientX - rect.left) / scale;
        return Math.max(0, Math.min(maxDrag, localX - 22));
    };

    const onSwipeStart = (e: PointerEvent<HTMLDivElement>) =>
    {
        const track = unlockTrackRef.current;
        if(!track || phoneUnlocking) return;
        e.preventDefault();
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
        dragStartXRef.current = e.clientX;
        const pos = computeSwipeX(e.clientX);
        swipeXRef.current = pos;
        setSwipeX(pos);
        setIsSwiping(true);
    };

    const onSwipeMove = (e: PointerEvent<HTMLDivElement>) =>
    {
        if(!isSwiping) return;
        const pos = computeSwipeX(e.clientX);
        swipeXRef.current = pos;
        setSwipeX(pos);
    };

    const handleCheckoutCart = async () =>
    {
        if(shopCart.length === 0 || busy) return;
        setBusy(true);
        try
        {
            let boughtCount = 0;
            let lastState: any = null;
            for(const entry of shopCart)
            {
                for(let i = 0; i < entry.qty; i++)
                {
                    const res = await rpPost('/shop/buy', { itemSlug: entry.slug });
                    if(!res?.success)
                    {
                        pushToast('err', res?.error || `No se pudo comprar ${ entry.name }.`);
                        break;
                    }
                    boughtCount++;
                    if(res.state) lastState = res.state;
                }
            }
            if(lastState) setState(prev => prev ? { ...prev, ...lastState } : lastState);
            if(boughtCount > 0)
            {
                setShopCart([]);
                pushToast('ok', `Compra completada (${ boughtCount } artículo(s) añadidos a tu inventario).`);
            }
        }
        catch (_)
        {
            pushToast('err', 'Error al procesar el carrito.');
        }
        finally
        {
            setBusy(false);
        }
    };

    const onSwipeEnd = (e?: PointerEvent<HTMLDivElement>) =>
    {
        if(!isSwiping) return;
        if(e)
        {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        setIsSwiping(false);
        const finalX = swipeXRef.current;
        const movedRight = e ? ((e.clientX - dragStartXRef.current) > 6) : true;
        if(maxDragRef.current > 0 && finalX >= maxDragRef.current * 0.72 && (movedRight || finalX >= maxDragRef.current * 0.88))
        {
            swipeXRef.current = 0;
            setSwipeX(0);
            setPhoneUnlocked(true);
            setPhoneUnlocking(true);
            setTimeout(() =>
            {
                setPhoneApp('home');
                setPhoneUnlocking(false);
            }, 660);
        }
        else
        {
            swipeXRef.current = 0;
            setSwipeX(0);
        }
    };

    // Apps del Celular con sprites HD 1:1 y transición de carga al abrir cada app
    const phoneApps: Array<{ id: string; label: string; icon: string; badge?: number; action: () => void }> = [
        { id: 'contacts', label: 'Contactos', icon: phoneContactsIcon, badge: requests.length, action: () => navigatePhoneApp('contacts', { label: 'Contactos', icon: phoneContactsIcon }) },
        { id: 'messages', label: 'Mensajes', icon: phoneMessagesIcon, action: () => { setActiveChatUserId(null); navigatePhoneApp('messages', { label: 'Mensajes', icon: phoneMessagesIcon }); } },
        { id: 'camera', label: 'Cámara', icon: phoneCameraIcon, action: () => { setSelectedPhoto(null); navigatePhoneApp('camera', { label: 'Cámara', icon: phoneCameraIcon }); } },
        { id: 'settings', label: 'Ajustes', icon: phoneSettingsIcon, action: () => navigatePhoneApp('settings', { label: 'Ajustes', icon: phoneSettingsIcon }) },
        { id: 'achievements', label: 'Logros', icon: phoneAchievementsIcon, badge: claimableMissions, action: () => navigatePhoneApp('achievements', { label: 'Logros', icon: phoneAchievementsIcon }) },
        { id: 'farming', label: 'Granja', icon: statFarmingIcon, action: () => navigatePhoneApp('farming', { label: 'Granja', icon: statFarmingIcon }) },
        { id: 'fishing', label: 'Pesca', icon: statFishingIcon, action: () => navigatePhoneApp('fishing', { label: 'Pesca', icon: statFishingIcon }) },
        { id: 'map', label: 'GPS Mapa', icon: iconRooms, action: () => navigatePhoneApp('map', { label: 'GPS Mapa', icon: iconRooms }) },
        { id: 'jobs', label: 'Empleos', icon: iconProfile, action: () => navigatePhoneApp('jobs', { label: 'Empleos', icon: iconProfile }) },
        { id: 'bank', label: 'Banco', icon: iconHouse, action: () => navigatePhoneApp('bank', { label: 'Banco', icon: iconHouse }) },
        { id: 'gangs', label: 'Bandas', icon: iconForums, action: () => navigatePhoneApp('gangs', { label: 'Bandas', icon: iconForums }) },
        { id: 'news', label: 'Noticias', icon: iconAnnouncements, action: () => { setSelectedArticle(null); navigatePhoneApp('news', { label: 'Noticias', icon: iconAnnouncements }); } },
        { id: 'actions', label: '911', icon: phone911Icon, action: () => navigatePhoneApp('actions', { label: '911', icon: phone911Icon }) },
        { id: 'rankings', label: 'Rankings', icon: iconTalents, action: () => navigatePhoneApp('rankings', { label: 'Rankings', icon: iconTalents }) }
    ];

    const phoneAppTitle: Record<PhoneApp, string> = {
        lock: 'Bloqueado',
        home: state.user.username,
        contacts: 'Contactos',
        messages: 'Mensajes',
        camera: 'Cámara',
        photos: 'Fotos',
        achievements: 'Logros',
        farming: 'Granja',
        fishing: 'Pesca',
        news: 'Noticias',
        map: 'GPS Mapa',
        jobs: 'Empleos',
        bank: 'Banco',
        gangs: 'Bandas',
        actions: '911 y Acciones',
        rankings: 'Rankings',
        settings: 'Ajustes'
    };

    const getQuestSprite = (slug: string, idx: number): string =>
    {
        const s = (slug || '').toLowerCase();
        if(s.includes('foto') || s.includes('cam')) return phoneCameraIcon;
        if(s.includes('ropa') || s.includes('look') || s.includes('estilo')) return questCombIcon;
        if(idx % 3 === 0) return questHangerIcon;
        if(idx % 3 === 1) return questCombIcon;
        return phoneCameraIcon;
    };

    const rpAchievements = [
        {
            id: 'ach-photos',
            title: 'Captura un recuerdo',
            xp: 40,
            desc: 'Toma y guarda una foto con la cámara de tu celular.',
            progress: Math.min(1, savedPhotos.length),
            target: 1,
            icon: phoneCameraIcon
        },
        {
            id: 'ach-level',
            title: 'Ciudadano activo',
            xp: 60,
            desc: 'Alcanza el nivel 5 en Habbten RP.',
            progress: Math.min(5, character.rp_level),
            target: 5,
            icon: questHangerIcon
        },
        {
            id: 'ach-wealth',
            title: 'Ahorrador urbano',
            xp: 80,
            desc: 'Reúne $5,000 entre efectivo y cuenta bancaria.',
            progress: Math.min(5000, character.cash + character.bank),
            target: 5000,
            icon: questCombIcon
        }
    ];

    const helpTopics: Array<{ id: HelpTopicId; label: string; icon: string; title: string; paragraphs: string[]; ctaLabel: string; ctaAction: () => void }> = [
        {
            id: 'around',
            label: 'Moverse por la ciudad',
            icon: iconRooms,
            title: 'Moverse por la ciudad',
            paragraphs: [
                'Haz clic en cualquier baldosa del suelo para caminar. Usa la app GPS Mapa en tu celular para viajar a pie, en taxi o en tu vehículo entre los 10 distritos.',
                'Arrastra en el espacio vacío fuera de la sala para mover la cámara y centrar tu vista.',
                'Escribe en la barra blanca de chat inferior para hablar o ejecutar comandos rápidos como :me, :do, :trabajar o :911.'
            ],
            ctaLabel: 'Explorar catálogo',
            ctaAction: () => openSideModal('shop')
        },
        {
            id: 'rooms',
            label: 'Salas y mobiliario',
            icon: iconInventory,
            title: 'Salas y mobiliario',
            paragraphs: [
                'Compra equipamiento, vehículos, chalecos y artículos en el Catálogo (ícono del carrito a la izquierda) y guárdalos automáticamente en tu Inventario.',
                'Pasa el cursor sobre el ícono del casco arriba a la derecha para acceder a las herramientas de sala: Ajustes de sala, Regulador de luz, Fondo, Paredes y Plano de suelo.'
            ],
            ctaLabel: 'Abrir inventario',
            ctaAction: () => openSideModal('inventory')
        },
        {
            id: 'character',
            label: 'Tu personaje',
            icon: questHangerIcon,
            title: 'Tu personaje',
            paragraphs: [
                'Controla tu Vida (barra roja), Energía (barra dorada), Nivel RP y Efectivo desde la tarjeta inferior izquierda.',
                'Haz clic sobre tu propio avatar en la sala para cambiar tu aspecto, bailar o hacer gestos. También puedes postularte a empleos (Policía HPD, Médico, Banquero, Mecánico, Chef o Sindicato) desde tu celular.'
            ],
            ctaLabel: 'Cambiar aspecto',
            ctaAction: () => { setSideModal(null); CreateLinkEvent('avatar-editor/toggle'); }
        },
        {
            id: 'phone',
            label: 'Celular y contactos',
            icon: '/img/rp_phone_icon_hd.png',
            title: 'Celular y contactos',
            paragraphs: [
                'Pulsa el ícono del celular en el dock izquierdo y desliza la flecha verde hasta el final para desbloquearlo.',
                'Desde el celular puedes gestionar tus Contactos, enviar Mensajes privados, usar la Cámara, consultar el GPS, cobrar Misiones, operar en el Banco, crear Bandas y leer Noticias.'
            ],
            ctaLabel: 'Abrir celular',
            ctaAction: () => togglePhone(true)
        },
        {
            id: 'chat',
            label: 'Chat y comandos',
            icon: helpTripleQIcon,
            title: 'Chat y comandos RP',
            paragraphs: [
                'Además de chatear normalmente en sala, puedes escribir comandos directamente en la barra blanca inferior:',
                ':me <acción> · :do <entorno> · :trabajar · :turno · :pagar <usuario> <$> · :golpear <usuario> · :esposar <usuario> · :arrestar <usuario> · :curar <usuario> · :robar [tienda|banco] · :911 <mensaje>'
            ],
            ctaLabel: 'Entendido',
            ctaAction: () => setSideModal(null)
        }
    ];

    const activeHelp = helpTopics.find(t => t.id === helpTopic) || helpTopics[0];
    const swipeFade = maxDragRef.current > 0 ? Math.max(0, 1 - (swipeX / (maxDragRef.current * 0.65))) : 1;

    return (
        <div className={ `rp-modern-root ${ isMobile ? 'is-mobile' : 'is-desktop' }` }>

            {/* ==================== AVISOS DE ESTADO CRÍTICO ==================== */}
            { (character.jailSecondsLeft > 0 || character.hospitalSecondsLeft > 0 || character.cuffed_by > 0) && (
                <div className="rp-alert-strip">
                    { character.jailSecondsLeft > 0 && (
                        <span className="rp-alert-pill is-jail">Prisión · { character.jailSecondsLeft }s ({ character.jail_reason || 'Arrestado' })</span>
                    ) }
                    { character.hospitalSecondsLeft > 0 && (
                        <span className="rp-alert-pill is-hosp">Hospital · Recuperación { character.hospitalSecondsLeft }s</span>
                    ) }
                    { character.cuffed_by > 0 && (
                        <span className="rp-alert-pill is-cuff">Estás esposado por la Policía HPD</span>
                    ) }
                </div>
            ) }

            {/* ==================== OVERLAY INMERSIVO DE COMBATE / ASALTO / POLICÍA ==================== */}
            { activeFx && (
                <div key={ activeFx.id } className={ `rp-fx-overlay is-${ activeFx.kind }` } aria-live="assertive">
                    <div className="rp-fx-banner">
                        <strong>{ activeFx.title }</strong>
                        { activeFx.detail && <span>{ activeFx.detail }</span> }
                    </div>
                </div>
            ) }

            {/* ==================== TOASTS ==================== */}
            { toasts.length > 0 && (
                <div className="rp-toast-stack">
                    { toasts.map(t => (
                        <div key={ t.id } className={ `rp-toast is-${ t.type }` }>{ t.text }</div>
                    )) }
                </div>
            ) }

            {/* ==================== CARRITO DE TIENDA FÍSICA EN SALA ==================== */}
            { shopCart.length > 0 && (
                <div className="rp-shop-cart-bar" aria-label="Carrito de tienda">
                    <FaShoppingCart style={ { color: '#4ade80' } } />
                    <span className="rp-cart-summary">
                        { shopCart.reduce((acc, it) => acc + it.qty, 0) } art. · <b>${ shopCart.reduce((acc, it) => acc + (it.price * it.qty), 0).toLocaleString() }</b>
                    </span>
                    <button type="button" className="rp-btn is-green is-xs" disabled={ busy } onClick={ handleCheckoutCart }>
                        Comprar
                    </button>
                    <button type="button" className="rp-btn is-dark is-xs" onClick={ () => setShopCart([]) } title="Vaciar carrito">
                        <FaTimes />
                    </button>
                </div>
            ) }

            {/* ==================== BOTONES SUPERIORES DERECHA (HERRAMIENTAS DE SALA + AYUDA ???) ==================== */}
            <div className="rp-top-right-tools">
                <RoleplayRoomBuilderPanel
                    isMobile={ isMobile }
                    currentRoomName={ currentLocation?.name || 'Habbten RP' }
                    onToast={ pushToast } />

                { rpVoiceUi.inRoom && rpVoiceUi.configured && (rpVoiceUi.roomEnabled || rpVoiceUi.canManage) && (
                    <button
                        type="button"
                        className={ `rp-square-btn rp-voice-btn ${ rpVoiceUi.expanded ? 'is-active' : '' } ${ rpVoiceUi.connected ? 'is-voice-connected' : '' } ${ rpVoiceUi.speaking ? 'is-voice-speaking' : '' }` }
                        title={ rpVoiceUi.connected ? (rpVoiceUi.speaking ? 'Voz RP activa (hablando)' : 'Voz RP conectada (silenciado)') : 'Chat de voz de proximidad' }
                        onClick={ () => CreateLinkEvent('habbten-voice/toggle') }>
                        <PixelMicIcon
                            size={ 28 }
                            className="rp-pixel-sprite"
                            state={ rpVoiceUi.speaking ? 'speaking' : (rpVoiceUi.connected ? 'connected' : (rpVoiceUi.roomEnabled ? 'idle' : 'muted')) }
                        />
                        { rpVoiceUi.connected && rpVoiceUi.peerCount > 0 && (
                            <span className="rp-voice-count">{ rpVoiceUi.peerCount }</span>
                        ) }
                    </button>
                ) }

                <button
                    type="button"
                    className={ `rp-square-btn ${ sideModal === 'help' ? 'is-active' : '' }` }
                    title="Ayuda y Soporte"
                    onClick={ () => openSideModal('help') }>
                    <img src={ helpTripleQIcon } alt="Ayuda" className="rp-pixel-sprite" />
                </button>
            </div>

            {/* ==================== DOCK VERTICAL IZQUIERDO (SPRITES ORIGINALES HABBO) ==================== */}
            <aside className="rp-left-dock" aria-label="Herramientas RP">
                <button
                    type="button"
                    className={ `rp-dock-btn ${ sideModal === 'shop' ? 'is-active' : '' }` }
                    title="Catálogo"
                    onClick={ () => openSideModal('shop') }>
                    <img src={ dockShopIcon } alt="Catálogo" className="rp-dock-pixel-sprite" />
                </button>
                <button
                    type="button"
                    className={ `rp-dock-btn ${ sideModal === 'inventory' ? 'is-active' : '' }` }
                    title="Inventario"
                    onClick={ () => openSideModal('inventory') }>
                    <img src={ dockInventoryIcon } alt="Inventario" className="rp-dock-pixel-sprite" />
                </button>
                <button
                    type="button"
                    className={ `rp-dock-btn is-phone ${ phoneOpen ? 'is-active' : '' }` }
                    title="Celular"
                    onClick={ () => togglePhone() }>
                    <img src="/img/rp_phone_icon_hd.png" alt="Celular" className="rp-dock-icon-hd" />
                    { (claimableMissions > 0 || requests.length > 0 || !phoneUnlocked) && <span className="rp-dock-dot" /> }
                </button>
                { Number(state?.user?.rank || 0) >= 5 && (
                    <>
                        <div className="rp-dock-staff-divider" title="Herramientas de Staff RP">STAFF</div>
                        <button
                            type="button"
                            className="rp-dock-btn is-staff-tool"
                            title="Catálogo Staff (Furnis)"
                            onClick={ () => CreateLinkEvent('catalog/toggle') }>
                            <img src={ iconCatalog } alt="Catálogo Staff" className="rp-dock-pixel-sprite" />
                        </button>
                        <button
                            type="button"
                            className="rp-dock-btn is-staff-tool"
                            title="Inventario de Furnis (Staff)"
                            onClick={ () => CreateLinkEvent('inventory/toggle') }>
                            <img src={ iconInventory } alt="Inventario de Furnis" className="rp-dock-pixel-sprite" />
                        </button>
                        <button
                            type="button"
                            className="rp-dock-btn is-staff-tool"
                            title="Crear / Gestionar Salas RP (Staff)"
                            onClick={ () => CreateLinkEvent('navigator/toggle') }>
                            <img src={ iconRooms } alt="Salas RP" className="rp-dock-pixel-sprite" />
                        </button>
                    </>
                ) }
            </aside>

            {/* ==================== HUD INFERIOR IZQUIERDA (CLIC -> MI PERFIL) + CHAT BLANCO ==================== */}
            <div className="rp-bottom-cluster">
                <div className="rp-char-hud">
                    <div
                        className="rp-char-avatar-box"
                        onClick={ () => { setViewedProfile(null); openSideModal('profile'); } }
                        title="Abrir Mi perfil">
                        <img
                            className="rp-char-head-img"
                            src={ `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(state.user.look || '') }&headonly=1&size=m&direction=3&head_direction=3` }
                            alt={ state.user.username } />
                        <span className="rp-char-lvl">{ character.rp_level }</span>
                    </div>

                    <div className="rp-char-meta">
                        <div className="rp-char-row-top">
                            <span className="rp-char-name">{ state.user.username }</span>
                            <span className="rp-cash-chip" title={ `Efectivo: $${ character.cash.toLocaleString() } · Banco: $${ character.bank.toLocaleString() }` }>
                                <FaMoneyBillWave className="rp-cash-ico" />
                                <span>${ character.cash.toLocaleString() }</span>
                            </span>
                        </div>

                        <div className="rp-stat-bar">
                            <FaHeart className="rp-bar-ico is-hp" />
                            <div className="rp-bar-track">
                                <div className="rp-bar-fill is-hp" style={ { width: `${ hpPct }%` } } />
                                <span className="rp-bar-label">{ character.hp } / { character.max_hp }</span>
                            </div>
                        </div>

                        <div className="rp-stat-bar">
                            <FaBolt className="rp-bar-ico is-en" />
                            <div className="rp-bar-track">
                                <div className="rp-bar-fill is-en" style={ { width: `${ enPct }%` } } />
                                <span className="rp-bar-label">{ character.energy } / { character.max_energy }</span>
                            </div>
                        </div>
                    </div>
                </div>

                { !isMobile ? (
                    <form className="rp-chat-pill" onSubmit={ handleChatSubmit }>
                        <input
                            ref={ chatInputRef }
                            type="text"
                            className="rp-chat-field"
                            value={ chatText }
                            onChange={ e => handleChatInputChange(e.target.value) }
                            onKeyDown={ e => {
                                e.stopPropagation();
                                if(e.key === 'Enter' || e.key === 'NumpadEnter')
                                {
                                    e.preventDefault();
                                    submitRoomChat(chatText, e.shiftKey);
                                }
                            } }
                            placeholder="Di algo o escribe :me, :do, :trabajar, :911..."
                            maxLength={ 140 } />
                        <button type="submit" style={ { display: 'none' } } aria-hidden="true" tabIndex={ -1 } />
                    </form>
                ) : (
                    <div className="rp-mobile-chat-trigger">
                        <button
                            type="button"
                            className={ `rp-mob-chat-btn ${ mobileChatOpen ? 'is-active' : '' }` }
                            onClick={ () => setMobileChatOpen(v => !v) }>
                            <FaCommentDots />
                            <span>Chat</span>
                        </button>
                    </div>
                ) }
            </div>

            { isMobile && mobileChatOpen && (
                <form className="rp-mobile-chat-float" onSubmit={ handleChatSubmit }>
                    <input
                        type="text"
                        className="rp-chat-field"
                        value={ chatText }
                        onChange={ e => handleChatInputChange(e.target.value) }
                        onKeyDown={ e => {
                            e.stopPropagation();
                            if(e.key === 'Enter' || e.key === 'NumpadEnter')
                            {
                                e.preventDefault();
                                submitRoomChat(chatText, e.shiftKey);
                            }
                        } }
                        placeholder="Escribe en sala o usa :me, :trabajar..."
                        maxLength={ 140 }
                        autoFocus />
                    <button type="submit" className="rp-btn is-green">Enviar</button>
                </form>
            ) }

            {/* ==================== HUD DE OBJETIVO SELECCIONADO (ESTILO PIXELRP) ==================== */}
            { targetHud && (
                <div className="rp-target-hud" aria-label="Jugador seleccionado">
                    <div className="rp-target-avatar-box">
                        <img
                            className="rp-char-head-img"
                            src={ `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(targetHud.figure) }&headonly=1&size=m&direction=3&head_direction=3` }
                            alt={ targetHud.name } />
                    </div>
                    <div className="rp-target-meta">
                        <div className="rp-target-top">
                            <span className="rp-target-name">{ targetHud.name }</span>
                            <div className="rp-target-ctrls">
                                <button
                                    type="button"
                                    className={ `rp-target-ico-btn ${ targetLocked ? 'is-locked' : '' }` }
                                    title={ targetLocked ? 'Desfijar objetivo' : 'Fijar objetivo' }
                                    onClick={ () => setTargetLocked(v => !v) }>
                                    { targetLocked ? <FaLock /> : <FaLockOpen /> }
                                </button>
                                <button
                                    type="button"
                                    className="rp-target-ico-btn"
                                    title="Cerrar"
                                    onClick={ () => { setTargetLocked(false); setTargetHud(null); } }>
                                    <FaTimes />
                                </button>
                            </div>
                        </div>
                        <div className="rp-target-actions">
                            <button type="button" className="rp-btn is-dark is-xs" onClick={ () => GetUserProfile(targetHud.webId) }>Perfil</button>
                            <button type="button" className="rp-btn is-red is-xs" disabled={ busy } onClick={ () => runAction('/combat/attack', { target: targetHud.name, mode: 'melee' }) }>Golpear</button>
                            { [ 'pistol_9mm', 'shotgun', 'assault_rifle', 'taser' ].includes(character.equipped_weapon) && (
                                <button type="button" className="rp-btn is-red is-xs" disabled={ busy } onClick={ () => runAction('/combat/attack', { target: targetHud.name, mode: 'shoot' }) }>
                                    { character.equipped_weapon === 'taser' ? 'Taser' : 'Disparar' }
                                </button>
                            ) }
                            { !(character.job_slug === 'police' && character.on_duty) && (
                                <button type="button" className="rp-btn is-dark is-xs" disabled={ busy } onClick={ () => runAction('/crime/rob-player', { target: targetHud.name }) }>Robar</button>
                            ) }
                            { character.job_slug === 'police' && character.on_duty === 1 && (
                                <>
                                    <button type="button" className="rp-btn is-blue is-xs" disabled={ busy } onClick={ () => runAction('/police/action', { action: 'cuff', target: targetHud.name }) }>Esposar</button>
                                    <button type="button" className="rp-btn is-blue is-xs" disabled={ busy } onClick={ () => runAction('/police/action', { action: 'arrest', target: targetHud.name }) }>Arrestar</button>
                                </>
                            ) }
                            { character.job_slug === 'medic' && character.on_duty === 1 && (
                                <button type="button" className="rp-btn is-green is-xs" disabled={ busy } onClick={ () => runAction('/medic/heal', { target: targetHud.name }) }>Curar</button>
                            ) }
                        </div>
                    </div>
                </div>
            ) }

            {/* ==================== SMARTPHONE DEL AVATAR (ARRASTRABLE) ==================== */}
            { phoneOpen && (
                <section
                    ref={ phoneDeviceRef }
                    className={ `rp-phone-device ${ isDraggingPhone ? 'is-dragging' : '' } ${ phonePos ? 'has-pos' : '' }` }
                    style={ ({
                        ...(isMobile ? { '--rp-phone-fit': phoneFit } : {}),
                        ...(phonePos ? { left: phonePos.x, top: phonePos.y, bottom: 'auto' } : {})
                    }) as CSSProperties }
                    aria-label="Celular Habbten RP">
                    <div
                        className="rp-phone-top-bezel"
                        title="Arrastra para mover el celular"
                        onPointerDown={ onPhoneDragStart }
                        onPointerMove={ onPhoneDragMove }
                        onPointerUp={ onPhoneDragEnd }
                        onPointerCancel={ onPhoneDragEnd }>
                        <span className="rp-phone-cam" />
                        <span className="rp-phone-speaker" />
                        <button type="button" className="rp-phone-close" onClick={ () => togglePhone(false) } title="Guardar celular">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="rp-phone-screen">
                        <div
                            className="rp-phone-statusbar"
                            title="Arrastra para mover el celular"
                            onPointerDown={ onPhoneDragStart }
                            onPointerMove={ onPhoneDragMove }
                            onPointerUp={ onPhoneDragEnd }
                            onPointerCancel={ onPhoneDragEnd }>
                            <span className="rp-sb-carrier">Habbten RP</span>
                            <span className="rp-sb-time">{ formatLocalTime24(nowClock) }</span>
                            <span className="rp-sb-battery" title="Batería 100%">
                                <span className="rp-sb-battery-fill" />
                            </span>
                        </div>

                        {/* PANTALLA DE CARGA AL DESBLOQUEAR / ABRIR O VOLVER DE UNA APP */}
                        { phoneSplash && (
                            <div className="rp-phone-splash">
                                <span className="rp-phone-splash-box">
                                    <img src={ phoneSplash.icon } alt="" className="rp-app-sprite" />
                                </span>
                                <span className="rp-phone-splash-title">{ phoneSplash.label }</span>
                                <div className="rp-phone-splash-bar"><span /></div>
                            </div>
                        ) }

                        {/* PANTALLA DE BLOQUEO CON SLIDE-UP REVELANDO AL INSTANTE LOS ÍCONOS DEL MENÚ */}
                        { !phoneSplash && phoneApp === 'lock' && (
                            <div className="rp-phone-lock-stage">
                                <div className="rp-phone-home is-underlay">
                                    <div className="rp-phone-home-user">{ state.user.username }</div>
                                    <div className="rp-app-grid">
                                        { phoneApps.map(app => (
                                            <div key={ app.id } className="rp-app-tile">
                                                <span className="rp-app-icon-box">
                                                    <img src={ app.icon } alt={ app.label } className="rp-app-sprite" />
                                                    { !!app.badge && app.badge > 0 && <span className="rp-app-badge">{ app.badge }</span> }
                                                </span>
                                                <span className="rp-app-label">{ app.label }</span>
                                            </div>
                                        )) }
                                    </div>
                                </div>

                                <div className={ `rp-phone-lock ${ phoneUnlocking ? 'is-unlocking' : '' }` }>
                                    <div className="rp-lock-clock-wrap">
                                        <div className="rp-lock-time">{ formatLocalTime24(nowClock) }</div>
                                        <div className="rp-lock-date">{ formatLocalDateLabel(nowClock) }</div>
                                    </div>

                                    <div
                                        className="rp-unlock-track"
                                        ref={ unlockTrackRef }
                                        onPointerDown={ onSwipeStart }
                                        onPointerMove={ onSwipeMove }
                                        onPointerUp={ onSwipeEnd }
                                        onPointerCancel={ onSwipeEnd }
                                        style={ { touchAction: 'none', cursor: isSwiping ? 'grabbing' : 'pointer', userSelect: 'none' } }>
                                        <div
                                            className={ `rp-unlock-thumb ${ isSwiping ? 'is-dragging' : '' }` }
                                            style={ { transform: `translateX(${ swipeX }px)`, pointerEvents: 'none' } }
                                            role="slider"
                                            aria-label="Desliza para desbloquear"
                                            aria-valuemin={ 0 }
                                            aria-valuemax={ 100 }
                                            aria-valuenow={ maxDragRef.current > 0 ? Math.round((swipeX / maxDragRef.current) * 100) : 0 }>
                                            <FaChevronRight />
                                        </div>
                                        <span className="rp-unlock-text" style={ { opacity: swipeFade, pointerEvents: 'none' } }>
                                            Desliza para desbloquear
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) }

                        {/* PANTALLA DE INICIO CON ÍCONOS ORIGINALES */}
                        { !phoneSplash && phoneApp === 'home' && (
                            <div className="rp-phone-home is-instant">
                                <div className="rp-phone-home-user">{ state.user.username }</div>
                                <div className="rp-app-grid">
                                    { phoneApps.map(app => (
                                        <button
                                            key={ app.id }
                                            type="button"
                                            className="rp-app-tile"
                                            onClick={ app.action }>
                                            <span className="rp-app-icon-box">
                                                <img src={ app.icon } alt={ app.label } className="rp-app-sprite" />
                                                { !!app.badge && app.badge > 0 && <span className="rp-app-badge">{ app.badge }</span> }
                                            </span>
                                            <span className="rp-app-label">{ app.label }</span>
                                        </button>
                                    )) }
                                </div>
                            </div>
                        ) }

                        {/* APP CONTACTOS DENTRO DEL CELULAR */}
                        { !phoneSplash && phoneApp === 'contacts' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button type="button" className="rp-phone-back-imgbtn" onClick={ () => navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) } title="Inicio">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Contactos</span>
                                    <button type="button" className="rp-phone-right-square" onClick={ () => { setActiveChatUserId(null); navigatePhoneApp('messages', { label: 'Mensajes', icon: phoneMessagesIcon }); } } title="Mensajes">
                                        <img src={ phoneMessagesIcon } alt="Mensajes" className="rp-mini-nav-sprite" />
                                    </button>
                                </div>

                                <div className="rp-phone-contacts-search">
                                    <div className="rp-white-search">
                                        <FaSearch className="rp-search-ico" />
                                        <input
                                            type="text"
                                            value={ contactSearch }
                                            onChange={ e => setContactSearch(e.target.value) }
                                            placeholder="Buscar contactos" />
                                    </div>
                                </div>

                                { requests.length > 0 && (
                                    <>
                                        <div className="rp-phone-sec-band">Solicitudes ({ requests.length })</div>
                                        <div className="rp-phone-contact-list" style={ { flex: 'none' } }>
                                            { requests.map(req => (
                                                <div key={ req.id } className="rp-contact-row">
                                                    <span className="rp-contact-name">{ req.name }</span>
                                                    <div className="rp-btn-row">
                                                        <button type="button" className="rp-btn is-green is-xs" onClick={ () => requestResponse && requestResponse(req.id, true) }>Aceptar</button>
                                                        <button type="button" className="rp-btn is-dark is-xs" onClick={ () => requestResponse && requestResponse(req.id, false) }>No</button>
                                                    </div>
                                                </div>
                                            )) }
                                        </div>
                                    </>
                                ) }

                                <div className="rp-phone-sec-band">Tus contactos</div>
                                <div className="rp-phone-contact-list">
                                    { allContacts.length === 0 ? (
                                        <div className="rp-phone-empty-note">
                                            Añade amigos desde el menú de un jugador.
                                        </div>
                                    ) : allContacts.map(friend => (
                                        <div key={ friend.id } className="rp-contact-row">
                                            <div className="rp-contact-left" onClick={ () => openContactChat(friend.id) }>
                                                <span className={ `rp-contact-dot ${ friend.online ? 'is-on' : '' }` } />
                                                { shouldShowContactAvatar(friend.id, friend.name, friend.figure) && (
                                                    <img
                                                        className="rp-contact-head"
                                                        src={ `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(friend.figure || '') }&headonly=1&size=s&direction=3&head_direction=3` }
                                                        alt="" />
                                                ) }
                                                <span className="rp-contact-name">{ friend.name }</span>
                                            </div>
                                            <div className="rp-btn-row">
                                                { friend.online && followFriend && shouldShowContactAvatar(friend.id, friend.name, friend.figure) && (
                                                    <button type="button" className="rp-btn is-dark is-xs" onClick={ () => followFriend(friend) }>Ir</button>
                                                ) }
                                                <button type="button" className="rp-btn is-green is-xs" onClick={ () => openContactChat(friend.id) }>Chat</button>
                                            </div>
                                        </div>
                                    )) }
                                </div>
                            </div>
                        ) }

                        {/* APP MENSAJES DENTRO DEL CELULAR */}
                        { !phoneSplash && phoneApp === 'messages' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button
                                        type="button"
                                        className="rp-phone-back-imgbtn"
                                        onClick={ () => {
                                            if(activeChatUserId !== null) setActiveChatUserId(null);
                                            else navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse });
                                        } }
                                        title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">
                                        { activeChatUserId !== null && currentPhoneThread?.participant?.name
                                            ? currentPhoneThread.participant.name
                                            : 'Mensajes' }
                                    </span>
                                    <button type="button" className="rp-phone-right-square" onClick={ () => navigatePhoneApp('contacts', { label: 'Contactos', icon: phoneContactsIcon }) } title="Contactos">
                                        <img src={ phoneContactsIcon } alt="Contactos" className="rp-mini-nav-sprite" />
                                    </button>
                                </div>

                                { activeChatUserId !== null && currentPhoneThread ? (
                                    <div className="rp-phone-thread-view">
                                        <div className="rp-phone-thread-scroll">
                                            { currentPhoneThread.groups.map((grp, gIdx) => (
                                                <div key={ gIdx } className={ `rp-msg-group ${ grp.userId === GetSessionDataManager().userId ? 'is-own' : '' }` }>
                                                    { grp.chats.map((c, cIdx) => (
                                                        c.type === MessengerThreadChat.SECURITY_NOTIFICATION ? null : (
                                                            <div key={ cIdx } className="rp-msg-bubble">{ c.message }</div>
                                                        )
                                                    )) }
                                                </div>
                                            )) }
                                        </div>
                                        <form className="rp-phone-thread-form" onSubmit={ handlePhoneMsgSend }>
                                            <input
                                                type="text"
                                                value={ phoneChatInput }
                                                onChange={ e => setPhoneChatInput(e.target.value) }
                                                placeholder="Escribe un mensaje..."
                                                maxLength={ 220 } />
                                            <button type="submit" className="rp-btn is-green is-xs">Enviar</button>
                                        </form>
                                    </div>
                                ) : visibleThreads.length > 0 ? (
                                    <div className="rp-phone-contact-list">
                                        { visibleThreads.map(th => (
                                            <div
                                                key={ th.threadId }
                                                className="rp-contact-row"
                                                onClick={ () => { if(th.participant) openContactChat(th.participant.id); } }
                                                style={ { cursor: 'pointer' } }>
                                                <div className="rp-contact-left">
                                                    { shouldShowContactAvatar(th.participant?.id, th.participant?.name, th.participant?.figure) && (
                                                        <img
                                                            className="rp-contact-head"
                                                            src={ `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(th.participant?.figure || '') }&headonly=1&size=s&direction=3&head_direction=3` }
                                                            alt="" />
                                                    ) }
                                                    <span className="rp-contact-name">{ th.participant?.name || 'Contacto' }</span>
                                                </div>
                                                { th.unreadCount > 0 && <span className="rp-tag is-pvp">{ th.unreadCount }</span> }
                                            </div>
                                        )) }
                                    </div>
                                ) : (
                                    <div className="rp-phone-msg-empty">
                                        <img src={ phoneMessagesIcon } alt="" className="rp-msg-empty-sprite" />
                                        <p>Elige un contacto para empezar a chatear.</p>
                                        <button type="button" className="rp-habbo-white-btn" onClick={ () => setPhoneApp('contacts') }>
                                            Contactos
                                        </button>
                                    </div>
                                ) }
                            </div>
                        ) }

                        {/* APP LOGROS Y MISIONES DENTRO DEL CELULAR */}
                        { !phoneSplash && phoneApp === 'achievements' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button type="button" className="rp-phone-back-imgbtn" onClick={ () => navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) } title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Logros</span>
                                    <span style={ { width: 32 } } />
                                </div>

                                <div className="rp-ach-body">
                                    <div className="rp-ach-level-box">
                                        <div className="rp-ach-level-row">
                                            <b>Nivel { character.rp_level }</b>
                                            <span>{ character.rp_xp } XP total</span>
                                        </div>
                                        <div className="rp-ach-xp-bar">
                                            <div className="rp-ach-xp-fill" style={ { width: `${ xpPct }%` } } />
                                            <span>{ character.rp_xp } / { character.xpForNextLevel } XP</span>
                                        </div>
                                    </div>

                                    <div className="rp-ach-tabs">
                                        <button
                                            type="button"
                                            className={ `rp-ach-tab-btn ${ achTab === 'quests' ? 'is-active' : '' }` }
                                            onClick={ () => setAchTab('quests') }>
                                            <span>Misiones</span>
                                            { claimableMissions > 0 && <span className="rp-ach-tab-badge">{ claimableMissions }</span> }
                                        </button>
                                        <button
                                            type="button"
                                            className={ `rp-ach-tab-btn ${ achTab === 'achievements' ? 'is-active' : '' }` }
                                            onClick={ () => setAchTab('achievements') }>
                                            <span>Logros</span>
                                        </button>
                                    </div>

                                    <div className="rp-ach-list">
                                        { achTab === 'quests' ? (
                                            (state.missions || []).map((m, idx) => (
                                                <div key={ m.slug } className={ `rp-ach-card ${ m.canClaim ? 'is-claimable' : '' }` }>
                                                    <div className="rp-ach-card-top">
                                                        <div className="rp-ach-card-ico">
                                                            <img src={ getQuestSprite(m.slug, idx) } alt="" className="rp-ach-sprite" />
                                                        </div>
                                                        <div className="rp-ach-card-meta">
                                                            <div className="rp-ach-card-title">{ m.title }</div>
                                                            <div className="rp-ach-card-xp">+{ m.rewardXp } XP{ m.rewardCash > 0 ? ` · +$${ m.rewardCash }` : '' }</div>
                                                        </div>
                                                    </div>
                                                    <p className="rp-ach-card-desc">{ m.description }</p>
                                                    <div className="rp-ach-card-foot">
                                                        <span className="rp-ach-card-prog">{ m.progress } / { m.target }</span>
                                                        { m.claimed ? (
                                                            <span className="rp-ach-card-status is-done">Completada</span>
                                                        ) : m.canClaim ? (
                                                            <button
                                                                type="button"
                                                                className="rp-ach-claim-btn"
                                                                disabled={ busy }
                                                                onClick={ () => runAction('/missions/claim', { missionSlug: m.slug }) }>
                                                                Reclamar XP
                                                            </button>
                                                        ) : (
                                                            <span className="rp-ach-card-status">En progreso</span>
                                                        ) }
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            rpAchievements.map(a => {
                                                const done = a.progress >= a.target;
                                                return (
                                                    <div key={ a.id } className={ `rp-ach-card ${ done ? 'is-claimable' : '' }` }>
                                                        <div className="rp-ach-card-top">
                                                            <div className="rp-ach-card-ico">
                                                                <img src={ a.icon } alt="" className="rp-ach-sprite" />
                                                            </div>
                                                            <div className="rp-ach-card-meta">
                                                                <div className="rp-ach-card-title">{ a.title }</div>
                                                                <div className="rp-ach-card-xp">+{ a.xp } XP</div>
                                                            </div>
                                                        </div>
                                                        <p className="rp-ach-card-desc">{ a.desc }</p>
                                                        <div className="rp-ach-card-foot">
                                                            <span className="rp-ach-card-prog">{ a.progress } / { a.target }</span>
                                                            <span className={ `rp-ach-card-status ${ done ? 'is-done' : '' }` }>
                                                                { done ? 'Desbloqueado' : 'En progreso' }
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) }
                                    </div>
                                </div>
                            </div>
                        ) }

                        {/* APP CÁMARA DENTRO DEL CELULAR (ENFOCA LO QUE ESTÁ DETRÁS DEL CELULAR) */}
                        { !phoneSplash && phoneApp === 'camera' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button type="button" className="rp-phone-back-imgbtn" onClick={ () => navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) } title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Cámara</span>
                                    <button type="button" className="rp-habbo-white-btn is-nav" onClick={ () => { setSelectedPhoto(null); navigatePhoneApp('photos', { label: 'Fotos', icon: phoneCameraIcon }); } }>
                                        Fotos
                                    </button>
                                </div>

                                <div className="rp-cam-body">
                                    <div className="rp-cam-frame-outer">
                                        <div ref={ camViewfinderRef } className="rp-cam-viewfinder">
                                            <canvas ref={ camCanvasRef } className="rp-cam-preview-canvas" width={ 240 } height={ 240 } />
                                            <div className="rp-cam-grid" aria-hidden="true">
                                                <span /><span /><span /><span />
                                            </div>
                                            { cameraFlash && <div className="rp-cam-flash" /> }
                                        </div>
                                    </div>

                                    <div className="rp-cam-room-name">{ currentLocation?.name || 'Habbten RP' }</div>

                                    <div className="rp-cam-zoom-row">
                                        <span>Zoom</span>
                                        <input
                                            type="range"
                                            min={ 1 }
                                            max={ 3 }
                                            step={ 0.25 }
                                            value={ cameraZoom }
                                            onChange={ e => setCameraZoom(parseFloat(e.target.value)) } />
                                        <span className="rp-cam-zoom-val">{ cameraZoom }×</span>
                                    </div>
                                </div>

                                <div className="rp-cam-shutter-bar">
                                    <button
                                        type="button"
                                        className="rp-cam-shutter-btn"
                                        title="Tomar foto"
                                        onClick={ handleTakePhonePhoto }>
                                        <span className="rp-cam-shutter-inner" />
                                    </button>
                                </div>
                            </div>
                        ) }

                        {/* APP FOTOS DENTRO DEL CELULAR */}
                        { !phoneSplash && phoneApp === 'photos' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button
                                        type="button"
                                        className="rp-phone-back-imgbtn"
                                        onClick={ () => selectedPhoto ? setSelectedPhoto(null) : navigatePhoneApp('camera', { label: 'Cámara', icon: phoneCameraIcon }) }
                                        title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Fotos</span>
                                    <span className="rp-photos-count">{ savedPhotos.length } / { RP_MAX_PHOTOS }</span>
                                </div>

                                { selectedPhoto ? (
                                    <div className="rp-photo-detail">
                                        <img src={ selectedPhoto.dataUrl } alt={ selectedPhoto.roomName } className="rp-photo-full" />
                                        <div className="rp-photo-meta">
                                            <b>{ selectedPhoto.roomName }</b>
                                            <span>{ selectedPhoto.takenAt }</span>
                                        </div>
                                        <div className="rp-btn-row" style={ { width: '100%' } }>
                                            <a
                                                href={ selectedPhoto.dataUrl }
                                                download={ `habbten-rp-${ selectedPhoto.id }.jpg` }
                                                className="rp-btn is-green is-sm"
                                                style={ { flex: 1, textDecoration: 'none' } }>
                                                <FaDownload /> Descargar
                                            </a>
                                            <button
                                                type="button"
                                                className="rp-btn is-red is-sm"
                                                onClick={ () => handleDeletePhoto(selectedPhoto.id) }>
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                ) : savedPhotos.length === 0 ? (
                                    <div className="rp-photos-empty">
                                        Tus fotos guardadas aparecerán aquí.
                                    </div>
                                ) : (
                                    <div className="rp-photos-grid">
                                        { savedPhotos.map(p => (
                                            <button
                                                key={ p.id }
                                                type="button"
                                                className="rp-photo-thumb"
                                                onClick={ () => setSelectedPhoto(p) }
                                                title={ `${ p.roomName } (${ p.takenAt })` }>
                                                <img src={ p.dataUrl } alt={ p.roomName } />
                                            </button>
                                        )) }
                                    </div>
                                ) }
                            </div>
                        ) }

                        {/* APP AJUSTES DENTRO DEL CELULAR (PREFERENCIAS + ZOOM + ACCESOS RP) */}
                        { !phoneSplash && phoneApp === 'settings' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button type="button" className="rp-phone-back-imgbtn" onClick={ () => navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) } title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Ajustes</span>
                                    <span style={ { width: 32 } } />
                                </div>

                                <div className="rp-app-scroll rp-settings-scroll">
                                    <div className="rp-set-user-head">
                                        <img src={ phoneSettingsIcon } alt="" className="rp-set-gear-sprite" />
                                        <b>{ state.user.username }</b>
                                    </div>

                                    <fieldset className="rp-set-prefs-box">
                                        <legend>Preferencias del cliente</legend>

                                        <label className="rp-pref-row">
                                            <span>Ventana de furni al hacer clic</span>
                                            <input
                                                type="checkbox"
                                                checked={ rpPrefs.furniPopup }
                                                onChange={ e => updateRpPrefs({ furniPopup: e.target.checked }) } />
                                        </label>

                                        <label className="rp-pref-row">
                                            <span>Resaltado al seleccionar furni</span>
                                            <input
                                                type="checkbox"
                                                checked={ rpPrefs.furniGlow }
                                                onChange={ e => updateRpPrefs({ furniGlow: e.target.checked }) } />
                                        </label>

                                        <label className="rp-pref-row">
                                            <span>Seguir a mi personaje</span>
                                            <input
                                                type="checkbox"
                                                checked={ rpPrefs.followChar }
                                                onChange={ e => updateRpPrefs({ followChar: e.target.checked }) } />
                                        </label>

                                        <div className="rp-set-divider" />

                                        <div className="rp-zoom-title">Zoom de sala</div>
                                        <div className="rp-zoom-ctrl-row">
                                            <button
                                                type="button"
                                                className="rp-zoom-sq-btn"
                                                title="Alejar"
                                                onClick={ () => updateRpPrefs({ roomZoom: rpPrefs.roomZoom - 10 }) }>
                                                <FaMinus />
                                            </button>
                                            <span className="rp-zoom-pct">{ rpPrefs.roomZoom }%</span>
                                            <button
                                                type="button"
                                                className="rp-zoom-sq-btn"
                                                title="Acercar"
                                                onClick={ () => updateRpPrefs({ roomZoom: rpPrefs.roomZoom + 10 }) }>
                                                <FaPlus />
                                            </button>
                                        </div>
                                        <div className="rp-set-auto-note">Se guarda automáticamente en este dispositivo.</div>
                                    </fieldset>

                                    <fieldset className="rp-set-prefs-box rp-set-security-box">
                                        <legend>Seguridad del personaje</legend>

                                        { securityLoading && <div className="rp-set-auto-note">Cargando estado de seguridad...</div> }

                                        { securityMsg && (
                                            <div className={ `rp-set-msg is-${ securityMsg.type }` }>{ securityMsg.text }</div>
                                        ) }

                                        <div className="rp-set-sec-status">
                                            <span>Correo de recuperación</span>
                                            <b>
                                                { security?.emailVerified
                                                    ? `${ security?.email } ✓`
                                                    : (security?.email ? `${ security.email } (sin verificar)` : 'No configurado') }
                                            </b>
                                        </div>

                                        { security?.pendingEmail && security.pendingEmail !== security.email && (
                                            <div className="rp-set-auto-note">Pendiente de confirmar: { security.pendingEmail }</div>
                                        ) }

                                        <label className="rp-set-field-label" htmlFor="rp-security-email">Correo electrónico</label>
                                        <input
                                            id="rp-security-email"
                                            className="rp-set-input"
                                            type="email"
                                            autoComplete="email"
                                            maxLength={ 255 }
                                            placeholder="tu@correo.com"
                                            value={ securityEmail }
                                            onChange={ e => setSecurityEmail(e.target.value) } />

                                        <label className="rp-set-field-label" htmlFor="rp-security-password">Contraseña actual</label>
                                        <input
                                            id="rp-security-password"
                                            className="rp-set-input"
                                            type="password"
                                            autoComplete="current-password"
                                            placeholder="Contraseña actual"
                                            value={ securityPassword }
                                            onChange={ e => setSecurityPassword(e.target.value) } />

                                        <button
                                            type="button"
                                            className="rp-phone-menu-btn"
                                            disabled={ securityBusy }
                                            onClick={ handleSecurityEmail }>
                                            Verificar correo
                                        </button>

                                        <div className="rp-set-divider" />

                                        <div className="rp-set-sec-status">
                                            <span>Autenticación en dos pasos (2FA)</span>
                                            <b>{ security?.mfaEnabled ? 'Activado' : 'Desactivado' }</b>
                                        </div>

                                        { !security?.mfaEnabled && !securitySetup && (
                                            <button
                                                type="button"
                                                className="rp-phone-menu-btn"
                                                disabled={ securityBusy }
                                                onClick={ handleSecuritySetup2FA }>
                                                Configurar 2FA
                                            </button>
                                        ) }

                                        { securitySetup && (
                                            <>
                                                <img className="rp-set-qr" src={ securitySetup.qrDataUrl } alt="Código QR para configurar 2FA" />
                                                <div className="rp-set-auto-note">Clave manual: <code>{ securitySetup.secret }</code></div>
                                                <label className="rp-set-field-label" htmlFor="rp-security-code">Código de 6 dígitos</label>
                                                <input
                                                    id="rp-security-code"
                                                    className="rp-set-input"
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={ 6 }
                                                    placeholder="123456"
                                                    value={ securityCode }
                                                    onChange={ e => setSecurityCode(e.target.value.replace(/\D/g, '').slice(0, 6)) } />
                                                <button
                                                    type="button"
                                                    className="rp-phone-menu-btn"
                                                    disabled={ securityBusy }
                                                    onClick={ handleSecurityEnable2FA }>
                                                    Activar 2FA
                                                </button>
                                            </>
                                        ) }

                                        { security?.mfaEnabled && (
                                            <>
                                                <label className="rp-set-field-label" htmlFor="rp-security-disabled-code">Código 2FA (opcional)</label>
                                                <input
                                                    id="rp-security-disabled-code"
                                                    className="rp-set-input"
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={ 6 }
                                                    placeholder="123456"
                                                    value={ securityCode }
                                                    onChange={ e => setSecurityCode(e.target.value.replace(/\D/g, '').slice(0, 6)) } />
                                                <button
                                                    type="button"
                                                    className="rp-phone-menu-btn is-danger"
                                                    disabled={ securityBusy }
                                                    onClick={ handleSecurityDisable2FA }>
                                                    Desactivar 2FA
                                                </button>
                                            </>
                                        ) }

                                        <div className="rp-set-auto-note">
                                            El correo solo se usa para recuperar la contraseña. El 2FA se pedirá al iniciar sesión en Habbten RP.
                                        </div>
                                    </fieldset>

                                    <div className="rp-app-stack" style={ { marginTop: 10 } }>
                                        <button type="button" className="rp-phone-menu-btn" onClick={ () => CreateLinkEvent('user-settings/toggle') }>
                                            Sonido y Notificaciones
                                        </button>
                                        <button type="button" className="rp-phone-menu-btn" onClick={ () => CreateLinkEvent('avatar-editor/toggle') }>
                                            Cambiar Ropa / Aspecto
                                        </button>
                                        <button type="button" className="rp-phone-menu-btn" onClick={ () => { setCmdFilter(''); openSideModal('commands'); } }>
                                            Lista de Comandos (:comandos)
                                        </button>
                                        <button type="button" className="rp-phone-menu-btn" onClick={ () => navigateParent('/rp') }>
                                            Inicio de Habbten RP
                                        </button>
                                        <button type="button" className="rp-phone-menu-btn" onClick={ () => navigateParent('/') }>
                                            Entra a Habbten
                                        </button>
                                        <button type="button" className="rp-signout-white-btn" onClick={ () => navigateParent('/rp/logout') }>
                                            Cerrar sesión
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) }

                        {/* APP GRANJA / AGRICULTURA DENTRO DEL CELULAR */}
                        { !phoneSplash && phoneApp === 'farming' && (() => {
                            const canFarmHere = Boolean(farmingData?.canFarmHere) || character.current_location === 'plaza_central';
                            return (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button type="button" className="rp-phone-back-imgbtn" onClick={ () => navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) } title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Granja</span>
                                    <span className="rp-photos-count">
                                        { (farmingData?.plots || []).length } / { farmingData?.maxPlots ?? (3 + Number(character.stat_farming || 0)) }
                                    </span>
                                </div>

                                <div className="rp-app-scroll">
                                    <div className="rp-app-stack">
                                        <div className={ `rp-phone-card ${ canFarmHere ? 'is-highlight' : '' }` }>
                                            <div className="rp-pc-top">
                                                <b>{ canFarmHere ? 'Zona de Cultivo Activa' : 'Requiere estar en zona de cultivo' }</b>
                                                <span className="rp-tag is-safe">Agr. { character.stat_farming || 0 }/10</span>
                                            </div>
                                            { canFarmHere ? (
                                                <>
                                                    <span className="rp-pc-desc">Estás en zona apta. Elige una semilla o usa los comandos :plantar y :cosechar en la sala.</span>
                                                    <select
                                                        className="rp-p-input"
                                                        value={ selectedCropSlug }
                                                        onChange={ e => setSelectedCropSlug(e.target.value) }>
                                                        { (farmingData?.crops || [
                                                            { slug: 'wheat', name: 'Trigo Dorado', seedPrice: 15, sellPrice: 45, growSec: 30 },
                                                            { slug: 'tomato', name: 'Tomate Urbano', seedPrice: 35, sellPrice: 95, growSec: 55 },
                                                            { slug: 'coffee_bean', name: 'Grano de Café', seedPrice: 70, sellPrice: 185, growSec: 90 },
                                                            { slug: 'strawberry', name: 'Fresa Dulce', seedPrice: 110, sellPrice: 290, growSec: 120 },
                                                            { slug: 'golden_melon', name: 'Melón Dorado', seedPrice: 220, sellPrice: 580, growSec: 180 }
                                                        ]).map((c: any) => (
                                                            <option key={ c.slug } value={ c.slug }>
                                                                { c.name } (${ c.seedPrice } → ${ c.sellPrice } · { c.growSec }s)
                                                            </option>
                                                        )) }
                                                    </select>
                                                    <div className="rp-btn-row" style={ { marginTop: 4 } }>
                                                        <button
                                                            type="button"
                                                            className="rp-btn is-green is-sm"
                                                            style={ { flex: 1 } }
                                                            disabled={ busy }
                                                            onClick={ () => runAction('/farming/plant', { cropSlug: selectedCropSlug }, r => { if(r?.farming) setFarmingData(r.farming); }) }>
                                                            Plantar (:plantar)
                                                        </button>
                                                        { (farmingData?.plots || []).some((p: any) => p.ready) && (
                                                            <button
                                                                type="button"
                                                                className="rp-btn is-gold is-sm"
                                                                disabled={ busy }
                                                                onClick={ () => runAction('/farming/harvest', {}, r => { if(r?.farming) setFarmingData(r.farming); }) }>
                                                                Cosechar todo
                                                            </button>
                                                        ) }
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="rp-pc-desc">
                                                        No puedes plantar ni cosechar a distancia desde el celular. Ve a los Jardines de Plaza Central o a tu Casa RP y usa :plantar o :cosechar.
                                                    </span>
                                                    <div className="rp-btn-row" style={ { marginTop: 4 } }>
                                                        <button
                                                            type="button"
                                                            className="rp-btn is-blue is-sm"
                                                            style={ { flex: 1 } }
                                                            disabled={ busy }
                                                            onClick={ () => handleTravel('plaza_central', false) }>
                                                            Ir a Jardines
                                                        </button>
                                                        { Number(character.home_room_id || 0) > 0 && (
                                                            <button
                                                                type="button"
                                                                className="rp-btn is-green is-sm"
                                                                style={ { flex: 1 } }
                                                                disabled={ busy }
                                                                onClick={ () => { CreateRoomSession(Number(character.home_room_id)); togglePhone(false); } }>
                                                                Ir a mi Casa
                                                            </button>
                                                        ) }
                                                    </div>
                                                </>
                                            ) }
                                        </div>

                                        <div className="rp-app-sec-title">Monitor de parcelas</div>
                                        { (farmingData?.plots || []).length === 0 ? (
                                            <div className="rp-phone-card">
                                                <span className="rp-pc-desc">No tienes cultivos activos. Acude a los Jardines de Plaza Central o a tu Casa RP para sembrar.</span>
                                            </div>
                                        ) : (farmingData?.plots || []).map((plot: any) => (
                                            <div key={ plot.slot_index } className={ `rp-phone-card ${ plot.ready ? 'is-highlight' : '' }` }>
                                                <div className="rp-pc-top">
                                                    <b>Parcela #{ plot.slot_index + 1 } · { plot.crop_name }</b>
                                                    <span className="rp-pc-cash">+${ plot.sell_price }</span>
                                                </div>
                                                <div className="rp-pc-foot">
                                                    <span className="rp-pc-muted">
                                                        { plot.ready ? '¡Lista para cosechar en sala!' : `Creciendo... ${ plot.secondsLeft }s` }
                                                    </span>
                                                    { plot.ready && canFarmHere && (
                                                        <button
                                                            type="button"
                                                            className="rp-btn is-green is-xs"
                                                            disabled={ busy }
                                                            onClick={ () => runAction('/farming/harvest', { slotIndex: plot.slot_index }, r => { if(r?.farming) setFarmingData(r.farming); }) }>
                                                            Cosechar
                                                        </button>
                                                    ) }
                                                </div>
                                            </div>
                                        )) }
                                    </div>
                                </div>
                            </div>
                            );
                        })() }

                        {/* APP PESCA DENTRO DEL CELULAR */}
                        { !phoneSplash && phoneApp === 'fishing' && (() => {
                            const atHarbor = character.current_location === 'harbor_beach';
                            return (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button type="button" className="rp-phone-back-imgbtn" onClick={ () => navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) } title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">Pesca</span>
                                    <span className="rp-photos-count">Nv.{ character.stat_fishing || 0 }/10</span>
                                </div>

                                <div className="rp-app-scroll">
                                    <div className="rp-app-stack">
                                        <div className={ `rp-phone-card ${ atHarbor ? 'is-highlight' : '' }` }>
                                            <div className="rp-pc-top">
                                                <b>{ atHarbor ? 'Muelle & Playa Habbten' : 'Requiere estar en el Muelle' }</b>
                                                <span className="rp-tag is-safe">-6 ⚡</span>
                                            </div>
                                            <span className="rp-pc-desc">
                                                { atHarbor
                                                    ? 'Estás en el Muelle & Playa. Lanza la caña aquí o escribe :pescar en el chat de la sala.'
                                                    : 'Para pescar debes desplazarte físicamente al Muelle & Playa Habbten y escribir :pescar allí.' }
                                            </span>
                                            <div className="rp-btn-row" style={ { marginTop: 4 } }>
                                                { atHarbor ? (
                                                    <button
                                                        type="button"
                                                        className="rp-btn is-green is-sm"
                                                        style={ { flex: 1 } }
                                                        disabled={ busy }
                                                        onClick={ () => runAction('/fishing/cast', {}, r => { if(r?.fishing) setFishingData(r.fishing); }) }>
                                                        Lanzar caña (:pescar)
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="rp-btn is-blue is-sm"
                                                        style={ { flex: 1 } }
                                                        disabled={ busy }
                                                        onClick={ () => handleTravel('harbor_beach', false) }>
                                                        Ir al Muelle & Playa
                                                    </button>
                                                ) }
                                            </div>
                                        </div>

                                        <div className="rp-bank-summary">
                                            <div><span>Capturas</span><b className="is-bank">{ fishingData?.totalCatches || 0 }</b></div>
                                            <div><span>Ganado</span><b className="is-cash">${ Number(fishingData?.totalEarned || 0).toLocaleString() }</b></div>
                                        </div>

                                        <div className="rp-app-sec-title">Bitácora de capturas</div>
                                        { (fishingData?.recent || []).length === 0 ? (
                                            <div className="rp-phone-card">
                                                <span className="rp-pc-desc">Aún no registras capturas. Viaja al Muelle & Playa y usa :pescar.</span>
                                            </div>
                                        ) : (fishingData?.recent || []).map((f: any) => (
                                            <div key={ f.id } className="rp-phone-card is-compact">
                                                <div className="rp-pc-top">
                                                    <b>{ f.fish_name }</b>
                                                    <span className="rp-pc-cash">+${ f.value_cash }</span>
                                                </div>
                                                <span className="rp-pc-muted">{ f.weight_kg } kg · { f.rarity }</span>
                                            </div>
                                        )) }
                                    </div>
                                </div>
                            </div>
                            );
                        })() }

                        {/* RESTO DE APPS INTERNAS DEL CELULAR */}
                        { !phoneSplash && phoneApp !== 'lock' && phoneApp !== 'home' && phoneApp !== 'contacts' && phoneApp !== 'messages' && phoneApp !== 'achievements' && phoneApp !== 'camera' && phoneApp !== 'photos' && phoneApp !== 'settings' && phoneApp !== 'farming' && phoneApp !== 'fishing' && (
                            <div className="rp-phone-appview rp-phone-solid-bg">
                                <div className="rp-phone-top-nav">
                                    <button
                                        type="button"
                                        className="rp-phone-back-imgbtn"
                                        onClick={ () => selectedArticle ? setSelectedArticle(null) : navigatePhoneApp('home', { label: 'Inicio', icon: iconHouse }) }
                                        title="Volver">
                                        <img src={ phoneBackBtnIcon } alt="Volver" className="rp-back-btn-sprite" />
                                    </button>
                                    <span className="rp-phone-top-title">{ phoneAppTitle[phoneApp] }</span>
                                    <span style={ { width: 32 } } />
                                </div>

                                <div className="rp-app-scroll">
                                    { phoneApp === 'news' && (
                                        selectedArticle ? (
                                            <div className="rp-news-reader">
                                                <div
                                                    className="rp-news-reader-hero"
                                                    style={ { backgroundImage: `url('${ selectedArticle.image || selectedArticle.images || '/img/rp_city_banner_hd.jpg' }')` } } />
                                                <h4>{ selectedArticle.title }</h4>
                                                <p>{ String(selectedArticle.full_story || selectedArticle.short_story || '').replace(/<[^>]+>/g, '') }</p>
                                            </div>
                                        ) : (
                                            <div className="rp-app-stack">
                                                <div className="rp-app-sec-title">Últimas Noticias</div>
                                                { newsData.articles.length === 0 ? (
                                                    <div className="rp-phone-card">
                                                        <b>Habbten RP</b>
                                                        <span className="rp-pc-desc">Recorre los 10 distritos, postúlate a empleos y conquista territorios.</span>
                                                    </div>
                                                ) : newsData.articles.map(art => (
                                                    <div
                                                        key={ art.id }
                                                        className="rp-phone-news-banner"
                                                        style={ { backgroundImage: `url('${ art.image || art.images || '/img/rp_city_night_hd.jpg' }')` } }
                                                        onClick={ () => setSelectedArticle(art) }>
                                                        <span>{ art.title }</span>
                                                    </div>
                                                )) }

                                                <div className="rp-app-sec-title" style={ { marginTop: 6 } }>Sucesos recientes</div>
                                                { (newsData.events.length > 0 ? newsData.events : state.recentEvents || []).slice(0, 8).map(ev => (
                                                    <div key={ ev.id } className="rp-phone-card is-compact">
                                                        <span>{ ev.message }</span>
                                                    </div>
                                                )) }
                                            </div>
                                        )
                                    ) }

                                    { phoneApp === 'map' && (() => {
                                        const activeId = liveRoomId || Number(GetRoomSession()?.roomId || 0);
                                        const homeRoomId = Number(character.home_room_id || 0);
                                        const inHomeRoom = (homeRoomId > 0) && (activeId > 0 ? activeId === homeRoomId : character.current_location === 'home');
                                        return (
                                        <div className="rp-app-stack">
                                            { homeRoomId > 0 && (
                                                <div className={ `rp-phone-card ${ inHomeRoom ? 'is-highlight' : '' }` }>
                                                    <div className="rp-pc-top">
                                                        <b>Mi Sala (Recibidor)</b>
                                                        <span className="rp-tag is-safe">PERSONAL</span>
                                                    </div>
                                                    <span className="rp-pc-desc">Tu sala privada de inicio en Habbten RP.</span>
                                                    <div className="rp-pc-foot">
                                                        <span className="rp-pc-muted">Sala #{ homeRoomId }</span>
                                                        { inHomeRoom ? (
                                                            <span className="rp-tag is-safe">Aquí</span>
                                                        ) : (
                                                            <button type="button" className="rp-btn is-dark is-xs" disabled={ busy } onClick={ () => handleTravel('home', false) }>
                                                                Ir
                                                            </button>
                                                        ) }
                                                    </div>
                                                </div>
                                            ) }
                                            { state.locations.map(loc => {
                                                const here = activeId > 0
                                                    ? (Number(loc.room_id) > 0 && Number(loc.room_id) === activeId)
                                                    : (loc.slug === character.current_location);
                                                return (
                                                    <div key={ loc.slug } className={ `rp-phone-card ${ here ? 'is-highlight' : '' }` }>
                                                        <div className="rp-pc-top">
                                                            <b>{ loc.name }</b>
                                                            <span className={ `rp-tag ${ loc.is_safe_zone ? 'is-safe' : 'is-pvp' }` }>
                                                                { loc.is_safe_zone ? 'SEGURA' : 'PVP' }
                                                            </span>
                                                        </div>
                                                        <span className="rp-pc-desc">{ loc.description }</span>
                                                        <div className="rp-pc-foot">
                                                            <span className="rp-pc-muted">{ loc.online_users || 0 } en sala</span>
                                                            { here ? (
                                                                <span className="rp-tag is-safe">Aquí</span>
                                                            ) : (
                                                                <div className="rp-btn-row">
                                                                    <button type="button" className="rp-btn is-dark is-xs" disabled={ busy } onClick={ () => handleTravel(loc.slug, false) }>
                                                                        { character.active_vehicle ? 'Auto' : 'Ir' }
                                                                    </button>
                                                                    { !character.active_vehicle && (
                                                                        <button type="button" className="rp-btn is-gold is-xs" disabled={ busy } onClick={ () => handleTravel(loc.slug, true) }>
                                                                            Taxi $25
                                                                        </button>
                                                                    ) }
                                                                </div>
                                                            ) }
                                                        </div>
                                                    </div>
                                                );
                                            }) }
                                        </div>
                                        );
                                    })() }

                                    { phoneApp === 'jobs' && (() => {
                                        const workplaceSlug = job.location_slug || 'plaza_central';
                                        const workplaceLoc = state.locations.find(l => l.slug === workplaceSlug);
                                        const atWorkplace = character.current_location === workplaceSlug;
                                        const atCityHall = character.current_location === 'city_hall';
                                        return (
                                        <div className="rp-app-stack">
                                            <div className="rp-phone-card is-highlight">
                                                <div className="rp-pc-top">
                                                    <b>{ job.name } (Rango { character.job_rank })</b>
                                                    <span className="rp-tag is-safe">${ job.base_pay }/t</span>
                                                </div>
                                                <span className="rp-pc-desc">
                                                    { atWorkplace
                                                        ? 'Estás en tu sede laboral. Puedes iniciar turno o completar tareas con :trabajar y :turno.'
                                                        : `Debes acudir a ${ workplaceLoc?.name || 'tu sede laboral' } para fichar turno y trabajar (:turno, :trabajar).` }
                                                </span>
                                                <div className="rp-btn-row" style={ { marginTop: 6 } }>
                                                    { atWorkplace ? (
                                                        <>
                                                            <button type="button" className="rp-btn is-green is-sm" disabled={ busy } onClick={ () => runAction('/job/work') }>Trabajar (:trabajar)</button>
                                                            <button type="button" className="rp-btn is-dark is-sm" disabled={ busy } onClick={ () => runAction('/job/duty') }>
                                                                { character.on_duty ? 'Salir Turno' : 'Entrar Turno' }
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button type="button" className="rp-btn is-blue is-sm" style={ { flex: 1 } } disabled={ busy } onClick={ () => handleTravel(workplaceSlug, false) }>
                                                                Ir a { workplaceLoc?.name || 'Sede' }
                                                            </button>
                                                            { character.on_duty && (
                                                                <button type="button" className="rp-btn is-dark is-sm" disabled={ busy } onClick={ () => runAction('/job/duty') }>
                                                                    Salir Turno
                                                                </button>
                                                            ) }
                                                        </>
                                                    ) }
                                                </div>
                                            </div>
                                            { state.jobs.map(j => {
                                                const active = j.slug === character.job_slug;
                                                const jLocSlug = j.location_slug || 'city_hall';
                                                const canApplyHere = atCityHall || character.current_location === jLocSlug;
                                                return (
                                                    <div key={ j.slug } className="rp-phone-card">
                                                        <div className="rp-pc-top">
                                                            <b>{ j.name }</b>
                                                            <span className="rp-pc-cash">${ j.base_pay }/t</span>
                                                        </div>
                                                        <span className="rp-pc-desc">{ j.description }</span>
                                                        <div className="rp-pc-foot">
                                                            <span className="rp-pc-muted">Nv.{ j.required_level }+</span>
                                                            { active ? (
                                                                <span className="rp-tag is-safe">Actual</span>
                                                            ) : canApplyHere ? (
                                                                <button type="button" className="rp-btn is-blue is-xs" disabled={ busy } onClick={ () => runAction('/job/join', { jobSlug: j.slug }) }>
                                                                    Postularme
                                                                </button>
                                                            ) : (
                                                                <button type="button" className="rp-btn is-dark is-xs" disabled={ busy } onClick={ () => handleTravel('city_hall', false) }>
                                                                    Ir al Ayuntamiento
                                                                </button>
                                                            ) }
                                                        </div>
                                                    </div>
                                                );
                                            }) }
                                        </div>
                                        );
                                    })() }

                                    { phoneApp === 'bank' && (() => {
                                        const atBank = character.current_location === 'central_bank';
                                        const atMarket = character.current_location === 'supermarket';
                                        return (
                                        <div className="rp-app-stack">
                                            <div className="rp-bank-summary">
                                                <div><span>Efectivo</span><b className="is-cash">${ character.cash.toLocaleString() }</b></div>
                                                <div><span>Banco</span><b className="is-bank">${ character.bank.toLocaleString() }</b></div>
                                            </div>

                                            <div className="rp-phone-card">
                                                <div className="rp-app-sec-title">Banca Móvil (Transferencias)</div>
                                                <input className="rp-p-input" type="number" min={ 1 } value={ bankAmount } onChange={ e => setBankAmount(e.target.value) } placeholder="Cantidad $" />
                                                <input className="rp-p-input" style={ { marginTop: 6 } } value={ bankTarget } onChange={ e => setBankTarget(e.target.value) } placeholder="Usuario destinatario" />
                                                <div className="rp-btn-row" style={ { marginTop: 6 } }>
                                                    <button type="button" className="rp-btn is-blue is-sm" style={ { flex: 1 } } disabled={ busy } onClick={ () => runAction('/bank', { action: 'transfer', amount: Number(bankAmount), targetUsername: bankTarget }) }>
                                                        Transferir desde Banco
                                                    </button>
                                                </div>
                                                <span className="rp-pc-muted" style={ { marginTop: 4, display: 'block' } }>Para entregar efectivo en mano usa :pagar usuario cantidad estando en la misma sala.</span>
                                            </div>

                                            <div className={ `rp-phone-card ${ atBank ? 'is-highlight' : '' }` }>
                                                <div className="rp-app-sec-title">Ventanilla de Efectivo</div>
                                                { atBank ? (
                                                    <div className="rp-btn-row">
                                                        <button type="button" className="rp-btn is-green is-sm" style={ { flex: 1 } } disabled={ busy } onClick={ () => runAction('/bank', { action: 'deposit', amount: Number(bankAmount) }) }>Depositar</button>
                                                        <button type="button" className="rp-btn is-blue is-sm" style={ { flex: 1 } } disabled={ busy } onClick={ () => runAction('/bank', { action: 'withdraw', amount: Number(bankAmount) }) }>Retirar</button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <span className="rp-pc-desc">Depositar o retirar billetes físicos requiere acudir a la ventanilla del Banco Central.</span>
                                                        <div className="rp-btn-row" style={ { marginTop: 4 } }>
                                                            <button type="button" className="rp-btn is-blue is-sm" style={ { flex: 1 } } disabled={ busy } onClick={ () => handleTravel('central_bank', false) }>
                                                                Ir al Banco Central
                                                            </button>
                                                        </div>
                                                    </>
                                                ) }
                                            </div>

                                            { (atMarket || atBank) && (
                                                <div className="rp-phone-card">
                                                    <div className="rp-app-sec-title">Atraco en Sala (Alerta 911)</div>
                                                    <div className="rp-btn-row">
                                                        { atMarket && (
                                                            <button type="button" className="rp-btn is-red is-xs" style={ { flex: 1 } } disabled={ busy } onClick={ () => runAction('/crime/heist', { target: 'supermarket' }) }>Atracar 24/7 (:robar tienda)</button>
                                                        ) }
                                                        { atBank && (
                                                            <button type="button" className="rp-btn is-red is-xs" style={ { flex: 1 } } disabled={ busy } onClick={ () => runAction('/crime/heist', { target: 'bank' }) }>Atracar Banco (:robar banco)</button>
                                                        ) }
                                                    </div>
                                                </div>
                                            ) }

                                            <div className="rp-app-sec-title">Propiedades</div>
                                            { state.properties.map(p => (
                                                <div key={ p.slug } className="rp-phone-card">
                                                    <div className="rp-pc-top">
                                                        <b>{ p.name }</b>
                                                        <span className="rp-pc-cash">${ p.price.toLocaleString() }</span>
                                                    </div>
                                                    <div className="rp-pc-foot">
                                                        <span className="rp-pc-muted">{ p.owner_name ? `Dueño: ${ p.owner_name }` : 'Disponible' }</span>
                                                        { p.owner_id === 0 && (
                                                            <button type="button" className="rp-btn is-green is-xs" disabled={ busy } onClick={ () => runAction('/property/buy', { propSlug: p.slug }) }>Comprar</button>
                                                        ) }
                                                    </div>
                                                </div>
                                            )) }
                                        </div>
                                        );
                                    })() }

                                    { phoneApp === 'gangs' && (
                                        <div className="rp-app-stack">
                                            { state.gang ? (
                                                <div className="rp-phone-card is-highlight">
                                                    <div className="rp-pc-top">
                                                        <b>[{ state.gang.tag }] { state.gang.name }</b>
                                                        <button type="button" className="rp-btn is-red is-xs" disabled={ busy } onClick={ () => runAction('/gang/leave') }>Salir</button>
                                                    </div>
                                                    <span className="rp-pc-desc">{ state.gang.motto }</span>
                                                    <span className="rp-pc-muted">{ state.gang.member_count } miembros · { state.gang.kills } KO · ${ state.gang.bank_balance.toLocaleString() }</span>
                                                </div>
                                            ) : (
                                                <div className="rp-phone-card">
                                                    <div className="rp-app-sec-title">Fundar Banda ($2,500)</div>
                                                    <input className="rp-p-input" placeholder="Nombre de banda" value={ gangForm.name } onChange={ e => setGangForm({ ...gangForm, name: e.target.value }) } />
                                                    <input className="rp-p-input" placeholder="TAG (ej: SUR)" maxLength={ 6 } value={ gangForm.tag } onChange={ e => setGangForm({ ...gangForm, tag: e.target.value }) } />
                                                    <button type="button" className="rp-btn is-red is-sm" disabled={ busy } onClick={ () => runAction('/gang/create', gangForm, () => rpGetGangs().then(r => r?.success && setGangsList(r.gangs || []))) }>
                                                        Fundar Banda
                                                    </button>
                                                </div>
                                            ) }

                                            <div className="rp-app-sec-title">Territorios</div>
                                            { state.turfs.map(t => (
                                                <div key={ t.slug } className="rp-phone-card">
                                                    <div className="rp-pc-top">
                                                        <b>{ t.name }</b>
                                                        <span className="rp-pc-cash">+${ t.income_per_cycle }</span>
                                                    </div>
                                                    <div className="rp-pc-foot">
                                                        <span className="rp-pc-muted">{ t.owner_gang_tag ? `[${ t.owner_gang_tag }] ${ t.owner_gang_name }` : 'Sin dueño' }</span>
                                                        { state.gang && (
                                                            <button type="button" className="rp-btn is-red is-xs" disabled={ busy } onClick={ () => runAction('/turf/capture', { turfSlug: t.slug }) }>Conquistar</button>
                                                        ) }
                                                    </div>
                                                </div>
                                            )) }

                                            { !state.gang && gangsList.length > 0 && (
                                                <>
                                                    <div className="rp-app-sec-title">Unirse a una Banda</div>
                                                    { gangsList.map(g => (
                                                        <div key={ g.id } className="rp-phone-card">
                                                            <div className="rp-pc-top">
                                                                <b>[{ g.tag }] { g.name }</b>
                                                                <button type="button" className="rp-btn is-blue is-xs" disabled={ busy } onClick={ () => runAction('/gang/join', { gangId: g.id }) }>Unirme</button>
                                                            </div>
                                                        </div>
                                                    )) }
                                                </>
                                            ) }
                                        </div>
                                    ) }

                                    { phoneApp === 'actions' && (
                                        <div className="rp-app-stack">
                                            <div className="rp-phone-card">
                                                <div className="rp-app-sec-title">Emergencia 911</div>
                                                <input className="rp-p-input" value={ call911Msg } onChange={ e => setCall911Msg(e.target.value) } placeholder="Describe la emergencia..." />
                                                <div className="rp-btn-row">
                                                    <button type="button" className="rp-btn is-blue is-sm" disabled={ busy } onClick={ () => runAction('/911', { service: 'police', message: call911Msg }, () => setCall911Msg('')) }>
                                                        Policía
                                                    </button>
                                                    <button type="button" className="rp-btn is-green is-sm" disabled={ busy } onClick={ () => runAction('/911', { service: 'medic', message: call911Msg }, () => setCall911Msg('')) }>
                                                        Médicos
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="rp-phone-card">
                                                <div className="rp-app-sec-title">Actividades en Sala (GPS)</div>
                                                <span className="rp-pc-desc">
                                                    Las acciones físicas (golpear, curar, esposar, arrestar, entrenar, pescar o plantar) se realizan directamente en la sala correspondiente haciendo clic en el jugador o con comandos en el chat (:golpear, :curar, :esposar, :arrestar, :entrenar, :pescar, :plantar).
                                                </span>
                                                <div className="rp-btn-grid2" style={ { marginTop: 6 } }>
                                                    <button type="button" className="rp-btn is-blue is-xs" disabled={ busy } onClick={ () => handleTravel('police_hq', false) }>Comisaría HPD</button>
                                                    <button type="button" className="rp-btn is-green is-xs" disabled={ busy } onClick={ () => handleTravel('hospital', false) }>Hospital Central</button>
                                                    <button type="button" className="rp-btn is-dark is-xs" disabled={ busy } onClick={ () => handleTravel('gym', false) }>Gimnasio & Dojo</button>
                                                    <button type="button" className="rp-btn is-red is-xs" disabled={ busy } onClick={ () => handleTravel('south_alley', false) }>Callejón Sur</button>
                                                </div>
                                            </div>
                                        </div>
                                    ) }

                                    { phoneApp === 'rankings' && (
                                        <div className="rp-app-stack">
                                            <div className="rp-app-sec-title">Top Millonarios</div>
                                            { (rankings?.richest || []).slice(0, 6).map((r: any, i: number) => (
                                                <div key={ r.user_id } className="rp-rank-line">
                                                    <span>#{ i + 1 } { r.username }</span>
                                                    <b className="is-cash">${ Number(r.net_worth || 0).toLocaleString() }</b>
                                                </div>
                                            )) }
                                            <div className="rp-app-sec-title" style={ { marginTop: 8 } }>Top Combate</div>
                                            { (rankings?.fighters || []).slice(0, 6).map((f: any, i: number) => (
                                                <div key={ f.user_id } className="rp-rank-line">
                                                    <span>#{ i + 1 } { f.username }</span>
                                                    <b>{ f.kills } KO</b>
                                                </div>
                                            )) }
                                        </div>
                                    ) }

                                </div>
                            </div>
                        ) }
                    </div>

                    <div className="rp-phone-bottom-bezel">
                        <button
                            type="button"
                            className="rp-phone-home-btn"
                            title="Inicio del celular"
                            onClick={ () => { setSelectedArticle(null); setActiveChatUserId(null); setPhoneApp(phoneUnlocked ? 'home' : 'lock'); } } />
                    </div>
                </section>
            ) }

            {/* ==================== CATÁLOGO / TIENDA (3 COLUMNAS) ==================== */}
            { sideModal === 'shop' && (
                <section className="rp-catalog-win" aria-label="Catálogo">
                    <div className="rp-win-header">
                        <span className="rp-win-title">Catálogo</span>
                        <button type="button" className="rp-habbo-close-btn" onClick={ () => setSideModal(null) } title="Cerrar">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="rp-catalog-body">
                        <div className="rp-cat-sidebar">
                            <div className="rp-white-search">
                                <FaSearch className="rp-search-ico" />
                                <input
                                    type="text"
                                    value={ shopSearch }
                                    onChange={ e => setShopSearch(e.target.value) }
                                    placeholder="Buscar" />
                            </div>

                            <div className="rp-cat-navlist">
                                { SHOP_CATEGORIES.map(cat => (
                                    <button
                                        key={ cat.id }
                                        type="button"
                                        className={ `rp-cat-navitem ${ shopCategory === cat.id ? 'is-active' : '' }` }
                                        onClick={ () => { setShopCategory(cat.id); setSelectedShopSlug(''); setShopQty(1); } }>
                                        <img src={ cat.icon } alt="" className="rp-cat-sprite" />
                                        <span>{ cat.label }</span>
                                    </button>
                                )) }
                            </div>
                        </div>

                        <div className="rp-cat-center">
                            <div className="rp-cat-banner" style={ { backgroundImage: `url('${ activeShopMeta.banner }')` } }>
                                <span>{ activeShopMeta.label }</span>
                            </div>

                            <div className="rp-cat-grid">
                                { filteredShop.map(item => {
                                    const active = selectedShopItem?.slug === item.slug;
                                    return (
                                        <button
                                            key={ item.slug }
                                            type="button"
                                            className={ `rp-cat-slot ${ active ? 'is-selected' : '' }` }
                                            onClick={ () => { setSelectedShopSlug(item.slug || ''); setShopQty(1); } }
                                            title={ item.name }>
                                            <img
                                                src={ getItemSpriteIcon(item.slug || '', shopCategory === 'gym' ? 'gym' : item.category) }
                                                alt={ item.name }
                                                className="rp-slot-sprite" />
                                            <span className="rp-slot-price">${ item.price }</span>
                                        </button>
                                    );
                                }) }
                            </div>
                        </div>

                        <div className="rp-cat-detail">
                            { selectedShopItem ? (
                                <>
                                    <div className="rp-detail-name">{ selectedShopItem.name }</div>
                                    <div className="rp-detail-preview">
                                        <img
                                            src={ getItemSpriteIcon(selectedShopItem.slug || '', shopCategory === 'gym' ? 'gym' : selectedShopItem.category) }
                                            alt={ selectedShopItem.name }
                                            className="rp-detail-sprite" />
                                    </div>
                                    <p className="rp-detail-desc">{ selectedShopItem.description }</p>

                                    <div className="rp-detail-divider" />

                                    <div className="rp-detail-pricing">
                                        <div className="rp-detail-total">${ (selectedShopItem.price * (shopCategory === 'gym' ? 1 : Math.max(1, shopQty))).toLocaleString() }</div>
                                        <div className="rp-detail-sub">${ selectedShopItem.price.toLocaleString() } c/u</div>
                                        <div className="rp-detail-sub">Saldo ${ character.cash.toLocaleString() }</div>
                                    </div>

                                    { shopCategory !== 'gym' && (
                                        <div className="rp-detail-qty-row">
                                            <span>Cantidad</span>
                                            <input
                                                type="number"
                                                min={ 1 }
                                                max={ 20 }
                                                value={ shopQty }
                                                onChange={ e => setShopQty(Math.max(1, Math.min(20, Number(e.target.value) || 1))) } />
                                        </div>
                                    ) }

                                    <button
                                        type="button"
                                        className="rp-catalog-buy-btn"
                                        disabled={ busy }
                                        onClick={ handleShopBuy }>
                                        { shopCategory === 'gym' ? 'Entrenar' : 'Comprar' }
                                    </button>
                                </>
                            ) : (
                                <div className="rp-detail-empty">No hay artículos en esta categoría.</div>
                            ) }
                        </div>
                    </div>
                </section>
            ) }

            {/* ==================== INVENTARIO (3 COLUMNAS) ==================== */}
            { sideModal === 'inventory' && (
                <section className="rp-inventory-win" aria-label="Inventario">
                    <div className="rp-win-header">
                        <span className="rp-win-title">Inventario</span>
                        <button type="button" className="rp-habbo-close-btn" onClick={ () => setSideModal(null) } title="Cerrar">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="rp-inventory-body">
                        <div className="rp-inv-sidebar">
                            { INV_CATEGORIES.map(cat => (
                                <button
                                    key={ cat.id }
                                    type="button"
                                    className={ `rp-cat-navitem ${ invCategory === cat.id ? 'is-active' : '' }` }
                                    onClick={ () => { setInvCategory(cat.id); setSelectedInvSlug(''); } }>
                                    <img src={ cat.icon } alt="" className="rp-cat-sprite" />
                                    <span>{ cat.label }</span>
                                </button>
                            )) }
                            <button
                                type="button"
                                className="rp-cat-navitem is-furni-shortcut"
                                title="Abrir tu inventario de muebles para decorar tu casa o propiedad"
                                onClick={ () => { setSideModal(null); CreateLinkEvent('inventory/toggle'); } }>
                                <img src={ iconInventory } alt="" className="rp-cat-sprite" />
                                <span>Mis Muebles (Sala)</span>
                            </button>
                        </div>

                        <div className="rp-inv-center">
                            <div className="rp-white-search">
                                <FaSearch className="rp-search-ico" />
                                <input
                                    type="text"
                                    value={ invSearch }
                                    onChange={ e => setInvSearch(e.target.value) }
                                    placeholder="Buscar en inventario" />
                            </div>
                            <div className="rp-inv-count">
                                { filteredInv.reduce((acc, it) => acc + Number(it.quantity || 1), 0) } objetos guardados
                            </div>

                            <div className="rp-cat-grid">
                                { filteredInv.map(item => {
                                    const slug = item.item_slug || item.slug || '';
                                    const active = (selectedInvItem?.item_slug || selectedInvItem?.slug) === slug;
                                    return (
                                        <button
                                            key={ slug }
                                            type="button"
                                            className={ `rp-cat-slot ${ active ? 'is-selected' : '' }` }
                                            onClick={ () => setSelectedInvSlug(slug) }
                                            title={ item.name }>
                                            <img src={ getItemSpriteIcon(item.item_slug || item.slug || '', item.category) } alt={ item.name } className="rp-slot-sprite" />
                                            <span className="rp-slot-price">×{ item.quantity || 1 }</span>
                                        </button>
                                    );
                                }) }
                            </div>
                        </div>

                        <div className="rp-inv-detail">
                            { selectedInvItem ? (
                                <>
                                    <div className="rp-detail-name">{ selectedInvItem.name }</div>
                                    <div className="rp-detail-preview">
                                        <img src={ getItemSpriteIcon(selectedInvItem.item_slug || selectedInvItem.slug || '', selectedInvItem.category) } alt={ selectedInvItem.name } className="rp-detail-sprite" />
                                    </div>
                                    <p className="rp-detail-desc">{ selectedInvItem.description }</p>
                                    <div className="rp-inv-actions">
                                        { (() =>
                                        {
                                            const selSlug = selectedInvItem.item_slug || selectedInvItem.slug || '';
                                            const isActiveVehicle = selectedInvItem.category === 'vehicle' && character.active_vehicle === selSlug;
                                            const isEquippedWeapon = selectedInvItem.category === 'weapon' && character.equipped_weapon === selSlug;
                                            const btnLabel = selectedInvItem.category === 'vehicle'
                                                ? (isActiveVehicle ? 'Estacionar' : 'Conducir')
                                                : selectedInvItem.category === 'weapon'
                                                    ? (isEquippedWeapon ? 'Equipada' : 'Equipar')
                                                    : 'Usar';
                                            return (
                                                <button
                                                    type="button"
                                                    className={ `rp-inv-btn ${ isActiveVehicle ? 'is-cancel' : 'is-use' }` }
                                                    disabled={ busy || isEquippedWeapon }
                                                    onClick={ () => runAction('/inventory/use', { itemSlug: selSlug }) }>
                                                    { btnLabel }
                                                </button>
                                            );
                                        })() }
                                        <button
                                            type="button"
                                            className="rp-inv-btn is-cancel"
                                            onClick={ () => setSideModal(null) }>
                                            Cerrar
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="rp-detail-name">Tu inventario está vacío</div>
                                    <div className="rp-inv-actions">
                                        <button type="button" className="rp-inv-btn is-use" disabled>Usar</button>
                                        <button type="button" className="rp-inv-btn is-cancel" disabled>Cerrar</button>
                                    </div>
                                </>
                            ) }
                        </div>
                    </div>
                </section>
            ) }

            {/* ==================== AYUDA Y SOPORTE (EXACTA A IMAGEN 2) ==================== */}
            { sideModal === 'help' && (
                <section className="rp-help-win" aria-label="Ayuda y Soporte">
                    <div className="rp-win-header">
                        <span className="rp-win-title">Ayuda y Soporte</span>
                        <button type="button" className="rp-habbo-close-btn" onClick={ () => setSideModal(null) } title="Cerrar">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="rp-help-hero">
                        <div className="rp-help-hero-copy">
                            <h3>¿Cómo podemos ayudarte?</h3>
                            <p>Elige un tema para ver una guía rápida.</p>
                        </div>
                        <img src={ helpLifebuoyImg } alt="" className="rp-help-lifebuoy" />
                    </div>

                    <div className="rp-help-split">
                        <div className="rp-help-nav">
                            { helpTopics.map(t => (
                                <button
                                    key={ t.id }
                                    type="button"
                                    className={ `rp-help-nav-btn ${ helpTopic === t.id ? 'is-active' : '' }` }
                                    onClick={ () => setHelpTopic(t.id) }>
                                    <img src={ t.icon } alt="" className="rp-help-nav-ico" />
                                    <span>{ t.label }</span>
                                </button>
                            )) }
                        </div>

                        <div className="rp-help-content">
                            <h4>{ activeHelp.title }</h4>
                            { activeHelp.paragraphs.map((p, idx) => (
                                <p key={ idx }>{ p }</p>
                            )) }
                            <button type="button" className="rp-help-cta" onClick={ activeHelp.ctaAction }>
                                { activeHelp.ctaLabel }
                            </button>
                        </div>
                    </div>
                </section>
            ) }
            {/* ==================== MI PERFIL / PERFIL RP (EXACTO A CAPTURA) ==================== */}
            { sideModal === 'profile' && (() => {
                const isOwnProf = !viewedProfile || viewedProfile.isOwn;
                const profUser = isOwnProf ? state.user : viewedProfile.user;
                const profChar = isOwnProf ? character : viewedProfile.character;
                const pLevel = Number(profChar?.rp_level ?? 1);
                const pXp = Number(profChar?.rp_xp ?? 0);
                const pXpNext = Math.max(1, Number(profChar?.xpForNextLevel ?? 100));
                const pXpPct = Math.max(0, Math.min(100, Math.round((pXp / pXpNext) * 100)));
                const pHp = Number(profChar?.hp ?? 100);
                const pMaxHp = Math.max(1, Number(profChar?.max_hp ?? 100));
                const pHpPct = Math.max(0, Math.min(100, Math.round((pHp / pMaxHp) * 100)));
                const pEn = Number(profChar?.energy ?? 100);
                const pMaxEn = Math.max(1, Number(profChar?.max_energy ?? 100));
                const pEnPct = Math.max(0, Math.min(100, Math.round((pEn / pMaxEn) * 100)));
                const sHealth = Number(profChar?.stat_health ?? 0);
                const sEnergy = Number(profChar?.stat_energy ?? 0);
                const sFarming = Number(profChar?.stat_farming ?? 0);
                const sFishing = Number(profChar?.stat_fishing ?? 0);
                const pStrength = Math.max(0, Math.min(100, Number((profChar as any)?.strength ?? 10)));
                const availPts = Math.max(0, Number(profChar?.availableSkillPoints ?? (pLevel - (sHealth + sEnergy + sFarming + sFishing))));

                return (
                    <section className="rp-profile-win" aria-label={ isOwnProf ? 'Mi perfil' : `Perfil de ${ profUser.username }` }>
                        <div className="rp-win-header">
                            <span className="rp-win-title">{ isOwnProf ? 'Mi perfil' : `Perfil de ${ profUser.username }` }</span>
                            <button type="button" className="rp-habbo-close-btn" onClick={ () => setSideModal(null) } title="Cerrar">
                                <FaTimes />
                            </button>
                        </div>

                        <div className="rp-profile-scroll">
                            <div className="rp-profile-top">
                                <div className="rp-profile-avatar-stage">
                                    <span className="rp-profile-tile" />
                                    <img
                                        className="rp-profile-avatar-img"
                                        src={ `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(profUser.look || '') }&direction=3&head_direction=3&size=m` }
                                        alt={ profUser.username } />
                                </div>

                                <div className="rp-profile-summary">
                                    <div className="rp-profile-name">{ profUser.username }</div>
                                    <div className="rp-profile-lvl">Nivel { pLevel }</div>

                                    <div className="rp-profile-bar">
                                        <div className="rp-profile-bar-fill is-xp" style={ { width: `${ pXpPct }%` } } />
                                        <span>{ pXp } / { pXpNext } XP</span>
                                    </div>

                                    <div className="rp-profile-bar-group">
                                        <label>Vida</label>
                                        <div className="rp-profile-bar">
                                            <div className="rp-profile-bar-fill is-hp" style={ { width: `${ pHpPct }%` } } />
                                            <span>{ pHp } / { pMaxHp }</span>
                                        </div>
                                    </div>

                                    <div className="rp-profile-bar-group">
                                        <label>Energía</label>
                                        <div className="rp-profile-bar">
                                            <div className="rp-profile-bar-fill is-en" style={ { width: `${ pEnPct }%` } } />
                                            <span>{ pEn } / { pMaxEn }</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="rp-profile-divider" />

                            <div className="rp-profile-stats-head">
                                <h4>Estadísticas del personaje</h4>
                                { isOwnProf && (
                                    <>
                                        <span className="rp-profile-pts">
                                            { availPts } { availPts === 1 ? 'punto de habilidad disponible' : 'puntos de habilidad disponibles' }
                                        </span>
                                        <p>Ganas 1 punto por cada nivel de personaje. Cada mejora cuesta 1 punto; el máximo por estadística es 10.</p>
                                    </>
                                ) }
                            </div>

                            <div className="rp-profile-stats-grid">
                                <div className="rp-stat-card">
                                    <div className="rp-stat-card-top">
                                        <span className="rp-stat-card-title">
                                            <FaHeart style={ { color: '#d45a6a' } } />
                                            <span>Vida</span>
                                        </span>
                                        <span className="rp-stat-card-right">
                                            <span>{ sHealth } / 10</span>
                                            { isOwnProf && (
                                                <button
                                                    type="button"
                                                    className="rp-stat-plus-btn"
                                                    disabled={ busy || availPts < 1 || sHealth >= 10 }
                                                    title="Mejorar Vida (+10 HP)"
                                                    onClick={ () => runAction('/profile/upgrade', { stat: 'health' }) }>
                                                    <FaPlus />
                                                </button>
                                            ) }
                                        </span>
                                    </div>
                                    <div className="rp-stat-mini-track"><div style={ { width: `${ sHealth * 10 }%` } } /></div>
                                    <p className="rp-stat-card-desc">
                                        Vida máxima: { pMaxHp } HP. Cada punto añade 10 de vida máxima y restaura 10 HP al instante.
                                    </p>
                                </div>

                                <div className="rp-stat-card">
                                    <div className="rp-stat-card-top">
                                        <span className="rp-stat-card-title">
                                            <FaBolt style={ { color: '#dfc374' } } />
                                            <span>Energía</span>
                                        </span>
                                        <span className="rp-stat-card-right">
                                            <span>{ sEnergy } / 10</span>
                                            { isOwnProf && (
                                                <button
                                                    type="button"
                                                    className="rp-stat-plus-btn"
                                                    disabled={ busy || availPts < 1 || sEnergy >= 10 }
                                                    title="Mejorar Energía (+10 Energía)"
                                                    onClick={ () => runAction('/profile/upgrade', { stat: 'energy' }) }>
                                                    <FaPlus />
                                                </button>
                                            ) }
                                        </span>
                                    </div>
                                    <div className="rp-stat-mini-track"><div style={ { width: `${ sEnergy * 10 }%` } } /></div>
                                    <p className="rp-stat-card-desc">
                                        Energía máxima: { pMaxEn }. Cada punto añade 10 de energía para trabajar, entrenar y desplazarte.
                                    </p>
                                </div>

                                <div className="rp-stat-card">
                                    <div className="rp-stat-card-top">
                                        <span className="rp-stat-card-title">
                                            <img src={ statFarmingIcon } alt="" className="rp-stat-ico-sprite" />
                                            <span>Agricultura</span>
                                        </span>
                                        <span className="rp-stat-card-right">
                                            <span>{ sFarming } / 10</span>
                                            { isOwnProf && (
                                                <button
                                                    type="button"
                                                    className="rp-stat-plus-btn"
                                                    disabled={ busy || availPts < 1 || sFarming >= 10 }
                                                    title="Mejorar Agricultura"
                                                    onClick={ () => runAction('/profile/upgrade', { stat: 'farming' }) }>
                                                    <FaPlus />
                                                </button>
                                            ) }
                                        </span>
                                    </div>
                                    <div className="rp-stat-mini-track"><div style={ { width: `${ sFarming * 10 }%` } } /></div>
                                    <p className="rp-stat-card-desc">
                                        { Number(profChar?.activeFarmPlots ?? 0) } / { 3 + sFarming } parcelas en uso. Cada punto añade +1 parcela y +6% valor de cosecha.
                                    </p>
                                </div>

                                <div className="rp-stat-card">
                                    <div className="rp-stat-card-top">
                                        <span className="rp-stat-card-title">
                                            <img src={ statFishingIcon } alt="" className="rp-stat-ico-sprite" />
                                            <span>Pesca</span>
                                        </span>
                                        <span className="rp-stat-card-right">
                                            <span>{ sFishing } / 10</span>
                                            { isOwnProf && (
                                                <button
                                                    type="button"
                                                    className="rp-stat-plus-btn"
                                                    disabled={ busy || availPts < 1 || sFishing >= 10 }
                                                    title="Mejorar Pesca"
                                                    onClick={ () => runAction('/profile/upgrade', { stat: 'fishing' }) }>
                                                    <FaPlus />
                                                </button>
                                            ) }
                                        </span>
                                    </div>
                                    <div className="rp-stat-mini-track"><div style={ { width: `${ sFishing * 10 }%` } } /></div>
                                    <p className="rp-stat-card-desc">
                                        Bonus activo: +{ sFishing * 18 }% probabilidad de peces raros y +{ sFishing * 5 }% de valor en el Muelle.
                                    </p>
                                </div>

                                <div className="rp-stat-card">
                                    <div className="rp-stat-card-top">
                                        <span className="rp-stat-card-title">
                                            <img src={ itemGymIcon } alt="" className="rp-stat-ico-sprite" />
                                            <span>Fuerza</span>
                                        </span>
                                        <span className="rp-stat-card-right">
                                            <span>{ pStrength } / 100</span>
                                        </span>
                                    </div>
                                    <div className="rp-stat-mini-track"><div style={ { width: `${ pStrength }%` } } /></div>
                                    <p className="rp-stat-card-desc">
                                        Bono cuerpo a cuerpo: +{ Math.floor(pStrength * 0.28) } daño. Solo se entrena usando máquinas de gimnasio o :entrenar.
                                    </p>
                                </div>

                                <div className="rp-stat-slot-empty" aria-hidden="true" />
                            </div>
                        </div>
                    </section>
                );
            })() }

            {/* ==================== TABLA FILTRABLE DE COMANDOS (:comandos) ==================== */}
            { sideModal === 'commands' && (
                <section className="rp-commands-win" aria-label="Comandos de Habbten RP">
                    <div className="rp-win-header">
                        <span className="rp-win-title">Comandos de Habbten RP</span>
                        <button type="button" className="rp-habbo-close-btn" onClick={ () => setSideModal(null) } title="Cerrar">
                            <FaTimes />
                        </button>
                    </div>
                    <div className="rp-commands-body">
                        <div className="rp-white-search">
                            <FaSearch className="rp-search-ico" />
                            <input
                                type="text"
                                value={ cmdFilter }
                                onChange={ e => setCmdFilter(e.target.value) }
                                placeholder="Filtrar comandos (ej: :me, policía, curar...)" />
                        </div>
                        <div className="rp-commands-table-wrap">
                            <table className="rp-commands-table">
                                <thead>
                                    <tr>
                                        <th>Comando</th>
                                        <th>Categoría</th>
                                        <th>Descripción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    { RP_COMMANDS_CATALOG.filter(c => {
                                        const q = cmdFilter.trim().toLowerCase();
                                        if(!q) return true;
                                        return c.cmd.toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
                                    }).map(c => (
                                        <tr
                                            key={ c.cmd }
                                            onClick={ () => {
                                                const baseCmd = c.cmd.split(' ')[0];
                                                setChatText(baseCmd + ' ');
                                                setSideModal(null);
                                                setTimeout(() => chatInputRef.current?.focus(), 40);
                                            } }>
                                            <td><code>{ c.cmd }</code></td>
                                            <td><span className="rp-cmd-group">{ c.group }</span></td>
                                            <td>{ c.desc }</td>
                                        </tr>
                                    )) }
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            ) }
        </div>
    );
};
