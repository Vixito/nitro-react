import { useEffect, useState } from 'react';
import skinNocturnoHeaderImg from '../../assets/images/profile-skins/profile_skin_nocturno_header.png';
import skinNocturnoAvatarBgImg from '../../assets/images/profile-skins/profile_skin_nocturno_avatar_bg.png';
import skinNocturnoSideImg from '../../assets/images/profile-skins/profile_skin_nocturno_side.png';
import skinNocturnoCornerTlImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_tl.png';
import skinNocturnoCornerTrImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_tr.png';
import skinNocturnoCornerBlImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_bl.png';
import skinNocturnoCornerBrImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_br.png';
import skinMewHeaderImg from '../../assets/images/profile-skins/profile_skin_mew_header.png';
import skinMewAvatarBgImg from '../../assets/images/profile-skins/profile_skin_mew_avatar_bg.png';
import skinMewSideImg from '../../assets/images/profile-skins/profile_skin_mew_side.png';
import skinMewCornerTlImg from '../../assets/images/profile-skins/profile_skin_mew_corner_tl.png';
import skinMewCornerTrImg from '../../assets/images/profile-skins/profile_skin_mew_corner_tr.png';
import skinMewCornerBlImg from '../../assets/images/profile-skins/profile_skin_mew_corner_bl.png';
import skinMewCornerBrImg from '../../assets/images/profile-skins/profile_skin_mew_corner_br.png';

export interface ProfileSkinAssetSet
{
    header: string;
    avatarBg: string;
    side: string;
    cornerTl: string;
    cornerTr: string;
    cornerBl: string;
    cornerBr: string;
}

export interface ProfileFrameCatalogItem
{
    id: string;
    name: string;
    description: string;
    isOverlay?: boolean;
    overlayUrl?: string;
    thumbUrl?: string;
    iconUrl?: string;
    priceDiamonds?: number;
    borderCol?: string;
    ringCol?: string;
    bgCol?: string;
}

export interface ProfileBackgroundCatalogItem
{
    id: string;
    name: string;
    description: string;
    imageUrl?: string;
    priceDiamonds?: number;
}

export interface ProfileBannerCatalogItem
{
    id: string;
    name: string;
    description: string;
    imageUrl?: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    pointerColor: string;
    priceDiamonds?: number;
}

export const PROFILE_SKIN_ASSETS: Record<string, ProfileSkinAssetSet> = {
    habbten_nocturno: {
        header: skinNocturnoHeaderImg,
        avatarBg: skinNocturnoAvatarBgImg,
        side: skinNocturnoSideImg,
        cornerTl: skinNocturnoCornerTlImg,
        cornerTr: skinNocturnoCornerTrImg,
        cornerBl: skinNocturnoCornerBlImg,
        cornerBr: skinNocturnoCornerBrImg
    },
    mew_dream: {
        header: skinMewHeaderImg,
        avatarBg: skinMewAvatarBgImg,
        side: skinMewSideImg,
        cornerTl: skinMewCornerTlImg,
        cornerTr: skinMewCornerTrImg,
        cornerBl: skinMewCornerBlImg,
        cornerBr: skinMewCornerBrImg
    }
};

const VIP_FRAME_NAMES: string[] = [
    'My Melody',
    'Tomie',
    'Hatsune Miku',
    'Emperatriz del Vacío',
    'Kuromi & My Melody',
    'Mew Rosa',
    'One Piece',
    'El Castillo Ambulante',
    'Kirby Sakura',
    'Bosque de Setas',
    'Ramas de Sakura',
    'Spider-Man',
    'Clan Uchiha',
    'Batman & Robin',
    'Akatsuki',
    'Mi Vecino Totoro',
    'Castillo en las Nubes',
    'Pesadilla Nocturna',
    'Noche Estrellada',
    'Cripta Gótica'
];

const VIP_BACKGROUND_NAMES: string[] = [
    'Jardín de Rosas',
    'Portal Cibernético',
    'Poder Femenino',
    'Sendero de Cerezos',
    'Lienzo Blanco',
    'Fuegos Artificiales',
    'Ojos en la Oscuridad',
    'Mariposa del Bosque',
    'Luffy en el Mar',
    'Corteza del Bosque',
    'Aldea de Setas',
    'Dobby en la Mansión',
    'Sasuke Sharingan',
    'Madara Uchiha',
    'Estudio Mágico',
    'Callejón Neón',
    'Rosas Carmesí',
    'Cachorro Dorado',
    'Cielo Pastel',
    'Reflejo Estrellado',
    'Gato Ramen',
    'Callejón Nocturno',
    'Espectro Glitch'
];

export const PROFILE_FRAMES_CATALOG: ProfileFrameCatalogItem[] = [
    {
        id: 'none',
        name: 'Clásico (Sin marco)',
        description: ''
    },
    {
        id: 'habbten_nocturno',
        name: 'Nocturno Estelar',
        description: 'Marco pixel-art con luna, cristales y nubes nocturnas para el perfil.',
        borderCol: '#182346',
        ringCol: '#e6b83e',
        bgCol: '#ecece7',
        priceDiamonds: 45
    },
    {
        id: 'mew_dream',
        name: 'Mew Místico',
        description: 'Marco dorado con Mew sobre nubes, flores de cerezo y cristales pastel.',
        borderCol: '#7d3f18',
        ringCol: '#ffe38d',
        bgCol: '#efe9f3',
        priceDiamonds: 45
    },
    ...VIP_FRAME_NAMES.map((name, i) => ({
        id: `marco_${ i + 1 }`,
        name,
        description: '',
        isOverlay: true,
        overlayUrl: `/img/profile/marcos/marco_${ i + 1 }.gif`,
        thumbUrl: `/img/profile/marcos/marco_${ i + 1 }_thumb.png`,
        iconUrl: `/img/profile/marcos/marco_${ i + 1 }_icon_v2.png`,
        priceDiamonds: 40
    }))
];

export const PROFILE_BACKGROUNDS_CATALOG: ProfileBackgroundCatalogItem[] = [
    {
        id: 'none',
        name: 'Clásico (Sin fondo)',
        description: ''
    },
    {
        id: 'habbten_nocturno',
        name: 'Río Estelar',
        description: 'Fondo nocturno de río estelar para perfil e InfoStand.',
        imageUrl: skinNocturnoAvatarBgImg,
        priceDiamonds: 30
    },
    {
        id: 'mew_dream',
        name: 'Cielo Místico',
        description: 'Fondo pastel con nubes místicas para perfil e InfoStand.',
        imageUrl: skinMewAvatarBgImg,
        priceDiamonds: 30
    },
    ...VIP_BACKGROUND_NAMES.map((name, i) => ({
        id: `fondo_${ i + 1 }`,
        name,
        description: '',
        imageUrl: `/img/profile/fondos/fondo_${ i + 1 }.gif`,
        priceDiamonds: 30
    }))
];

export const PROFILE_BANNERS_CATALOG: ProfileBannerCatalogItem[] = [
    {
        id: 'none',
        name: 'Clásico (Sin banner)',
        description: 'Etiqueta de nombre estándar en salas.',
        bgColor: 'rgba(0,0,0,0.55)',
        borderColor: 'rgba(255,255,255,0.45)',
        textColor: '#ffffff',
        pointerColor: 'rgba(0,0,0,0.55)'
    },
    {
        id: 'sakura',
        name: 'Sakura',
        description: 'Etiqueta ciruela oscuro coronada con ramas y flores de cerezo.',
        imageUrl: '/img/profile/banners/sakura.png',
        bgColor: '#562f4b',
        borderColor: '#1f0e1a',
        textColor: '#fff5fb',
        pointerColor: '#562f4b',
        priceDiamonds: 35
    },
    {
        id: 'aguacate',
        name: 'Aguacate',
        description: 'Etiqueta verde bosque con hojas frescas y aguacate.',
        imageUrl: '/img/profile/banners/aguacate.png',
        bgColor: '#2d3f18',
        borderColor: '#121a08',
        textColor: '#f4ffe0',
        pointerColor: '#2d3f18',
        priceDiamonds: 35
    },
    {
        id: 'noche_estrellada',
        name: 'Noche Estrellada',
        description: 'Etiqueta azul profundo con ondas nocturnas, estrellas y media luna.',
        imageUrl: '/img/profile/banners/noche_estrellada.png',
        bgColor: '#003e9e',
        borderColor: '#081838',
        textColor: '#e8f5ff',
        pointerColor: '#003e9e',
        priceDiamonds: 40
    },
    {
        id: 'clan_carmesi',
        name: 'Clan Carmesí',
        description: 'Etiqueta carmesí sombrío con emblema místico.',
        imageUrl: '/img/profile/banners/clan_carmesi.png',
        bgColor: '#5e141c',
        borderColor: '#1d0508',
        textColor: '#ffecef',
        pointerColor: '#5e141c',
        priceDiamonds: 45
    },
    {
        id: 'dorado_vip',
        name: 'Dorado VIP',
        description: 'Etiqueta negra y oro con laurel y diamante central.',
        imageUrl: '/img/profile/banners/dorado_vip.png',
        bgColor: '#2b2109',
        borderColor: '#e6b83e',
        textColor: '#fff4c4',
        pointerColor: '#2b2109',
        priceDiamonds: 50
    },
    {
        id: 'cristal_artico',
        name: 'Cristal Ártico',
        description: 'Etiqueta azul hielo con cristales invernales y copos de nieve.',
        imageUrl: '/img/profile/banners/cristal_artico.png',
        bgColor: '#1c4d73',
        borderColor: '#8ad8ff',
        textColor: '#f2fbff',
        pointerColor: '#1c4d73',
        priceDiamonds: 40
    },
    {
        id: 'neon_ciber',
        name: 'Neón Ciber',
        description: 'Etiqueta oscura con barras glitch en cian y magenta.',
        imageUrl: '/img/profile/banners/neon_ciber.png',
        bgColor: '#140f26',
        borderColor: '#00f5ff',
        textColor: '#ffffff',
        pointerColor: '#140f26',
        priceDiamonds: 45
    },
    {
        id: 'corona_real',
        name: 'Corona Real',
        description: 'Etiqueta púrpura real con corona dorada y gemas.',
        imageUrl: '/img/profile/banners/corona_real.png',
        bgColor: '#3a1a47',
        borderColor: '#ffd147',
        textColor: '#fff8d6',
        pointerColor: '#3a1a47',
        priceDiamonds: 55
    }
];

export interface UserProfileSkinState
{
    skinId: string;
    bgId: string;
    bannerId: string;
    hideFrame: boolean;
}

const DEFAULT_SKIN: UserProfileSkinState = { skinId: 'none', bgId: 'none', bannerId: 'none', hideFrame: false };
const skinCache = new Map<number, UserProfileSkinState>();

export function getProfileSkinAssets(skinId: string): ProfileSkinAssetSet | null
{
    return PROFILE_SKIN_ASSETS[skinId] || null;
}

export function getProfileFrameDef(frameId: string): ProfileFrameCatalogItem | null
{
    return PROFILE_FRAMES_CATALOG.find(f => f.id === frameId) || null;
}

export function getProfileBackgroundDef(bgId: string): ProfileBackgroundCatalogItem | null
{
    return PROFILE_BACKGROUNDS_CATALOG.find(b => b.id === bgId) || null;
}

export function getProfileBannerDef(bannerId: string): ProfileBannerCatalogItem | null
{
    return PROFILE_BANNERS_CATALOG.find(b => b.id === bannerId) || null;
}

export function getProfileSkinAvatarBg(bgOrSkinId: string): string | null
{
    if(!bgOrSkinId || bgOrSkinId === 'none') return null;
    if(PROFILE_SKIN_ASSETS[bgOrSkinId]?.avatarBg) return PROFILE_SKIN_ASSETS[bgOrSkinId].avatarBg;
    if(/^fondo_\d+$/.test(bgOrSkinId)) return `/img/profile/fondos/${ bgOrSkinId }.gif`;
    return null;
}

export function notifyProfileSkinUpdated(
    userId: number,
    skinId: string,
    hideFrame: boolean,
    bgId?: string,
    bannerId?: string
): void
{
    if(!userId || userId <= 0) return;
    const prev = skinCache.get(userId) || DEFAULT_SKIN;
    const next: UserProfileSkinState = {
        skinId: typeof skinId === 'string' ? skinId : prev.skinId,
        bgId: typeof bgId === 'string' ? bgId : prev.bgId,
        bannerId: typeof bannerId === 'string' ? bannerId : prev.bannerId,
        hideFrame: Boolean(hideFrame)
    };
    skinCache.set(userId, next);
    window.dispatchEvent(new CustomEvent('habbten-profile-skin-updated', {
        detail: { userId, ...next }
    }));
}

export function useUserProfileSkin(userId?: number): UserProfileSkinState
{
    const [ state, setState ] = useState<UserProfileSkinState>(() =>
        (userId && skinCache.has(userId)) ? skinCache.get(userId)! : DEFAULT_SKIN
    );

    useEffect(() =>
    {
        if(!userId || userId <= 0)
        {
            setState(DEFAULT_SKIN);
            return;
        }

        const cached = skinCache.get(userId);
        if(cached) setState(cached);

        let cancelled = false;
        fetch(`/api/client/profile-skin/${ userId }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(cancelled) return;
                const next: UserProfileSkinState = (data && data.success)
                    ? {
                        skinId: typeof data.skinId === 'string' ? data.skinId : 'none',
                        bgId: typeof data.bgId === 'string' ? data.bgId : 'none',
                        bannerId: typeof data.bannerId === 'string' ? data.bannerId : 'none',
                        hideFrame: Boolean(data.hideFrame)
                    }
                    : DEFAULT_SKIN;
                skinCache.set(userId, next);
                setState(next);
            })
            .catch(() => {});

        const onUpdated = (e: Event) =>
        {
            const detail = (e as CustomEvent<Partial<UserProfileSkinState> & { userId?: number }>).detail;
            if(!detail || detail.userId !== userId) return;
            const prev = skinCache.get(userId) || DEFAULT_SKIN;
            const next: UserProfileSkinState = {
                skinId: typeof detail.skinId === 'string' ? detail.skinId : prev.skinId,
                bgId: typeof detail.bgId === 'string' ? detail.bgId : prev.bgId,
                bannerId: typeof detail.bannerId === 'string' ? detail.bannerId : prev.bannerId,
                hideFrame: typeof detail.hideFrame === 'boolean' ? detail.hideFrame : prev.hideFrame
            };
            skinCache.set(userId, next);
            setState(next);
        };

        window.addEventListener('habbten-profile-skin-updated', onUpdated);
        return () =>
        {
            cancelled = true;
            window.removeEventListener('habbten-profile-skin-updated', onUpdated);
        };
    }, [ userId ]);

    return state;
}
