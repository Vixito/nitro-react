import { AvatarScaleType, AvatarSetType } from '@nitrots/nitro-renderer';
import { FC, PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GetAvatarRenderManager, GetSessionDataManager } from '../../../api';
import { LayoutCurrencyIcon } from '../../../common';
import { useGameCenter } from '../../../hooks';
import { useIsMobile } from '../../../hooks/mobile/useIsMobile';
import speedwayBgmMainUrl from '../../../assets/images/gamecenter/speedway/speedway_bgm_main.ogg';
import speedwayBgmDesertUrl from '../../../assets/images/gamecenter/speedway/speedway_bgm_desert.ogg';
import speedwayBgmCustomUrl from '../../../assets/images/gamecenter/speedway/speedway_bgm_custom.ogg';
import hornDuckUrl from '../../../assets/images/gamecenter/speedway/horn_duck.ogg';
import iconDuckImg from '../../../assets/images/gamecenter/speedway/icon_duck.png';
import iconHornClassicImg from '../../../assets/images/gamecenter/speedway/icon_sfx_funkhorn.png';
import iconHornSportImg from '../../../assets/images/gamecenter/speedway/icon_sfx_whistle.png';
import iconHornTrainImg from '../../../assets/images/gamecenter/speedway/icon_hween12_cart.png';
import iconNoneImg from '../../../assets/images/gamecenter/speedway/icon_none.png';
import iconSoundImg from '../../../assets/images/gamecenter/speedway/icon_sound.png';
import flagCheckeredImg from '../../../assets/images/gamecenter/speedway/flag_checkered.png';
import flagHabbtenImg from '../../../assets/images/gamecenter/speedway/flag_habbten.png';
import flagStarImg from '../../../assets/images/gamecenter/speedway/flag_star.png';
import flagHeartImg from '../../../assets/images/gamecenter/speedway/flag_heart.png';
import flagSkullImg from '../../../assets/images/gamecenter/speedway/flag_skull.png';
import ptSmokeImg from '../../../assets/images/gamecenter/speedway/pt_smoke.png';
import ptStarsImg from '../../../assets/images/gamecenter/speedway/pt_stars.png';
import ptIceImg from '../../../assets/images/gamecenter/speedway/pt_ice.png';
import ptRainbowImg from '../../../assets/images/gamecenter/speedway/pt_rainbow.png';
import groundGrassImg from '../../../assets/images/gamecenter/speedway/ground_grass.png';
import groundSandImg from '../../../assets/images/gamecenter/speedway/ground_sand.png';
import groundSnowImg from '../../../assets/images/gamecenter/speedway/ground_snow.png';
import groundCityImg from '../../../assets/images/gamecenter/speedway/ground_city.png';
import puBoostImg from '../../../assets/images/gamecenter/speedway/pu_boost.png';
import puGlueImg from '../../../assets/images/gamecenter/speedway/pu_glue.png';
import puMissileImg from '../../../assets/images/gamecenter/speedway/pu_missile.png';
import fxGlueImg from '../../../assets/images/gamecenter/speedway/fx_glue.png';
import propTree1Img from '../../../assets/images/gamecenter/speedway/prop_tree1.png';
import propPineImg from '../../../assets/images/gamecenter/speedway/prop_pine.png';
import propSnowPinesImg from '../../../assets/images/gamecenter/speedway/prop_snowpines.png';
import propBarrelImg from '../../../assets/images/gamecenter/speedway/prop_barrel.png';
import propGarage1Img from '../../../assets/images/gamecenter/speedway/prop_garage1.png';
import propGarage2Img from '../../../assets/images/gamecenter/speedway/prop_garage2.png';
import propGarage3Img from '../../../assets/images/gamecenter/speedway/prop_garage3.png';
import slotcarLogoImg from '../../../assets/images/gamecenter/speedway/slotcar_logo.png';
import speedwayCockpitImg from '../../../assets/images/gamecenter/speedway/speedway_cockpit.webp';
import speedwayHowtoImg from '../../../assets/images/gamecenter/speedway/speedway_howto.webp';
import speedwayPodiumImg from '../../../assets/images/gamecenter/speedway/speedway_podium.webp';
import hudLapBoxImg from '../../../assets/images/gamecenter/speedway/hud_lap_box.png';
import hudSpeedBgImg from '../../../assets/images/gamecenter/speedway/hud_speed_bg.png';
import hudSpeedFillImg from '../../../assets/images/gamecenter/speedway/hud_speed_fill.png';
import slotBlueImg from '../../../assets/images/gamecenter/speedway/slot_blue.png';
import slotDarkImg from '../../../assets/images/gamecenter/speedway/slot_dark.png';
import preraceRackImg from '../../../assets/images/gamecenter/speedway/prerace_rack.png';
import sprayRedImg from '../../../assets/images/gamecenter/speedway/spray_red.png';
import sprayBlueImg from '../../../assets/images/gamecenter/speedway/spray_blue.png';
import sprayYellowImg from '../../../assets/images/gamecenter/speedway/spray_yellow.png';
import sprayGreenImg from '../../../assets/images/gamecenter/speedway/spray_green.png';
import sprayPurpleImg from '../../../assets/images/gamecenter/speedway/spray_purple.png';
import sprayCyanImg from '../../../assets/images/gamecenter/speedway/spray_cyan.png';
import sprayBlackImg from '../../../assets/images/gamecenter/speedway/spray_black.png';
import carC1Img from '../../../assets/images/gamecenter/speedway/car_c1.png';
import carC2Img from '../../../assets/images/gamecenter/speedway/car_c2.png';
import carC3Img from '../../../assets/images/gamecenter/speedway/car_c3.png';
import carC10Img from '../../../assets/images/gamecenter/speedway/car_c10.png';
import carC11Img from '../../../assets/images/gamecenter/speedway/car_c11.png';
import carC12Img from '../../../assets/images/gamecenter/speedway/car_c12.png';
import carC13Img from '../../../assets/images/gamecenter/speedway/car_c13.png';
import './SpeedwayGameView.scss';

type Screen = 'loading' | 'daily_draw' | 'menu' | 'garage' | 'leaderboard' | 'finding_players' | 'prerace' | 'racing';
type PowerupType = 'boost' | 'glue' | 'missile';
type GarageTab = 'vehicle' | 'paint' | 'particles' | 'flags' | 'horns';
type ParticleId = 'smoke' | 'stars' | 'ice' | 'rainbow' | 'none';
type FlagId = 'checkered' | 'habbten' | 'star' | 'heart' | 'skull' | 'none';
type HornId = 'none' | 'classic' | 'sport' | 'duck' | 'train';

interface GarageSlotConfig
{
    carId: string;
    paint: string;
    particle: ParticleId;
    flag: FlagId;
    horn: HornId;
}

interface TrackDef
{
    id: string;
    name: string;
    creator: string;
    difficulty: string;
    groundImg: string;
    groundFallback: string;
    roadColor: string;
    roadEdgeLine: string;
    curbA: string;
    curbB: string;
    points: Array<{ x: number; y: number }>;
}

interface CarDef
{
    id: string;
    name: string;
    thumb: string;
    defaultColor: string;
    topSpeed: number;
    grip: number;
}

const TOTAL_LAPS = 4;
const WORLD_W = 2500;
const WORLD_H = 1920;
const ROAD_HALF_W = 122;
const SLOT_OFFSETS = [ -80, -40, 0, 40, 80 ]; // 5 racing lanes matching Image 3 & 4!

const CARS: CarDef[] = [
    { id: 'c1',  name: 'Fórmula Habbten', thumb: carC1Img,  defaultColor: '#dc2626', topSpeed: 1.04, grip: 1.00 },
    { id: 'c2',  name: 'Descapotable',    thumb: carC2Img,  defaultColor: '#2563eb', topSpeed: 0.99, grip: 1.07 },
    { id: 'c3',  name: 'Deportivo GT',    thumb: carC3Img,  defaultColor: '#f97316', topSpeed: 1.03, grip: 1.02 },
    { id: 'c10', name: 'Tractor Turbo',   thumb: carC10Img, defaultColor: '#16a34a', topSpeed: 0.96, grip: 1.13 },
    { id: 'c11', name: 'OVNI Galáctico',  thumb: carC11Img, defaultColor: '#7c3aed', topSpeed: 1.05, grip: 0.98 },
    { id: 'c12', name: 'Furgoneta Retro', thumb: carC12Img, defaultColor: '#0ea5e9', topSpeed: 0.98, grip: 1.09 },
    { id: 'c13', name: 'Pato Móvil',      thumb: carC13Img, defaultColor: '#eab308', topSpeed: 1.01, grip: 1.05 }
];

const PAINT_COLORS = [
    { id: 'black',  label: 'Negro',   hex: '#1f2937', spray: sprayBlackImg },
    { id: 'red',    label: 'Rojo',    hex: '#dc2626', spray: sprayRedImg },
    { id: 'blue',   label: 'Azul',    hex: '#2563eb', spray: sprayBlueImg },
    { id: 'gold',   label: 'Dorado',  hex: '#eab308', spray: sprayYellowImg },
    { id: 'green',  label: 'Verde',   hex: '#16a34a', spray: sprayGreenImg },
    { id: 'purple', label: 'Morado',  hex: '#9333ea', spray: sprayPurpleImg },
    { id: 'cyan',   label: 'Cian',    hex: '#06b6d4', spray: sprayCyanImg }
];

const PARTICLE_OPTIONS: Array<{ id: ParticleId; label: string; color: string; icon: string }> = [
    { id: 'smoke',   label: 'Humo Clásico', color: '#bae6fd', icon: ptSmokeImg },
    { id: 'stars',   label: 'Estrellas',    color: '#fde047', icon: ptStarsImg },
    { id: 'ice',     label: 'Escarcha',     color: '#38bdf8', icon: ptIceImg },
    { id: 'rainbow', label: 'Arcoíris',     color: '#f43f5e', icon: ptRainbowImg },
    { id: 'none',    label: 'Ninguno',      color: '#4b5563', icon: iconNoneImg }
];

const FLAG_OPTIONS: Array<{ id: FlagId; label: string; icon: string }> = [
    { id: 'checkered', label: 'Cuadros',  icon: flagCheckeredImg },
    { id: 'habbten',   label: 'Habbten',  icon: flagHabbtenImg },
    { id: 'star',      label: 'Estrella', icon: flagStarImg },
    { id: 'heart',     label: 'Corazón',  icon: flagHeartImg },
    { id: 'skull',     label: 'Calavera', icon: flagSkullImg },
    { id: 'none',      label: 'Ninguna',  icon: iconNoneImg }
];

const SPRITE_CACHE = new Map<string, HTMLImageElement>();
function getCachedSprite(src: string): HTMLImageElement
{
    let im = SPRITE_CACHE.get(src);
    if(!im)
    {
        im = new Image();
        im.src = src;
        SPRITE_CACHE.set(src, im);
    }
    return im;
}

const PARTICLE_SPRITE_SRC: Partial<Record<ParticleId, string>> = {
    smoke: ptSmokeImg,
    stars: ptStarsImg,
    ice: ptIceImg,
    rainbow: ptRainbowImg
};

const RAINBOW_COLORS = [ '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7' ];

function drawParticleEffect(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    kind: ParticleId | 'spin' | 'grass',
    size: number,
    alpha: number,
    rot: number,
    color = '#e2e8f0',
    bandIdx = 0
): void
{
    if(alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(sx, sy);

    if(kind === 'rainbow')
    {
        const w = Math.max(10, size * 1.1);
        const h = Math.max(14, size * 1.15);
        const stripeH = h / RAINBOW_COLORS.length;
        ctx.rotate(rot * 0.25);
        for(let i = 0; i < RAINBOW_COLORS.length; i++)
        {
            ctx.fillStyle = RAINBOW_COLORS[(i + bandIdx) % RAINBOW_COLORS.length];
            ctx.fillRect(-w * 0.5, -h * 0.5 + i * stripeH, w, stripeH + 0.6);
        }
        const im = getCachedSprite(ptRainbowImg);
        if(im.complete && im.naturalWidth > 0 && bandIdx % 2 === 0)
        {
            ctx.imageSmoothingEnabled = false;
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.92));
            const s = Math.max(14, size * 1.25);
            ctx.drawImage(im, -s * 0.5, -s * 0.5, s, s);
        }
    }
    else if(kind === 'smoke' || kind === 'stars' || kind === 'ice')
    {
        const src = PARTICLE_SPRITE_SRC[kind];
        const im = src ? getCachedSprite(src) : null;
        if(im && im.complete && im.naturalWidth > 0)
        {
            ctx.imageSmoothingEnabled = false;
            if(kind === 'stars') ctx.rotate(rot);
            else if(kind === 'ice')
            {
                ctx.rotate(rot * 0.4);
                ctx.shadowColor = '#38bdf8';
                ctx.shadowBlur = 5;
            }
            const s = Math.max(12, size * (kind === 'smoke' ? 1.55 : 1.35));
            ctx.drawImage(im, -s * 0.5, -s * 0.5, s, s);
        }
        else
        {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(3, size * 0.45), 0, Math.PI * 2);
            ctx.fill();
        }
    }
    else
    {
        ctx.fillStyle = kind === 'grass' ? '#65a30d' : color;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(3, size * 0.45), 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

const HORN_OPTIONS: Array<{ id: HornId; label: string; icon: string }> = [
    { id: 'none',    label: 'Ninguna',   icon: iconNoneImg },
    { id: 'classic', label: 'Clásica',   icon: iconHornClassicImg },
    { id: 'sport',   label: 'Deportiva', icon: iconHornSportImg },
    { id: 'duck',    label: 'Pato',      icon: iconDuckImg },
    { id: 'train',   label: 'Tren',      icon: iconHornTrainImg }
];

const TRACKS: TrackDef[] = [
    {
        id: 'classic',
        name: 'Pradera Clásica',
        creator: 'Habbten',
        difficulty: 'Fácil',
        groundImg: groundGrassImg,
        groundFallback: '#6b7e34',
        roadColor: '#9c8e70',
        roadEdgeLine: '#f2efe6',
        curbA: '#c81e1e',
        curbB: '#ececec',
        points: [
            { x: 0.16, y: 0.24 }, { x: 0.50, y: 0.15 }, { x: 0.84, y: 0.24 },
            { x: 0.88, y: 0.49 }, { x: 0.78, y: 0.76 }, { x: 0.58, y: 0.83 },
            { x: 0.47, y: 0.61 }, { x: 0.34, y: 0.80 }, { x: 0.14, y: 0.72 },
            { x: 0.11, y: 0.47 }
        ]
    },
    {
        id: 'desert',
        name: 'Piedra Dorada',
        creator: 'Habbten',
        difficulty: 'Media',
        groundImg: groundSandImg,
        groundFallback: '#d6a856',
        roadColor: '#8e7c62',
        roadEdgeLine: '#fff6de',
        curbA: '#c81e1e',
        curbB: '#ececec',
        points: [
            { x: 0.18, y: 0.26 }, { x: 0.42, y: 0.14 }, { x: 0.68, y: 0.28 },
            { x: 0.85, y: 0.20 }, { x: 0.89, y: 0.52 }, { x: 0.76, y: 0.80 },
            { x: 0.46, y: 0.84 }, { x: 0.20, y: 0.76 }, { x: 0.12, y: 0.52 }
        ]
    },
    {
        id: 'arctic',
        name: 'Circuito Ártico',
        creator: 'Habbten',
        difficulty: 'Difícil',
        groundImg: groundSnowImg,
        groundFallback: '#cde6f5',
        roadColor: '#7e9cb0',
        roadEdgeLine: '#ffffff',
        curbA: '#0284c7',
        curbB: '#ffffff',
        points: [
            { x: 0.20, y: 0.18 }, { x: 0.56, y: 0.14 }, { x: 0.84, y: 0.28 },
            { x: 0.72, y: 0.49 }, { x: 0.86, y: 0.70 }, { x: 0.60, y: 0.84 },
            { x: 0.30, y: 0.80 }, { x: 0.13, y: 0.60 }, { x: 0.23, y: 0.39 }
        ]
    },
    {
        id: 'city',
        name: 'Gran Premio Urbano',
        creator: 'Habbten',
        difficulty: 'Media',
        groundImg: groundCityImg,
        groundFallback: '#8f98a3',
        roadColor: '#565c66',
        roadEdgeLine: '#f8fafc',
        curbA: '#c81e1e',
        curbB: '#ececec',
        points: [
            { x: 0.16, y: 0.20 }, { x: 0.84, y: 0.18 }, { x: 0.87, y: 0.50 },
            { x: 0.65, y: 0.52 }, { x: 0.65, y: 0.80 }, { x: 0.16, y: 0.82 },
            { x: 0.13, y: 0.48 }
        ]
    }
];

const AI_PILOTS = [
    { name: 'Hugh Mann',      figure: 'hr-155-31.hd-180-1.ch-255-66.lg-275-82.sh-290-62.ea-1404-64', color: '#e5e7eb', carId: 'c1',  skill: 0.94 },
    { name: 'Rob Ott',        figure: 'hr-515-33.hd-600-1.ch-635-70.lg-716-66.sh-730-62.ha-1012-70', color: '#2563eb', carId: 'c2',  skill: 0.91 },
    { name: 'Korash Tess',    figure: 'hr-893-45.hd-209-1.ch-210-66.lg-285-82.sh-305-62.ea-1406-62', color: '#16a34a', carId: 'c3',  skill: 0.88 },
    { name: 'Dennis Rackett', figure: 'hr-165-42.hd-190-2.ch-215-64.lg-270-64.sh-300-64',            color: '#eab308', carId: 'c12', skill: 0.85 }
];

const PU_META: Record<PowerupType, { label: string; img: string }> = {
    boost:   { label: 'Turbo',     img: puBoostImg },
    glue:    { label: 'Pegamento', img: puGlueImg },
    missile: { label: 'Misil',     img: puMissileImg }
};

const DEFAULT_GARAGE_SLOTS: GarageSlotConfig[] = [
    { carId: 'c1',  paint: '#1f2937', particle: 'smoke',   flag: 'checkered', horn: 'classic' },
    { carId: 'c2',  paint: '#dc2626', particle: 'stars',   flag: 'habbten',   horn: 'sport' },
    { carId: 'c3',  paint: '#f97316', particle: 'smoke',   flag: 'star',      horn: 'sport' },
    { carId: 'c10', paint: '#16a34a', particle: 'smoke',   flag: 'heart',     horn: 'train' },
    { carId: 'c11', paint: '#9333ea', particle: 'rainbow', flag: 'skull',     horn: 'classic' },
    { carId: 'c12', paint: '#06b6d4', particle: 'ice',     flag: 'checkered', horn: 'classic' },
    { carId: 'c13', paint: '#eab308', particle: 'stars',   flag: 'habbten',   horn: 'duck' }
];

interface SampledPoint
{
    wx: number;
    wy: number;
    tx: number;
    ty: number;
    nx: number;
    ny: number;
    curvature: number;
    dist: number;
}

interface Racer
{
    id: string;
    name: string;
    figure: string;
    isHuman: boolean;
    color: string;
    carId: string;
    particle: ParticleId;
    flag: FlagId;
    horn: HornId;
    slot: number;
    wx: number;
    wy: number;
    heading: number;
    steerVisual: number;
    splineIdx: number;
    lastTrackDist: number;
    s: number;
    speed: number;
    visualAngle: number;
    lap: number;
    lapStartMs: number;
    bestLapMs: number;
    finished: boolean;
    finishMs: number;
    spinTimer: number;
    spinAngle: number;
    spinGrace: number;
    collideCooldown: number;
    overSpeedTime: number;
    boostTimer: number;
    slowTimer: number;
    hornTimer: number;
    powerups: Array<PowerupType | null>;
    aiSkill: number;
    aiTargetLat: number;
    aiLatTimer: number;
}

interface Hazard
{
    id: number;
    wx: number;
    wy: number;
    ownerId: string;
    life: number;
}

interface TrackPickup
{
    id: number;
    wx: number;
    wy: number;
    type: PowerupType;
    respawnTimer: number;
    phase: number;
}

interface SkidMark
{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    alpha: number;
}

interface MissileProjectile
{
    id: number;
    wx: number;
    wy: number;
    heading: number;
    speed: number;
    ownerId: string;
    targetId: string | null;
    life: number;
    trailAcc: number;
}

interface ExplosionFx
{
    wx: number;
    wy: number;
    age: number;
    maxAge: number;
}

interface ExhaustParticle
{
    wx: number;
    wy: number;
    wz: number;
    r: number;
    alpha: number;
    color: string;
    kind: ParticleId | 'spin' | 'grass';
    rot: number;
    bandIdx: number;
}

interface AvatarSpriteBundle
{
    heads: Array<HTMLCanvasElement | null>;
    headUrl: string;
    fullUrl: string;
}

function getTodayKey(): string
{
    const d = new Date();
    return `${ d.getFullYear() }-${ String(d.getMonth() + 1).padStart(2, '0') }-${ String(d.getDate()).padStart(2, '0') }`;
}

function toIso(wx: number, wy: number): { ix: number; iy: number }
{
    return { ix: (wx - wy) * 0.72, iy: (wx + wy) * 0.36 };
}

function buildSpline(pts: Array<{ x: number; y: number }>, w: number, h: number): { samples: SampledPoint[]; totalLen: number }
{
    const raw: Array<{ wx: number; wy: number }> = [];
    const n = pts.length;
    const stepsPerSeg = 48;

    for(let i = 0; i < n; i++)
    {
        const p0 = pts[(i - 1 + n) % n];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % n];
        const p3 = pts[(i + 2) % n];
        for(let st = 0; st < stepsPerSeg; st++)
        {
            const t = st / stepsPerSeg;
            const t2 = t * t;
            const t3 = t2 * t;
            const x = 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
            const y = 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
            raw.push({ wx: x * w, wy: y * h });
        }
    }

    const samples: SampledPoint[] = [];
    let dist = 0;
    for(let i = 0; i < raw.length; i++)
    {
        const prev = raw[(i - 1 + raw.length) % raw.length];
        const cur = raw[i];
        const next = raw[(i + 1) % raw.length];
        if(i > 0) dist += Math.hypot(cur.wx - prev.wx, cur.wy - prev.wy);
        const dx = next.wx - prev.wx;
        const dy = next.wy - prev.wy;
        const len = Math.hypot(dx, dy) || 1;
        const tx = dx / len;
        const ty = dy / len;
        const nx = -ty;
        const ny = tx;

        const v1x = cur.wx - prev.wx;
        const v1y = cur.wy - prev.wy;
        const v2x = next.wx - cur.wx;
        const v2y = next.wy - cur.wy;
        const l1 = Math.hypot(v1x, v1y) || 1;
        const l2 = Math.hypot(v2x, v2y) || 1;
        const dot = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
        const curvature = Math.acos(dot) / Math.max(1, (l1 + l2) * 0.5);

        samples.push({ wx: cur.wx, wy: cur.wy, tx, ty, nx, ny, curvature, dist });
    }
    const last = raw[raw.length - 1];
    const first = raw[0];
    const totalLen = dist + Math.hypot(first.wx - last.wx, first.wy - last.wy);
    return { samples, totalLen };
}

// Smoothly interpolated track sampling so car position & rotation NEVER snap or stay stiff!
function sampleAt(samples: SampledPoint[], totalLen: number, s: number): SampledPoint
{
    const wrapped = ((s % totalLen) + totalLen) % totalLen;
    let lo = 0;
    let hi = samples.length - 1;
    while(lo < hi)
    {
        const mid = (lo + hi + 1) >> 1;
        if(samples[mid].dist <= wrapped) lo = mid;
        else hi = mid - 1;
    }
    const a = samples[lo];
    const b = samples[(lo + 1) % samples.length];
    const segLen = (lo === samples.length - 1) ? (totalLen - a.dist) : (b.dist - a.dist);
    const t = segLen > 0.0001 ? Math.max(0, Math.min(1, (wrapped - a.dist) / segLen)) : 0;

    const txRaw = a.tx + (b.tx - a.tx) * t;
    const tyRaw = a.ty + (b.ty - a.ty) * t;
    const tLen = Math.hypot(txRaw, tyRaw) || 1;
    const tx = txRaw / tLen;
    const ty = tyRaw / tLen;

    return {
        wx: a.wx + (b.wx - a.wx) * t,
        wy: a.wy + (b.wy - a.wy) * t,
        tx,
        ty,
        nx: -ty,
        ny: tx,
        curvature: a.curvature + (b.curvature - a.curvature) * t,
        dist: wrapped
    };
}

function normalizeAngle(diff: number): number
{
    let a = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
    if(a < -Math.PI) a += Math.PI * 2;
    return a;
}

function lerpAngle(a: number, b: number, t: number): number
{
    return a + normalizeAngle(b - a) * t;
}

function findNearestSpline(
    samples: SampledPoint[],
    wx: number,
    wy: number,
    hintIdx: number
): { idx: number; sp: SampledPoint; lat: number; along: number }
{
    const n = samples.length;
    let bestIdx = ((hintIdx % n) + n) % n;
    let bestD2 = Infinity;

    for(let d = -22; d <= 36; d++)
    {
        const i = ((hintIdx + d) % n + n) % n;
        const s = samples[i];
        const dx = wx - s.wx;
        const dy = wy - s.wy;
        const d2 = dx * dx + dy * dy;
        if(d2 < bestD2)
        {
            bestD2 = d2;
            bestIdx = i;
        }
    }

    if(bestD2 > 260 * 260)
    {
        for(let i = 0; i < n; i++)
        {
            const s = samples[i];
            const dx = wx - s.wx;
            const dy = wy - s.wy;
            const d2 = dx * dx + dy * dy;
            if(d2 < bestD2)
            {
                bestD2 = d2;
                bestIdx = i;
            }
        }
    }

    const sp = samples[bestIdx];
    const rx = wx - sp.wx;
    const ry = wy - sp.wy;
    return {
        idx: bestIdx,
        sp,
        lat: rx * sp.nx + ry * sp.ny,
        along: rx * sp.tx + ry * sp.ty
    };
}

function shadeHex(hex: string, factor: number): string
{
    const clean = hex.replace('#', '');
    if(clean.length !== 6) return hex;
    const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${ r },${ g },${ b })`;
}

function playSfx(
    kind: 'beep' | 'countdown' | 'go' | 'tick' | 'win' | 'spin' | 'boost' | 'lap_cheer' | 'finish_cheer' | 'pickup' | 'bump' | 'missile_launch' | 'explosion',
    muted: boolean,
    hornType: HornId = 'classic'
): void
{
    if(muted) return;
    if(kind === 'beep' && hornType === 'duck')
    {
        try
        {
            const a = new Audio(hornDuckUrl);
            a.volume = 0.85;
            a.play().catch(() => {});
            return;
        }
        catch {}
    }
    try
    {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if(!Ctx) return;
        const ctx = new Ctx();
        const now = ctx.currentTime;

        const tone = (freq: number, dur: number, type: OscillatorType, vol = 0.06, delay = 0) =>
        {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now + delay);
            g.gain.setValueAtTime(vol, now + delay);
            g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + dur + 0.02);
        };

        const noiseBurst = (dur: number, filterFreq: number, q: number, vol: number, freqEnd?: number, delay = 0) =>
        {
            const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
            const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for(let i = 0; i < sampleCount; i++) ch[i] = Math.random() * 2 - 1;
            const src = ctx.createBufferSource();
            src.buffer = buf;

            const filt = ctx.createBiquadFilter();
            filt.type = 'bandpass';
            filt.frequency.setValueAtTime(filterFreq, now + delay);
            if(freqEnd) filt.frequency.exponentialRampToValueAtTime(freqEnd, now + delay + dur);
            filt.Q.setValueAtTime(q, now + delay);

            const g = ctx.createGain();
            g.gain.setValueAtTime(0.001, now + delay);
            g.gain.linearRampToValueAtTime(vol, now + delay + Math.min(0.12, dur * 0.2));
            g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);

            src.connect(filt);
            filt.connect(g);
            g.connect(ctx.destination);
            src.start(now + delay);
            src.stop(now + delay + dur + 0.02);
        };

        if(kind === 'tick') tone(680, 0.045, 'square', 0.035);
        else if(kind === 'countdown') tone(520, 0.16, 'triangle', 0.08);
        else if(kind === 'go') { tone(784, 0.22, 'sawtooth', 0.07); tone(1046, 0.30, 'triangle', 0.07, 0.06); }
        else if(kind === 'win') { tone(523, 0.12, 'triangle', 0.07, 0); tone(659, 0.12, 'triangle', 0.07, 0.10); tone(784, 0.25, 'triangle', 0.08, 0.20); }
        else if(kind === 'pickup')
        {
            tone(740, 0.09, 'triangle', 0.08, 0);
            tone(1108.73, 0.17, 'triangle', 0.09, 0.07);
        }
        else if(kind === 'missile_launch')
        {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(260, now);
            osc.frequency.exponentialRampToValueAtTime(980, now + 0.24);
            g.gain.setValueAtTime(0.08, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.30);
            noiseBurst(0.32, 900, 1.2, 0.13, 2800);
        }
        else if(kind === 'explosion')
        {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(125, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.36);
            g.gain.setValueAtTime(0.20, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.40);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.42);
            noiseBurst(0.45, 420, 0.9, 0.19, 140);
        }
        else if(kind === 'bump')
        {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(148, now);
            osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);
            g.gain.setValueAtTime(0.14, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.18);
            noiseBurst(0.14, 950, 2.2, 0.09, 420);
        }
        else if(kind === 'boost')
        {
            tone(320, 0.18, 'sawtooth', 0.06);
            tone(640, 0.28, 'sawtooth', 0.055, 0.07);
            noiseBurst(0.32, 1200, 1.4, 0.08, 2400);
        }
        else if(kind === 'spin')
        {
            // Realistic tire screech + skid noise during trompo spin-out
            noiseBurst(0.75, 1900, 4.5, 0.14, 920);
            const sq = ctx.createOscillator();
            const g = ctx.createGain();
            sq.type = 'sawtooth';
            sq.frequency.setValueAtTime(1120, now);
            sq.frequency.linearRampToValueAtTime(760, now + 0.24);
            sq.frequency.linearRampToValueAtTime(980, now + 0.45);
            sq.frequency.linearRampToValueAtTime(520, now + 0.72);
            g.gain.setValueAtTime(0.045, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);
            sq.connect(g);
            g.connect(ctx.destination);
            sq.start(now);
            sq.stop(now + 0.76);
        }
        else if(kind === 'lap_cheer' || kind === 'finish_cheer')
        {
            // Stadium crowd roar + applause swell when completing a lap or finishing!
            const dur = kind === 'finish_cheer' ? 2.1 : 1.15;
            const vol = kind === 'finish_cheer' ? 0.16 : 0.10;
            noiseBurst(dur, 680, 1.3, vol, 920);
            noiseBurst(dur * 0.9, 1550, 1.8, vol * 0.65, 1180);
            if(kind === 'finish_cheer')
            {
                tone(523.25, 0.16, 'triangle', 0.08, 0.0);
                tone(659.25, 0.16, 'triangle', 0.08, 0.12);
                tone(783.99, 0.18, 'triangle', 0.08, 0.24);
                tone(1046.5, 0.45, 'triangle', 0.09, 0.36);
            }
            else
            {
                tone(659.25, 0.12, 'triangle', 0.06, 0.0);
                tone(880.0, 0.22, 'triangle', 0.065, 0.10);
            }
        }
        else if(kind === 'beep')
        {
            if(hornType === 'duck')
            {
                // Classic Habbo yellow rubber duck nasal "CUAC-CUAC!" formant quack
                const quack = (delay: number, pitchStart: number, pitchEnd: number, dur: number) =>
                {
                    const osc = ctx.createOscillator();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(pitchStart, now + delay);
                    osc.frequency.exponentialRampToValueAtTime(pitchEnd, now + delay + dur * 0.68);
                    osc.frequency.exponentialRampToValueAtTime(pitchEnd * 0.86, now + delay + dur);

                    const f1 = ctx.createBiquadFilter();
                    f1.type = 'bandpass';
                    f1.frequency.setValueAtTime(1080, now + delay);
                    f1.frequency.linearRampToValueAtTime(860, now + delay + dur);
                    f1.Q.setValueAtTime(5.2, now + delay);

                    const f2 = ctx.createBiquadFilter();
                    f2.type = 'bandpass';
                    f2.frequency.setValueAtTime(2220, now + delay);
                    f2.frequency.linearRampToValueAtTime(1740, now + delay + dur);
                    f2.Q.setValueAtTime(6.0, now + delay);

                    const g1 = ctx.createGain();
                    const g2 = ctx.createGain();
                    g1.gain.setValueAtTime(0.001, now + delay);
                    g1.gain.linearRampToValueAtTime(0.24, now + delay + 0.015);
                    g1.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);

                    g2.gain.setValueAtTime(0.001, now + delay);
                    g2.gain.linearRampToValueAtTime(0.15, now + delay + 0.015);
                    g2.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);

                    osc.connect(f1);
                    osc.connect(f2);
                    f1.connect(g1);
                    f2.connect(g2);
                    g1.connect(ctx.destination);
                    g2.connect(ctx.destination);
                    osc.start(now + delay);
                    osc.stop(now + delay + dur + 0.02);
                };
                quack(0.0, 580, 355, 0.13);
                quack(0.16, 540, 330, 0.15);
            }
            else if(hornType === 'train')
            {
                // Classic Habbo locomotive horn triad + steam hiss
                const lp = ctx.createBiquadFilter();
                lp.type = 'lowpass';
                lp.frequency.setValueAtTime(920, now);
                lp.connect(ctx.destination);
                for(const freq of [ 220, 277.18, 329.63 ])
                {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 0.48);
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.048, now + 0.04);
                    g.gain.setValueAtTime(0.046, now + 0.34);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.50);
                    osc.connect(g);
                    g.connect(lp);
                    osc.start(now);
                    osc.stop(now + 0.52);
                }
                noiseBurst(0.26, 2600, 1.5, 0.055, 1600, 0.18);
            }
            else if(hornType === 'sport')
            {
                // Classic Habbo sports referee pea-whistle with crisp 28Hz trill!
                const osc = ctx.createOscillator();
                const lfo = ctx.createOscillator();
                const lfoGain = ctx.createGain();
                const g = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(2680, now);
                lfo.type = 'sine';
                lfo.frequency.setValueAtTime(28, now);
                lfoGain.gain.setValueAtTime(145, now);

                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                g.gain.setValueAtTime(0.001, now);
                g.gain.linearRampToValueAtTime(0.085, now + 0.02);
                g.gain.setValueAtTime(0.082, now + 0.24);
                g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(now);
                lfo.start(now);
                osc.stop(now + 0.36);
                lfo.stop(now + 0.36);
            }
            else
            {
                // Classic Habbo dual-tone car horn ("BEEP-BEEP!")
                const honk = (delay: number, dur: number) =>
                {
                    const lp = ctx.createBiquadFilter();
                    lp.type = 'lowpass';
                    lp.frequency.setValueAtTime(1480, now + delay);
                    lp.connect(ctx.destination);
                    for(const freq of [ 392.0, 493.88 ])
                    {
                        const osc = ctx.createOscillator();
                        const g = ctx.createGain();
                        osc.type = 'sawtooth';
                        osc.frequency.setValueAtTime(freq, now + delay);
                        g.gain.setValueAtTime(0.001, now + delay);
                        g.gain.linearRampToValueAtTime(0.052, now + delay + 0.012);
                        g.gain.setValueAtTime(0.048, now + delay + dur * 0.72);
                        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
                        osc.connect(g);
                        g.connect(lp);
                        osc.start(now + delay);
                        osc.stop(now + delay + dur + 0.02);
                    }
                };
                honk(0.0, 0.11);
                honk(0.15, 0.22);
            }
        }
    }
    catch {}
}

class CarEngineAudio
{
    private ctx: AudioContext | null = null;
    private oscMain: OscillatorNode | null = null;
    private oscSub: OscillatorNode | null = null;
    private filter: BiquadFilterNode | null = null;
    private gain: GainNode | null = null;

    start(muted: boolean)
    {
        try
        {
            const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if(!Ctx) return;
            const ctx = new Ctx();
            const oscMain = ctx.createOscillator();
            const oscSub = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            oscMain.type = 'sawtooth';
            oscMain.frequency.setValueAtTime(56, ctx.currentTime);
            oscSub.type = 'triangle';
            oscSub.frequency.setValueAtTime(28, ctx.currentTime);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(240, ctx.currentTime);
            filter.Q.setValueAtTime(2.4, ctx.currentTime);

            gain.gain.setValueAtTime(muted ? 0 : 0.032, ctx.currentTime);

            oscMain.connect(filter);
            oscSub.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            oscMain.start();
            oscSub.start();

            this.ctx = ctx;
            this.oscMain = oscMain;
            this.oscSub = oscSub;
            this.filter = filter;
            this.gain = gain;
        }
        catch {}
    }

    update(speedRatio: number, isBoost: boolean, isSpinning: boolean, muted: boolean)
    {
        if(!this.ctx || !this.oscMain || !this.oscSub || !this.filter || !this.gain) return;
        const now = this.ctx.currentTime;
        if(muted)
        {
            this.gain.gain.setTargetAtTime(0, now, 0.05);
            return;
        }
        if(this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});

        const clamped = Math.max(0, Math.min(1.25, speedRatio));
        const baseFreq = 54 + clamped * 128 + (isBoost ? 38 : 0) + (isSpinning ? 24 : 0);
        const targetGain = 0.022 + Math.min(1, clamped) * 0.044 + (isBoost ? 0.014 : 0);
        const cutoff = 220 + clamped * 640 + (isBoost ? 280 : 0);

        this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.06);
        this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.07);
        this.gain.gain.setTargetAtTime(targetGain, now, 0.06);
    }

    stop()
    {
        try
        {
            this.oscMain?.stop();
            this.oscSub?.stop();
            this.ctx?.close();
        }
        catch {}
        this.ctx = null;
        this.oscMain = null;
        this.oscSub = null;
        this.filter = null;
        this.gain = null;
    }
}

function trimTransparentCanvas(img: HTMLImageElement): HTMLCanvasElement
{
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d');
    if(!tctx || w <= 0 || h <= 0) return tmp;
    tctx.drawImage(img, 0, 0);
    try
    {
        const data = tctx.getImageData(0, 0, w, h).data;
        let minX = w, minY = h, maxX = -1, maxY = -1;
        for(let y = 0; y < h; y++)
        {
            for(let x = 0; x < w; x++)
            {
                if(data[(y * w + x) * 4 + 3] > 12)
                {
                    if(x < minX) minX = x;
                    if(y < minY) minY = y;
                    if(x > maxX) maxX = x;
                    if(y > maxY) maxY = y;
                }
            }
        }
        if(maxX >= minX && maxY >= minY)
        {
            const cw = maxX - minX + 1;
            const ch = maxY - minY + 1;
            const out = document.createElement('canvas');
            out.width = cw;
            out.height = ch;
            const octx = out.getContext('2d');
            if(octx) octx.drawImage(tmp, minX, minY, cw, ch, 0, 0, cw, ch);
            return out;
        }
    }
    catch {}
    return tmp;
}

function loadHabboAvatarBundle(figure: string, onUpdate?: () => void): AvatarSpriteBundle
{
    const bundle: AvatarSpriteBundle = {
        heads: [ null, null, null, null, null, null, null, null ],
        headUrl: '',
        fullUrl: ''
    };
    const safeFig = (figure && figure.trim().length > 0)
        ? figure.trim()
        : 'hr-100-61.hd-180-1.ch-210-66.lg-270-82.sh-290-62';

    const build = (attempt: number) =>
    {
        try
        {
            const manager = GetAvatarRenderManager();
            if(!manager) return;

            const avatarImg = manager.createAvatarImage(safeFig, AvatarScaleType.LARGE, 'M', {
                resetFigure: () =>
                {
                    if(attempt < 4) window.setTimeout(() => build(attempt + 1), 130);
                },
                dispose: () => {},
                disposed: false
            }, null);

            if(!avatarImg) return;
            const isPh = avatarImg.isPlaceholder();

            // Full body standing facing front-right (dir 3) for Finding Players & Podium!
            avatarImg.setDirection(AvatarSetType.FULL, 3);
            avatarImg.setDirection(AvatarSetType.HEAD, 3);
            const fullCropped = avatarImg.getCroppedImage(AvatarSetType.FULL);
            if(fullCropped && fullCropped.src)
            {
                const fim = new Image();
                fim.onload = () =>
                {
                    bundle.fullUrl = trimTransparentCanvas(fim).toDataURL();
                    if(onUpdate) onUpdate();
                };
                fim.src = fullCropped.src;
            }

            for(let dir = 0; dir < 8; dir++)
            {
                avatarImg.setDirection(AvatarSetType.FULL, dir);
                avatarImg.setDirection(AvatarSetType.HEAD, dir);
                const cropped = avatarImg.getCroppedImage(AvatarSetType.HEAD);
                if(cropped && cropped.src)
                {
                    const im = new Image();
                    im.onload = () =>
                    {
                        const trimmed = trimTransparentCanvas(im);
                        bundle.heads[dir] = trimmed;
                        if(dir === 2 || !bundle.headUrl) bundle.headUrl = trimmed.toDataURL();
                        if(onUpdate) onUpdate();
                    };
                    im.src = cropped.src;
                }
            }

            if(isPh && attempt < 5)
            {
                window.setTimeout(() => build(attempt + 1), 380);
            }
        }
        catch {}
    };

    build(0);
    return bundle;
}

interface IsoBoxPart
{
    x: number;
    y: number;
    z: number;
    lx: number;
    ly: number;
    lz: number;
    color: string;
    topColor?: string;
    sideColorA?: string;
    sideColorB?: string;
    outline?: string;
    alpha?: number;
    decal?: 'num1';
    isFrontWheel?: boolean;
}

function getCarBoxParts(carId: string, color: string): { parts: IsoBoxPart[]; seatX: number; seatZ: number }
{
    const dark = '#1b1f27';
    const tire = '#14171d';
    const rim = '#d1d5db';
    const chrome = '#e5e7eb';
    const glass = '#93c5fd';
    const accent = shadeHex(color, 1.24);
    const deep = shadeHex(color, 0.72);

    const makeWheel = (wx: number, wy: number, size: number, width: number, isFront = false): IsoBoxPart[] => [
        { x: wx, y: wy, z: size * 0.5, lx: size, ly: width, lz: size, color: tire, topColor: '#252a34', sideColorA: '#111419', sideColorB: '#0c0e12', isFrontWheel: isFront },
        { x: wx, y: wy + (wy >= 0 ? width * 0.42 : -width * 0.42), z: size * 0.5, lx: size * 0.52, ly: 2, lz: size * 0.52, color: rim, topColor: '#f3f4f6', sideColorA: '#cbd5e1', sideColorB: '#94a3b8', isFrontWheel: isFront }
    ];

    if(carId === 'c2')
    {
        return {
            seatX: -2,
            seatZ: 14,
            parts: [
                ...makeWheel(19, -15, 11, 6, true), ...makeWheel(19, 15, 11, 6, true),
                ...makeWheel(-19, -15, 11, 6), ...makeWheel(-19, 15, 11, 6),
                { x: 0, y: 0, z: 9, lx: 58, ly: 26, lz: 11, color },
                { x: 30, y: 0, z: 7, lx: 4, ly: 27, lz: 6, color: chrome },
                { x: -30, y: 0, z: 7, lx: 4, ly: 27, lz: 6, color: chrome },
                { x: 18, y: 0, z: 15, lx: 22, ly: 22, lz: 4, color: accent },
                { x: -21, y: -11, z: 17, lx: 18, ly: 4, lz: 8, color: accent },
                { x: -21, y: 11, z: 17, lx: 18, ly: 4, lz: 8, color: accent },
                { x: -3, y: 0, z: 15, lx: 20, ly: 19, lz: 4, color: dark },
                { x: 9, y: 0, z: 20, lx: 3, ly: 22, lz: 9, color: glass, alpha: 0.85 },
                { x: 29, y: -9, z: 12, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: 29, y: 9, z: 12, lx: 3, ly: 5, lz: 4, color: '#fef08a' }
            ]
        };
    }

    if(carId === 'c3')
    {
        return {
            seatX: -2,
            seatZ: 15,
            parts: [
                ...makeWheel(16, -15, 11, 6, true), ...makeWheel(16, 15, 11, 6, true),
                ...makeWheel(-16, -15, 11, 6), ...makeWheel(-16, 15, 11, 6),
                { x: 0, y: 0, z: 10, lx: 48, ly: 27, lz: 13, color },
                { x: 15, y: -5, z: 17, lx: 18, ly: 4, lz: 2, color: '#ffffff' },
                { x: 15, y: 5, z: 17, lx: 18, ly: 4, lz: 2, color: '#ffffff' },
                { x: 24.5, y: 0, z: 9, lx: 3, ly: 13, lz: 7, color: '#27272a' },
                { x: 24.5, y: -9, z: 12, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: 24.5, y: 9, z: 12, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: -3, y: 0, z: 16, lx: 18, ly: 20, lz: 4, color: dark },
                { x: 8, y: 0, z: 21, lx: 3, ly: 22, lz: 8, color: glass, alpha: 0.85 },
                { x: -23, y: 0, z: 19, lx: 5, ly: 24, lz: 4, color: deep }
            ]
        };
    }

    if(carId === 'c10')
    {
        return {
            seatX: -10,
            seatZ: 21,
            parts: [
                ...makeWheel(19, -14, 11, 6, true), ...makeWheel(19, 14, 11, 6, true),
                ...makeWheel(-12, -18, 21, 9), ...makeWheel(-12, 18, 21, 9),
                { x: 6, y: 0, z: 14, lx: 36, ly: 18, lz: 13, color },
                { x: 24.5, y: 0, z: 13, lx: 3, ly: 14, lz: 10, color: '#1f2937' },
                { x: 15, y: -10, z: 26, lx: 4, ly: 4, lz: 15, color: '#52525b' },
                { x: -11, y: 0, z: 16, lx: 18, ly: 22, lz: 9, color: deep },
                { x: -12, y: -14, z: 21, lx: 16, ly: 6, lz: 4, color: accent },
                { x: -12, y: 14, z: 21, lx: 16, ly: 6, lz: 4, color: accent }
            ]
        };
    }

    if(carId === 'c11')
    {
        return {
            seatX: 0,
            seatZ: 17,
            parts: [
                { x: 0, y: 0, z: 10, lx: 46, ly: 40, lz: 6, color: '#475569' },
                { x: 0, y: 0, z: 15, lx: 36, ly: 32, lz: 6, color },
                { x: 22, y: 0, z: 12, lx: 5, ly: 8, lz: 4, color: '#38bdf8' },
                { x: -22, y: 0, z: 12, lx: 5, ly: 8, lz: 4, color: '#f43f5e' },
                { x: 0, y: -19, z: 12, lx: 8, ly: 5, lz: 4, color: '#fde047' },
                { x: 0, y: 19, z: 12, lx: 8, ly: 5, lz: 4, color: '#fde047' },
                { x: 0, y: 0, z: 18, lx: 22, ly: 20, lz: 4, color: dark }
            ]
        };
    }

    if(carId === 'c12')
    {
        return {
            seatX: 4,
            seatZ: 17,
            parts: [
                ...makeWheel(17, -15, 11, 6, true), ...makeWheel(17, 15, 11, 6, true),
                ...makeWheel(-17, -15, 11, 6), ...makeWheel(-17, 15, 11, 6),
                { x: 0, y: 0, z: 11, lx: 52, ly: 27, lz: 13, color },
                { x: -12, y: 0, z: 21, lx: 26, ly: 25, lz: 10, color: '#f8fafc' },
                { x: 25.5, y: 0, z: 17, lx: 3, ly: 23, lz: 8, color: glass, alpha: 0.85 },
                { x: 26.5, y: -9, z: 10, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: 26.5, y: 9, z: 10, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: 8, y: 0, z: 17, lx: 16, ly: 19, lz: 4, color: dark }
            ]
        };
    }

    if(carId === 'c13')
    {
        return {
            seatX: -4,
            seatZ: 16,
            parts: [
                ...makeWheel(14, -15, 11, 6, true), ...makeWheel(14, 15, 11, 6, true),
                ...makeWheel(-14, -15, 11, 6), ...makeWheel(-14, 15, 11, 6),
                { x: -2, y: 0, z: 11, lx: 44, ly: 26, lz: 13, color },
                { x: -4, y: -15, z: 13, lx: 22, ly: 5, lz: 8, color: accent },
                { x: -4, y: 15, z: 13, lx: 22, ly: 5, lz: 8, color: accent },
                { x: 18, y: 0, z: 17, lx: 14, ly: 16, lz: 11, color },
                { x: 28, y: 0, z: 14, lx: 11, ly: 14, lz: 6, color: '#f97316' },
                { x: 21, y: -8.5, z: 20, lx: 4, ly: 2, lz: 4, color: '#111827' },
                { x: 21, y: 8.5, z: 20, lx: 4, ly: 2, lz: 4, color: '#111827' },
                { x: -24, y: 0, z: 17, lx: 8, ly: 12, lz: 8, color: accent },
                { x: -4, y: 0, z: 17, lx: 16, ly: 18, lz: 3, color: dark }
            ]
        };
    }

    // `c1` Fórmula Habbten (elongated sleek F1 nose so rotation on curves is super clear!)
    return {
        seatX: -3,
        seatZ: 13,
        parts: [
            ...makeWheel(21, -17, 12, 7, true), ...makeWheel(21, 17, 12, 7, true),
            ...makeWheel(-20, -18, 14, 8), ...makeWheel(-20, 18, 14, 8),
            { x: 31, y: 0, z: 6, lx: 8, ly: 32, lz: 4, color: accent },
            { x: 19, y: 0, z: 9, lx: 22, ly: 13, lz: 8, color },
            { x: 21, y: 0, z: 13.5, lx: 10, ly: 9, lz: 1.5, color: '#ffffff', decal: 'num1' },
            { x: -3, y: -11, z: 9, lx: 26, ly: 8, lz: 9, color },
            { x: -3, y: 11, z: 9, lx: 26, ly: 8, lz: 9, color },
            { x: -6, y: 0, z: 10, lx: 34, ly: 15, lz: 11, color },
            { x: -3, y: 0, z: 15, lx: 15, ly: 12, lz: 3, color: dark },
            { x: -25, y: -6, z: 16, lx: 4, ly: 3, lz: 9, color: dark },
            { x: -25, y: 6, z: 16, lx: 4, ly: 3, lz: 9, color: dark },
            { x: -26, y: 0, z: 22, lx: 9, ly: 30, lz: 4, color: accent }
        ]
    };
}

function drawIsoBox(ctx: CanvasRenderingContext2D, sx: number, sy: number, cosA: number, sinA: number, p: IsoBoxPart, scale = 1, steerAngle = 0)
{
    const hx = p.lx * 0.5 * scale;
    const hy = p.ly * 0.5 * scale;
    const hz = p.lz * 0.5 * scale;
    const px0 = p.x * scale;
    const py0 = p.y * scale;
    const pz0 = p.z * scale;
    const useSteer = Boolean(p.isFrontWheel && Math.abs(steerAngle) > 0.01);
    const cosS = useSteer ? Math.cos(steerAngle) : 1;
    const sinS = useSteer ? Math.sin(steerAngle) : 0;

    const proj = (dx: number, dy: number, dz: number) =>
    {
        const sdx = useSteer ? (dx * cosS - dy * sinS) : dx;
        const sdy = useSteer ? (dx * sinS + dy * cosS) : dy;
        const lx = px0 + sdx;
        const ly = py0 + sdy;
        const lz = pz0 + dz;
        const rx = lx * cosA - ly * sinA;
        const ry = lx * sinA + ly * cosA;
        return {
            x: sx + (rx - ry) * 0.72,
            y: sy + (rx + ry) * 0.36 - lz
        };
    };

    const topC = p.topColor || shadeHex(p.color, 1.15);
    const sideA = p.sideColorA || shadeHex(p.color, 0.92);
    const sideB = p.sideColorB || shadeHex(p.color, 0.65);
    const stroke = p.outline || '#0f1116';

    const drawQuad = (pts: Array<{ x: number; y: number }>, fill: string) =>
    {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.lineTo(pts[3].x, pts[3].y);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.25;
        ctx.lineJoin = 'round';
        ctx.stroke();
    };

    ctx.save();
    if(p.alpha !== undefined) ctx.globalAlpha = p.alpha;

    const effCos = useSteer ? (cosA * cosS - sinA * sinS) : cosA;
    const effSin = useSteer ? (sinA * cosS + cosA * sinS) : sinA;
    const visPosX = (effCos + effSin) >= 0;
    const visPosY = (effCos - effSin) >= 0;

    if(visPosX) drawQuad([ proj(hx, -hy, -hz), proj(hx, hy, -hz), proj(hx, hy, hz), proj(hx, -hy, hz) ], sideA);
    else drawQuad([ proj(-hx, -hy, -hz), proj(-hx, hy, -hz), proj(-hx, hy, hz), proj(-hx, -hy, hz) ], sideB);

    if(visPosY) drawQuad([ proj(-hx, hy, -hz), proj(hx, hy, -hz), proj(hx, hy, hz), proj(-hx, hy, hz) ], sideB);
    else drawQuad([ proj(-hx, -hy, -hz), proj(hx, -hy, -hz), proj(hx, -hy, hz), proj(-hx, -hy, hz) ], sideA);

    drawQuad([ proj(-hx, -hy, hz), proj(hx, -hy, hz), proj(hx, hy, hz), proj(-hx, hy, hz) ], topC);

    if(p.decal === 'num1')
    {
        const c = proj(0, 0, hz + 0.5);
        ctx.fillStyle = '#111827';
        ctx.font = `bold ${ Math.round(8 * scale) }px Ubuntu, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('1', c.x, c.y);
    }
    ctx.restore();
}

function drawIsoHabboCar(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    worldAngle: number,
    carId: string,
    color: string,
    flag: FlagId,
    avatarBundle: AvatarSpriteBundle | undefined,
    opts: {
        scale?: number;
        isBoost?: boolean;
        isSpinning?: boolean;
        rankBadge?: number;
        isHuman?: boolean;
        hornTimer?: number;
        showDriver?: boolean;
        wavePhase?: number;
        steerVisual?: number;
    } = {}
)
{
    const scale = opts.scale ?? 0.92;
    const steerVisual = opts.steerVisual ?? 0;
    const wheelSteerAngle = steerVisual * 0.56;
    const cosA = Math.cos(worldAngle);
    const sinA = Math.sin(worldAngle);
    const habboDir = ((Math.round(((worldAngle + steerVisual * 0.42) * 4) / Math.PI) + 2) % 8 + 8) % 8;

    // Ground drop shadow
    ctx.save();
    ctx.translate(sx, sy + 2 * scale);
    ctx.scale(1, 0.52);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 3 * scale, 33 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Turbo flames behind rear bumper
    if(opts.isBoost)
    {
        const bx = sx + ((-30 * scale * cosA) - (-30 * scale * sinA)) * 0.72;
        const by = sy + ((-30 * scale * cosA) + (-30 * scale * sinA)) * 0.36 - 9 * scale;
        const fx = sx + ((-54 * scale * cosA) - (-54 * scale * sinA)) * 0.72;
        const fy = sy + ((-54 * scale * cosA) + (-54 * scale * sinA)) * 0.36 - 9 * scale;
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 8 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(fx + (Math.random() - 0.5) * 6, fy + (Math.random() - 0.5) * 4);
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4 * scale;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo((bx + fx) * 0.5, (by + fy) * 0.5);
        ctx.stroke();
        ctx.restore();
    }

    const { parts, seatX, seatZ } = getCarBoxParts(carId, color);
    type DrawItem = { depth: number; run: () => void };
    const queue: DrawItem[] = parts.map(p =>
    {
        const rx = p.x * scale * cosA - p.y * scale * sinA;
        const ry = p.x * scale * sinA + p.y * scale * cosA;
        return {
            depth: rx + ry + p.z * scale * 0.45,
            run: () => drawIsoBox(ctx, sx, sy, cosA, sinA, p, scale, wheelSteerAngle)
        };
    });

    // Optional rear waving flag (like Image 6 & 8!)
    if(flag !== 'none')
    {
        const fxL = -26 * scale;
        const fyL = -8 * scale;
        const frx = fxL * cosA - fyL * sinA;
        const fry = fxL * sinA + fyL * cosA;
        const poleX = sx + (frx - fry) * 0.72;
        const poleY = sy + (frx + fry) * 0.36 - 16 * scale;
        queue.push({
            depth: frx + fry + 16 * scale * 0.45 + 2,
            run: () =>
            {
                const wv = Math.sin((opts.wavePhase || 0) * 6) * 2.5;
                ctx.save();
                ctx.strokeStyle = '#d1d5db';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(poleX, poleY);
                ctx.lineTo(poleX - 3, poleY - 22 * scale);
                ctx.stroke();

                const fx = poleX - 3;
                const fy = poleY - 22 * scale;
                const fw = 20 * scale;
                const fh = 13 * scale;
                if(flag === 'checkered')
                {
                    for(let r = 0; r < 2; r++)
                    {
                        for(let c = 0; c < 3; c++)
                        {
                            ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#111827';
                            ctx.fillRect(fx - fw + c * (fw / 3), fy + r * (fh / 2) + (c === 0 ? wv : wv * 0.4), fw / 3 + 0.5, fh / 2 + 0.5);
                        }
                    }
                    ctx.strokeStyle = '#000000';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(fx - fw, fy, fw, fh);
                }
                else if(flag === 'habbten')
                {
                    const flagIm = getCachedSprite(flagHabbtenImg);
                    const hw = 26 * scale;
                    const hh = 15 * scale;
                    if(flagIm.complete && flagIm.naturalWidth > 0)
                    {
                        ctx.imageSmoothingEnabled = false;
                        const slices = 4;
                        const srcSliceW = flagIm.naturalWidth / slices;
                        const dstSliceW = hw / slices;
                        for(let s = 0; s < slices; s++)
                        {
                            const distFromPole = (slices - 1 - s) / slices;
                            const dy = Math.sin((opts.wavePhase || 0) * 6 + distFromPole * 2.4) * 2.2 * distFromPole;
                            ctx.drawImage(
                                flagIm,
                                s * srcSliceW,
                                0,
                                srcSliceW,
                                flagIm.naturalHeight,
                                fx - hw + s * dstSliceW,
                                fy + dy,
                                dstSliceW + 0.6,
                                hh
                            );
                        }
                    }
                    else
                    {
                        ctx.fillStyle = '#0f2744';
                        ctx.fillRect(fx - hw, fy, hw, hh);
                    }
                }
                else
                {
                    const bgCol = flag === 'star' ? '#2563eb' : (flag === 'heart' ? '#ec4899' : '#18181b');
                    const symCol = flag === 'star' ? '#facc15' : (flag === 'heart' ? '#ffffff' : '#e5e7eb');
                    const sym = flag === 'star' ? '★' : (flag === 'heart' ? '♥' : '☠');
                    ctx.fillStyle = bgCol;
                    ctx.strokeStyle = '#000000';
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(fx, fy);
                    ctx.lineTo(fx - fw, fy + 1.5 + wv);
                    ctx.lineTo(fx - fw + 1, fy + fh + 1.5 + wv);
                    ctx.lineTo(fx, fy + fh);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();

                    ctx.fillStyle = symCol;
                    ctx.font = `bold ${ Math.max(8, Math.round(9 * scale)) }px Ubuntu, sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sym, fx - fw * 0.5, fy + fh * 0.54 + wv * 0.45);
                }
                ctx.restore();
            }
        });
    }

    const seatRx = seatX * scale * cosA;
    const seatRy = seatX * scale * sinA;
    const seatScreenX = sx + (seatRx - seatRy) * 0.72;
    const seatScreenY = sy + (seatRx + seatRy) * 0.36 - seatZ * scale;
    let headTopY = seatScreenY - 26 * scale;

    if(opts.showDriver !== false)
    {
        queue.push({
            depth: seatRx + seatRy + seatZ * scale * 0.45 + 6,
            run: () =>
            {
                ctx.save();
                ctx.fillStyle = opts.isHuman ? '#ffffff' : shadeHex(color, 1.3);
                ctx.strokeStyle = '#0f1116';
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.roundRect(seatScreenX - 7 * scale, seatScreenY - 6 * scale, 14 * scale, 9 * scale, 3);
                ctx.fill();
                ctx.stroke();

                const headSpr = avatarBundle?.heads[habboDir] || avatarBundle?.heads[2] || avatarBundle?.heads.find(Boolean) || null;
                if(headSpr && headSpr.width > 0 && headSpr.height > 0)
                {
                    ctx.imageSmoothingEnabled = false;
                    const hs = 0.76 * scale;
                    const drawW = Math.round(headSpr.width * hs);
                    const drawH = Math.round(headSpr.height * hs);
                    const drawY = Math.round(seatScreenY - drawH - 2);
                    headTopY = drawY;
                    ctx.drawImage(headSpr, Math.round(seatScreenX - drawW * 0.5), drawY, drawW, drawH);
                }
                else
                {
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(seatScreenX, seatScreenY - 12 * scale, 8 * scale, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    headTopY = seatScreenY - 21 * scale;
                }
                ctx.restore();
            }
        });
    }

    queue.sort((a, b) => a.depth - b.depth);
    for(const item of queue) item.run();

    // Spinning-top ("trompo") motion rings
    if(opts.isSpinning)
    {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 2;
        ctx.setLineDash([ 6, 4 ]);
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 38 * scale, 20 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // Small crisp Habbo Speedway position digit (1..5) above car (Images 4 & 5!)
    if(opts.rankBadge !== undefined)
    {
        ctx.save();
        ctx.font = opts.isHuman ? '900 13px Ubuntu, sans-serif' : '800 12px Ubuntu, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#000000';
        ctx.strokeText(String(opts.rankBadge), seatScreenX, headTopY - 4);
        ctx.fillStyle = opts.isHuman ? '#fde047' : '#fb923c';
        ctx.fillText(String(opts.rankBadge), seatScreenX, headTopY - 4);
        ctx.restore();
    }

    if((opts.hornTimer || 0) > 0)
    {
        ctx.save();
        ctx.font = 'bold 11px Ubuntu, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        const topY = headTopY - 38;
        ctx.beginPath();
        ctx.roundRect(seatScreenX - 24, topY, 48, 17, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.textAlign = 'center';
        ctx.fillText('¡BEEP!', seatScreenX, topY + 12);
        ctx.restore();
    }
}

export const SpeedwayGameView: FC<{}> = () =>
{
    const { setIsSpeedwayPlaying = null, setIsVisible = null } = useGameCenter();
    const isMobile = useIsMobile();
    const isTouchUi = useMemo(() =>
        isMobile || (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches),
    [ isMobile ]);
    const myUserId = useMemo(() => GetSessionDataManager()?.userId || 0, []);
    const myUsername = useMemo(() => GetSessionDataManager()?.userName || 'Piloto', []);
    const myFigure = useMemo(() => GetSessionDataManager()?.figure || '', []);

    const [ screen, setScreen ] = useState<Screen>('loading');
    const [ menuSub, setMenuSub ] = useState<'main' | 'play'>('main');
    const [ showControls, setShowControls ] = useState<boolean>(false);
    const [ muted, setMuted ] = useState<boolean>(false);

    // Persistent 7-Slot Garage (1 per vehicle, zero skipping with red arrows!)
    const [ garageSlots, setGarageSlots ] = useState<GarageSlotConfig[]>(() =>
    {
        try
        {
            const raw = localStorage.getItem(`habbten_speedway_garage_v2_${ myUserId }`);
            if(raw)
            {
                const parsed = JSON.parse(raw);
                if(Array.isArray(parsed) && parsed.length === DEFAULT_GARAGE_SLOTS.length) return parsed;
            }
        }
        catch {}
        return DEFAULT_GARAGE_SLOTS;
    });
    const [ activeSlotIdx, setActiveSlotIdx ] = useState<number>(0);
    const [ garageTab, setGarageTab ] = useState<GarageTab>('vehicle');

    // Authoritative Stash & Duckets synced with backend
    const [ stash, setStash ] = useState<Record<PowerupType, number>>({ boost: 2, glue: 2, missile: 2 });
    const [ userDuckets, setUserDuckets ] = useState<number>(0);
    const [ packCostDuckets, setPackCostDuckets ] = useState<number>(50);
    const [ stashMsg, setStashMsg ] = useState<{ text: string; ok: boolean } | null>(null);
    const [ buyingPack, setBuyingPack ] = useState<boolean>(false);

    // Leaderboard screen state
    const [ lbTab, setLbTab ] = useState<'week' | 'all' | 'friends' | 'history'>('week');
    const [ lbEntries, setLbEntries ] = useState<Array<{ user_id: number; username: string; look?: string; score: number; wins?: number; games_played?: number }>>([]);
    const [ lbHistory, setLbHistory ] = useState<Array<{ id: number; track_name: string; car_id: string; position: number; total_time_ms: number; best_lap_ms: number; score: number; reward_credits: number; reward_duckets: number; created_at: number }>>([]);
    const [ lbLoading, setLbLoading ] = useState<boolean>(false);

    // Daily Draw Roulette state (Image 2)
    const [ dailyLitIdx, setDailyLitIdx ] = useState<number>(0);
    const [ dailyPhase, setDailyPhase ] = useState<'spinning' | 'stopping' | 'done'>('spinning');
    const [ dailyResultText, setDailyResultText ] = useState<string>('');

    // Matchmaking / Finding Players state (Image 7)
    const [ practiceMode, setPracticeMode ] = useState<boolean>(false);
    const [ selectedTrackId, setSelectedTrackId ] = useState<string>('classic');
    const [ foundCount, setFoundCount ] = useState<number>(1);
    const [ matchCountdown, setMatchCountdown ] = useState<number>(5);

    // Pre-race Customisation state (Image 8)
    const [ equippedPowers, setEquippedPowers ] = useState<Array<PowerupType | null>>([ null, null, null ]);
    const [ preraceCountdown, setPreraceCountdown ] = useState<number>(7);

    // Live Race & Podium Overlay state (Images 3, 4, 5)
    const [ startBanner, setStartBanner ] = useState<'3' | '2' | '1' | 'go' | 'space' | 'fading' | 'hidden'>('3');
    const [ raceHud, setRaceHud ] = useState<{
        lap: number;
        pos: number;
        speedPct: number;
        powerups: Array<PowerupType | null>;
        wrongWay: 'none' | 'reverse' | 'wrong_way';
        standings: Array<{ id: string; name: string; isHuman: boolean; progress: number; headUrl: string }>;
    }>({ lap: 1, pos: 1, speedPct: 0, powerups: [ null, null, null ], wrongWay: 'none', standings: [] });
    const [ raceFinished, setRaceFinished ] = useState<boolean>(false);
    const [ finalStandings, setFinalStandings ] = useState<Array<{ id: string; name: string; isHuman: boolean; pos: number; fullUrl: string }>>([]);
    const [ finishReward, setFinishReward ] = useState<{ score: number; credits: number; duckets: number } | null>(null);
    const [ avatarTick, setAvatarTick ] = useState<number>(0);

    const activeSlot = garageSlots[activeSlotIdx] || garageSlots[0];
    const selectedTrack = useMemo(() => TRACKS.find(t => t.id === selectedTrackId) || TRACKS[0], [ selectedTrackId ]);

    // Refs for canvases & race loop
    const menuBgCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const garagePreviewRef = useRef<HTMLCanvasElement | null>(null);
    const trackPreviewRef = useRef<HTMLCanvasElement | null>(null);
    const raceCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const keysRef = useRef<{ gas: boolean; brake: boolean; left: boolean; right: boolean; useSlot: number; horn: boolean; pressedSpaceOnce: boolean }>({
        gas: false, brake: false, left: false, right: false, useSlot: -1, horn: false, pressedSpaceOnce: false
    });
    const mutedRef = useRef<boolean>(false);
    mutedRef.current = muted;

    // Preloaded real Habbo Avatar bundles (player + 4 rivals)
    const avatarBundlesRef = useRef<Map<string, AvatarSpriteBundle>>(new Map());
    useEffect(() =>
    {
        const map = avatarBundlesRef.current;
        const bump = () => setAvatarTick(t => t + 1);
        map.set('me', loadHabboAvatarBundle(myFigure, bump));
        AI_PILOTS.forEach((ai, idx) => map.set(`ai-${ idx }`, loadHabboAvatarBundle(ai.figure, bump)));
    }, [ myFigure ]);

    // Save garage slots
    useEffect(() =>
    {
        try { localStorage.setItem(`habbten_speedway_garage_v2_${ myUserId }`, JSON.stringify(garageSlots)); } catch {}
    }, [ garageSlots, myUserId ]);

    // Official Multi-Track Habbo Speedway Soundtracks:
    // - Customization Theme in My Garage & Pre-race
    // - Desert Theme Song on Desert track (Piedra Dorada)
    // - Main Theme everywhere else (Menu, Daily Draw, Leaderboard, Finding Players, Classic/Arctic/City tracks)
    const bgmRef = useRef<HTMLAudioElement | null>(null);
    const currentBgmKeyRef = useRef<string>('');

    useEffect(() =>
    {
        const audio = new Audio();
        audio.loop = true;
        audio.volume = 0.42;
        audio.muted = mutedRef.current;
        bgmRef.current = audio;

        const tryPlay = () =>
        {
            if(!bgmRef.current || !bgmRef.current.src) return;
            bgmRef.current.play().catch(() => {});
        };
        window.addEventListener('pointerdown', tryPlay);
        window.addEventListener('keydown', tryPlay);

        return () =>
        {
            window.removeEventListener('pointerdown', tryPlay);
            window.removeEventListener('keydown', tryPlay);
            audio.pause();
            audio.src = '';
            bgmRef.current = null;
            currentBgmKeyRef.current = '';
        };
    }, []);

    useEffect(() =>
    {
        const audio = bgmRef.current;
        if(!audio) return;
        let targetKey = 'main';
        let targetSrc = speedwayBgmMainUrl;

        if(screen === 'garage' || screen === 'prerace')
        {
            targetKey = 'custom';
            targetSrc = speedwayBgmCustomUrl;
        }
        else if(screen === 'racing' && selectedTrack.id === 'desert')
        {
            targetKey = 'desert';
            targetSrc = speedwayBgmDesertUrl;
        }

        audio.volume = screen === 'racing' ? 0.36 : 0.44;
        if(currentBgmKeyRef.current !== targetKey)
        {
            currentBgmKeyRef.current = targetKey;
            audio.pause();
            audio.src = targetSrc;
            audio.currentTime = 0;
            if(!mutedRef.current) audio.play().catch(() => {});
        }
        else if(!mutedRef.current && audio.paused && audio.src)
        {
            audio.play().catch(() => {});
        }
    }, [ screen, selectedTrack.id ]);

    useEffect(() =>
    {
        if(bgmRef.current)
        {
            bgmRef.current.muted = muted;
            if(!muted && bgmRef.current.paused && bgmRef.current.src) bgmRef.current.play().catch(() => {});
        }
    }, [ muted ]);

    // Minigame active state event (blocks room chat & notifications)
    useEffect(() =>
    {
        window.dispatchEvent(new CustomEvent('habbten-minigame-state', { detail: { active: true } }));
        return () =>
        {
            window.dispatchEvent(new CustomEvent('habbten-minigame-state', { detail: { active: false } }));
        };
    }, []);

    // Load real DB stash, Duckets balance, and daily draw availability -> Loading -> Daily Draw or Menu
    useEffect(() =>
    {
        let alive = true;
        const minWait = new Promise<void>(r => window.setTimeout(r, 950));
        const statusFetch = fetch('/api/games/speedway/status', { credentials: 'include' })
            .then(r => r.ok ? r.json() : null)
            .catch(() => null);

        Promise.all([ minWait, statusFetch ]).then(([ , data ]) =>
        {
            if(!alive) return;
            let drawAvailable = true;
            if(data && data.success)
            {
                if(data.stash)
                {
                    setStash({
                        boost: Number(data.stash.boost || 0),
                        glue: Number(data.stash.glue || 0),
                        missile: Number(data.stash.missile || 0)
                    });
                }
                if(typeof data.user_duckets === 'number') setUserDuckets(data.user_duckets);
                if(typeof data.pack_cost_duckets === 'number') setPackCostDuckets(data.pack_cost_duckets);
                drawAvailable = Boolean(data.daily_draw_available);
            }
            else
            {
                try { drawAvailable = localStorage.getItem(`habbten_speedway_daily_${ myUserId }`) !== getTodayKey(); } catch {}
            }
            setScreen(drawAvailable ? 'daily_draw' : 'menu');
        });
        return () => { alive = false; };
    }, [ myUserId ]);

    // Fetch Speedway Leaderboard or Match History when screen === 'leaderboard'
    useEffect(() =>
    {
        if(screen !== 'leaderboard') return;
        let alive = true;
        setLbLoading(true);
        const url = lbTab === 'history'
            ? '/api/games/speedway/history'
            : `/api/games/speedway/leaderboard?type=${ lbTab }`;
        fetch(url, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(!alive || !data || !data.success) return;
                if(lbTab === 'history') setLbHistory(Array.isArray(data.matches) ? data.matches : []);
                else setLbEntries(Array.isArray(data.entries) ? data.entries : []);
            })
            .catch(() =>
            {
                if(!alive) return;
                if(lbTab === 'history') setLbHistory([]);
                else setLbEntries([]);
            })
            .finally(() => { if(alive) setLbLoading(false); });
        return () => { alive = false; };
    }, [ screen, lbTab ]);

    // Exit Speedway -> Always return cleanly to the Game Center!
    const handleQuitGame = useCallback(() =>
    {
        if(setIsSpeedwayPlaying) setIsSpeedwayPlaying(false);
        if(setIsVisible) setIsVisible(true);
    }, [ setIsSpeedwayPlaying, setIsVisible ]);

    const buyPowerupPack = useCallback(async () =>
    {
        if(buyingPack) return;
        setBuyingPack(true);
        setStashMsg(null);
        try
        {
            const res = await fetch('/api/games/speedway/buy-powerups', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if(!res.ok || !data?.success)
            {
                setStashMsg({ text: 'Saldo insuficiente para comprar el pack.', ok: false });
            }
            else
            {
                if(data.stash) setStash(data.stash);
                if(typeof data.user_duckets === 'number') setUserDuckets(data.user_duckets);
                setStashMsg({ text: '+1 de cada poder añadido a tu reserva.', ok: true });
                playSfx('win', mutedRef.current);
            }
        }
        catch
        {
            setStashMsg({ text: 'Error de conexión al comprar poderes.', ok: false });
        }
        finally
        {
            setBuyingPack(false);
        }
    }, [ buyingPack, packCostDuckets ]);

    const updateActiveSlot = useCallback((patch: Partial<GarageSlotConfig>) =>
    {
        setGarageSlots(prev => prev.map((s, idx) => idx === activeSlotIdx ? { ...s, ...patch } : s));
    }, [ activeSlotIdx ]);

    const stepGarageSlot = useCallback((delta: number) =>
    {
        setActiveSlotIdx(i => (i + delta + garageSlots.length) % garageSlots.length);
    }, [ garageSlots.length ]);

    // ==================== DAILY DRAW ROULETTE LOGIC (IMAGE 2) ====================
    const dailySpinRef = useRef<number>(0);
    useEffect(() =>
    {
        if(screen !== 'daily_draw' || dailyPhase !== 'spinning') return;
        const iv = window.setInterval(() =>
        {
            dailySpinRef.current = (dailySpinRef.current + 1) % 4;
            setDailyLitIdx(dailySpinRef.current);
            playSfx('tick', mutedRef.current);
        }, 110);
        return () => window.clearInterval(iv);
    }, [ screen, dailyPhase ]);

    const triggerDailyStop = useCallback(() =>
    {
        if(screen !== 'daily_draw') return;
        if(dailyPhase === 'done')
        {
            setScreen('menu');
            return;
        }
        if(dailyPhase !== 'spinning') return;

        setDailyPhase('stopping');
        const target = Math.floor(Math.random() * 4); // 0=duck(nothing), 1=boost, 2=glue, 3=missile
        let step = 0;
        const totalSteps = 10 + ((target - dailySpinRef.current + 4) % 4);

        const advance = () =>
        {
            dailySpinRef.current = (dailySpinRef.current + 1) % 4;
            setDailyLitIdx(dailySpinRef.current);
            playSfx('tick', mutedRef.current);
            step++;
            if(step < totalSteps)
            {
                window.setTimeout(advance, 95 + step * 22);
            }
            else
            {
                try { localStorage.setItem(`habbten_speedway_daily_${ myUserId }`, getTodayKey()); } catch {}
                setDailyPhase('done');
                const prizeIdx = dailySpinRef.current;
                const prizeKey: 'duck' | PowerupType = prizeIdx === 0 ? 'duck' : (prizeIdx === 1 ? 'boost' : (prizeIdx === 2 ? 'glue' : 'missile'));
                fetch('/api/games/speedway/daily-draw', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ prize: prizeKey })
                })
                    .then(r => r.ok ? r.json() : null)
                    .then(d => { if(d?.success && d.stash) setStash(d.stash); })
                    .catch(() => {});

                if(prizeKey === 'duck')
                {
                    setDailyResultText('¡Salió el pato! Hoy no hubo premio, vuelve mañana.');
                }
                else
                {
                    setStash(prev => ({ ...prev, [prizeKey]: prev[prizeKey] + 1 }));
                    setDailyResultText(`¡Ganaste +1 ${ PU_META[prizeKey].label } para tu reserva!`);
                    playSfx('win', mutedRef.current);
                }
                window.setTimeout(() => setScreen('menu'), 1750);
            }
        };
        advance();
    }, [ screen, dailyPhase, myUserId ]);

    useEffect(() =>
    {
        if(screen !== 'daily_draw') return;
        const onKey = (e: KeyboardEvent) =>
        {
            if(e.code === 'Space' || e.code === 'Enter')
            {
                e.preventDefault();
                triggerDailyStop();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [ screen, triggerDailyStop ]);

    // ==================== MAIN MENU PIT-LANE ISOMETRIC SCENE (IMAGE 1) ====================
    useEffect(() =>
    {
        if(screen !== 'menu') return;
        const canvas = menuBgCanvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const loadIm = (src: string) => { const im = new Image(); im.src = src; return im; };
        const grassIm = loadIm(groundGrassImg);
        const gar1 = loadIm(propGarage1Img);
        const gar2 = loadIm(propGarage2Img);
        const gar3 = loadIm(propGarage3Img);
        const barrel = loadIm(propBarrelImg);
        const tree = loadIm(propTree1Img);

        const renderMenuBg = () =>
        {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = canvas.clientWidth || window.innerWidth;
            const h = canvas.clientHeight || window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            ctx.fillStyle = '#5c6e29';
            ctx.fillRect(0, 0, w, h);
            if(grassIm.complete && grassIm.naturalWidth > 0)
            {
                const pat = ctx.createPattern(grassIm, 'repeat');
                if(pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h); }
            }

            // Isometric crossroads tracks matching Image 1!
            const drawIsoStrip = (x1: number, y1: number, x2: number, y2: number, roadW: number) =>
            {
                const ang = Math.atan2(y2 - y1, x2 - x1);
                const nx = -Math.sin(ang);
                const ny = Math.cos(ang);

                // Red/white kerbs
                const segs = 22;
                for(let i = 0; i < segs; i++)
                {
                    const t0 = i / segs;
                    const t1 = (i + 1) / segs;
                    const ax = x1 + (x2 - x1) * t0;
                    const ay = y1 + (y2 - y1) * t0;
                    const bx = x1 + (x2 - x1) * t1;
                    const by = y1 + (y2 - y1) * t1;
                    for(const side of [ -1, 1 ])
                    {
                        const r0 = roadW * 0.5;
                        const r1 = r0 + 13;
                        ctx.beginPath();
                        ctx.moveTo(ax + nx * r0 * side, ay + ny * r0 * side);
                        ctx.lineTo(ax + nx * r1 * side, ay + ny * r1 * side);
                        ctx.lineTo(bx + nx * r1 * side, by + ny * r1 * side);
                        ctx.lineTo(bx + nx * r0 * side, by + ny * r0 * side);
                        ctx.closePath();
                        ctx.fillStyle = i % 2 === 0 ? '#c81e1e' : '#f3f4f6';
                        ctx.fill();
                        ctx.strokeStyle = '#18181b';
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }

                // Dirt road fill
                ctx.beginPath();
                ctx.moveTo(x1 - nx * roadW * 0.5, y1 - ny * roadW * 0.5);
                ctx.lineTo(x1 + nx * roadW * 0.5, y1 + ny * roadW * 0.5);
                ctx.lineTo(x2 + nx * roadW * 0.5, y2 + ny * roadW * 0.5);
                ctx.lineTo(x2 - nx * roadW * 0.5, y2 - ny * roadW * 0.5);
                ctx.closePath();
                ctx.fillStyle = '#9c8e70';
                ctx.fill();
            };

            // Pit-lane white concrete apron on lower-left
            ctx.beginPath();
            ctx.moveTo(w * 0.02, h * 0.58);
            ctx.lineTo(w * 0.14, h * 0.45);
            ctx.lineTo(w * 0.48, h * 0.80);
            ctx.lineTo(w * 0.34, h * 0.94);
            ctx.closePath();
            ctx.fillStyle = '#e5e7eb';
            ctx.fill();
            ctx.strokeStyle = '#6b7280';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Main NW-SE & SW-NE crossroads
            drawIsoStrip(-40, h * 0.22, w * 1.04, h * 0.96, 98);
            drawIsoStrip(w * 0.28, h * 1.05, w * 1.05, h * 0.44, 98);

            // Official brick pit-lane garages along upper street!
            if(gar1.complete && gar1.naturalWidth > 0) ctx.drawImage(gar1, w * 0.20, -24, 240, 240);
            if(gar2.complete && gar2.naturalWidth > 0) ctx.drawImage(gar2, w * 0.45, h * 0.07, 250, 250);
            if(gar3.complete && gar3.naturalWidth > 0) ctx.drawImage(gar3, w * 0.74, -20, 240, 240);
            if(tree.complete && tree.naturalWidth > 0) ctx.drawImage(tree, w * 0.68, h * 0.02, 74, 86);
            if(barrel.complete && barrel.naturalWidth > 0)
            {
                ctx.drawImage(barrel, w * 0.24, h * 0.74, 26, 32);
                ctx.drawImage(barrel, w * 0.27, h * 0.78, 26, 32);
            }

            // Parked custom car in pit-lane apron
            drawIsoHabboCar(ctx, w * 0.28, h * 0.70, 0.2, activeSlot.carId, activeSlot.paint, activeSlot.flag, avatarBundlesRef.current.get('me'), { scale: 0.92, showDriver: false });
        };

        renderMenuBg();
        const t = window.setInterval(renderMenuBg, 400);
        window.addEventListener('resize', renderMenuBg);
        return () => { window.clearInterval(t); window.removeEventListener('resize', renderMenuBg); };
    }, [ screen, activeSlot ]);

    // ==================== ANIMATED GARAGE / PRE-RACE CAR PREVIEW (IMAGES 6 & 8) ====================
    useEffect(() =>
    {
        if(screen !== 'garage' && screen !== 'prerace') return;
        const canvas = garagePreviewRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        let raf = 0;
        const puffs: Array<{ x: number; y: number; size: number; a: number; rot: number; kind: ParticleId; bandIdx: number }> = [];
        let bandSeq = 0;
        let last = performance.now();

        const loop = (now: number) =>
        {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = canvas.clientWidth || 360;
            const h = canvas.clientHeight || 220;
            if(canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr))
            {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            // Subtle dark crimson carbon grid backdrop
            ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.fillRect(0, 0, w, h);

            const cx = w * 0.54;
            const cy = h * 0.58;

            // Animated exhaust particle trail matching Garage particle option!
            if(activeSlot.particle !== 'none' && Math.random() < (activeSlot.particle === 'rainbow' ? 0.65 : 0.42))
            {
                puffs.push({
                    x: cx - 34,
                    y: cy + 12 + (Math.random() - 0.5) * (activeSlot.particle === 'rainbow' ? 4 : 10),
                    size: activeSlot.particle === 'rainbow' ? 16 : (14 + Math.random() * 6),
                    a: 0.96,
                    rot: (Math.random() - 0.5) * 1.6,
                    kind: activeSlot.particle,
                    bandIdx: bandSeq++
                });
            }
            const pCol = PARTICLE_OPTIONS.find(p => p.id === activeSlot.particle)?.color || '#bae6fd';
            for(let i = puffs.length - 1; i >= 0; i--)
            {
                const pf = puffs[i];
                pf.x -= dt * 84;
                pf.y += dt * 38;
                pf.size += dt * (pf.kind === 'smoke' ? 12 : 6);
                pf.rot += dt * (pf.kind === 'stars' ? 3.2 : 0.6);
                pf.a -= dt * 0.92;
                if(pf.a <= 0) { puffs.splice(i, 1); continue; }
                drawParticleEffect(ctx, pf.x, pf.y, pf.kind, pf.size, pf.a, pf.rot, pCol, pf.bandIdx);
            }

            // Gentle idle engine vibration + full 3D car preview with flag!
            const bob = Math.sin(now * 0.012) * 1.2;
            const previewScale = Math.min(1.38, Math.max(0.85, Math.min(w / 260, h / 160)));
            drawIsoHabboCar(ctx, cx, cy + bob, -0.58, activeSlot.carId, activeSlot.paint, activeSlot.flag, undefined, {
                scale: previewScale,
                showDriver: false,
                wavePhase: now * 0.002
            });

            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [ screen, activeSlot ]);

    // ==================== FINDING PLAYERS FLOW & TRACK PREVIEW (IMAGE 7) ====================
    useEffect(() =>
    {
        if(screen !== 'finding_players') return;
        const canvas = trackPreviewRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const gIm = new Image();
        gIm.src = selectedTrack.groundImg;
        const garIm = new Image();
        garIm.src = propGarage1Img;

        const drawMiniTrack = () =>
        {
            const w = canvas.clientWidth || 320;
            const h = canvas.clientHeight || 200;
            canvas.width = w;
            canvas.height = h;
            ctx.fillStyle = selectedTrack.groundFallback;
            ctx.fillRect(0, 0, w, h);
            if(gIm.complete && gIm.naturalWidth > 0)
            {
                const pat = ctx.createPattern(gIm, 'repeat');
                if(pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h); }
            }

            // Isometric start/finish strip + garage building like Image 7!
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(w * 0.14, h * 0.96);
            ctx.quadraticCurveTo(w * 0.24, h * 0.62, w * 0.45, h * 0.56);
            ctx.lineTo(w * 0.96, h * 0.22);
            ctx.strokeStyle = '#c81e1e';
            ctx.lineWidth = 42;
            ctx.stroke();
            ctx.strokeStyle = selectedTrack.roadColor;
            ctx.lineWidth = 34;
            ctx.stroke();

            // Checkered line across center
            ctx.translate(w * 0.54, h * 0.50);
            ctx.rotate(-0.46);
            for(let r = 0; r < 2; r++)
            {
                for(let c = -3; c < 3; c++)
                {
                    ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#111111';
                    ctx.fillRect(c * 7, r * 7 - 7, 7, 7);
                }
            }
            ctx.restore();

            if(garIm.complete && garIm.naturalWidth > 0)
            {
                ctx.drawImage(garIm, w * 0.14, h * 0.12, 92, 92);
            }
        };

        drawMiniTrack();
        gIm.onload = drawMiniTrack;
        garIm.onload = drawMiniTrack;
    }, [ screen, selectedTrack ]);

    useEffect(() =>
    {
        if(screen !== 'finding_players') return;
        setFoundCount(1);
        setMatchCountdown(5);

        const findIv = window.setInterval(() =>
        {
            setFoundCount(c => Math.min(5, c + 1));
        }, 700);

        const countIv = window.setInterval(() =>
        {
            setMatchCountdown(sec =>
            {
                if(sec <= 1)
                {
                    window.clearInterval(findIv);
                    window.clearInterval(countIv);
                    setEquippedPowers([ null, null, null ]);
                    setPreraceCountdown(7);
                    setScreen('prerace');
                    return 0;
                }
                return sec - 1;
            });
        }, 1000);

        return () => { window.clearInterval(findIv); window.clearInterval(countIv); };
    }, [ screen ]);

    // ==================== PRE-RACE CUSTOMISATION COUNTDOWN (IMAGE 8) ====================
    const launchRaceNow = useCallback(async () =>
    {
        const usedPowers = equippedPowers.filter(Boolean) as PowerupType[];
        setScreen('loading');
        try
        {
            if(!practiceMode)
            {
                await fetch('/api/games/speedway/start', { method: 'POST', credentials: 'include' });
                if(usedPowers.length > 0)
                {
                    await fetch('/api/games/speedway/consume-powerups', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ powerups: usedPowers })
                    });
                }
            }
            else if(usedPowers.length > 0)
            {
                // Practice mode does not consume paid powerups from stash
                setStash(prev =>
                {
                    const restored = { ...prev };
                    for(const pu of usedPowers) restored[pu] = (restored[pu] || 0) + 1;
                    return restored;
                });
            }
        }
        catch {}
        window.setTimeout(() =>
        {
            setRaceFinished(false);
            setFinishReward(null);
            setFinalStandings([]);
            setStartBanner('3');
            keysRef.current = { gas: false, brake: false, left: false, right: false, useSlot: -1, horn: false, pressedSpaceOnce: false };
            setScreen('racing');
        }, 650);
    }, [ equippedPowers, practiceMode ]);

    useEffect(() =>
    {
        if(screen !== 'prerace') return;
        if(preraceCountdown <= 0)
        {
            launchRaceNow();
            return;
        }
        const t = window.setTimeout(() => setPreraceCountdown(c => c - 1), 1000);
        return () => window.clearTimeout(t);
    }, [ screen, preraceCountdown, launchRaceNow ]);

    const equipPowerFromStash = useCallback((pu: PowerupType) =>
    {
        if((stash[pu] || 0) <= 0) return;
        const freeIdx = equippedPowers.findIndex(p => p === null);
        if(freeIdx < 0) return;
        setStash(prev => ({ ...prev, [pu]: Math.max(0, prev[pu] - 1) }));
        setEquippedPowers(prev => prev.map((v, i) => i === freeIdx ? pu : v));
    }, [ stash, equippedPowers ]);

    const unequipPowerToStash = useCallback((slotIdx: number) =>
    {
        const pu = equippedPowers[slotIdx];
        if(!pu) return;
        setEquippedPowers(prev => prev.map((v, i) => i === slotIdx ? null : v));
        setStash(prev => ({ ...prev, [pu]: prev[pu] + 1 }));
    }, [ equippedPowers ]);

    useEffect(() =>
    {
        if(startBanner !== 'fading') return;
        const t = window.setTimeout(() => setStartBanner('hidden'), 380);
        return () => window.clearTimeout(t);
    }, [ startBanner ]);

    // ==================== LIVE RACE KEYBOARD CONTROLS ====================
    useEffect(() =>
    {
        if(screen !== 'racing') return;
        const onDown = (e: KeyboardEvent) =>
        {
            if(e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')
            {
                e.preventDefault();
                keysRef.current.gas = true;
                keysRef.current.pressedSpaceOnce = true;
            }
            if(e.code === 'ArrowDown' || e.code === 'KeyS')
            {
                e.preventDefault();
                keysRef.current.brake = true;
            }
            if(e.code === 'ArrowLeft' || e.code === 'KeyA')
            {
                e.preventDefault();
                keysRef.current.left = true;
            }
            if(e.code === 'ArrowRight' || e.code === 'KeyD')
            {
                e.preventDefault();
                keysRef.current.right = true;
            }
            if(e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); keysRef.current.useSlot = 0; }
            if(e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); keysRef.current.useSlot = 1; }
            if(e.code === 'Digit3' || e.code === 'Numpad3') { e.preventDefault(); keysRef.current.useSlot = 2; }
            if(e.code === 'KeyF') { e.preventDefault(); keysRef.current.useSlot = 0; }
            if(e.code === 'KeyH') { e.preventDefault(); keysRef.current.horn = true; }
        };
        const onUp = (e: KeyboardEvent) =>
        {
            if(e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')
            {
                keysRef.current.gas = false;
            }
            if(e.code === 'ArrowDown' || e.code === 'KeyS')
            {
                keysRef.current.brake = false;
            }
            if(e.code === 'ArrowLeft' || e.code === 'KeyA')
            {
                keysRef.current.left = false;
            }
            if(e.code === 'ArrowRight' || e.code === 'KeyD')
            {
                keysRef.current.right = false;
            }
        };
        window.addEventListener('keydown', onDown);
        window.addEventListener('keyup', onUp);
        return () =>
        {
            window.removeEventListener('keydown', onDown);
            window.removeEventListener('keyup', onUp);
            keysRef.current = { gas: false, brake: false, left: false, right: false, useSlot: -1, horn: false, pressedSpaceOnce: false };
        };
    }, [ screen ]);

    // ==================== LIVE RACE ENGINE & CANVAS LOOP (IMAGES 3, 4, 5) ====================
    useEffect(() =>
    {
        if(screen !== 'racing') return;
        const canvas = raceCanvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const { samples, totalLen } = buildSpline(selectedTrack.points, WORLD_W, WORLD_H);
        const startSp = sampleAt(samples, totalLen, 20);
        const initAngle = Math.atan2(startSp.ty, startSp.tx);
        const BARRIER_HALF_W = ROAD_HALF_W + 46;
        const CAR_COLLIDE_DIST = 42;
        const PICKUP_TYPES: PowerupType[] = [ 'boost', 'glue', 'missile' ];

        const spawnPickup = (id: number, minIdx = 22): TrackPickup =>
        {
            const idx = minIdx + Math.floor(Math.random() * Math.max(10, samples.length - minIdx - 18));
            const sp = samples[idx % samples.length];
            const lat = (Math.random() * 2 - 1) * (ROAD_HALF_W - 28);
            return {
                id,
                wx: sp.wx + sp.nx * lat,
                wy: sp.wy + sp.ny * lat,
                type: PICKUP_TYPES[Math.floor(Math.random() * PICKUP_TYPES.length)],
                respawnTimer: 0,
                phase: Math.random() * Math.PI * 2
            };
        };

        const chosenCar = CARS.find(c => c.id === activeSlot.carId) || CARS[0];
        const makeGridPos = (slot: number) =>
        {
            const off = SLOT_OFFSETS[slot] || 0;
            return {
                wx: startSp.wx + startSp.nx * off,
                wy: startSp.wy + startSp.ny * off,
                off
            };
        };

        const meGrid = makeGridPos(2);
        const racers: Racer[] = [
            {
                id: 'me',
                name: myUsername,
                figure: myFigure,
                isHuman: true,
                color: activeSlot.paint,
                carId: activeSlot.carId,
                particle: activeSlot.particle,
                flag: activeSlot.flag,
                horn: activeSlot.horn,
                slot: 2,
                wx: meGrid.wx,
                wy: meGrid.wy,
                heading: initAngle,
                steerVisual: 0,
                splineIdx: 0,
                lastTrackDist: startSp.dist,
                s: 16,
                speed: 0,
                visualAngle: initAngle,
                lap: 1,
                lapStartMs: 0,
                bestLapMs: 0,
                finished: false,
                finishMs: 0,
                spinTimer: 0,
                spinAngle: 0,
                spinGrace: 0,
                collideCooldown: 0,
                overSpeedTime: 0,
                boostTimer: 0,
                slowTimer: 0,
                hornTimer: 0,
                powerups: [ ...equippedPowers ],
                aiSkill: 1,
                aiTargetLat: 0,
                aiLatTimer: 0
            },
            ...(practiceMode ? AI_PILOTS.slice(0, 2) : AI_PILOTS).map((ai, idx) =>
            {
                const slot = idx < 2 ? idx : idx + 1;
                const grid = makeGridPos(slot);
                return {
                    id: `ai-${ idx }`,
                    name: ai.name,
                    figure: ai.figure,
                    isHuman: false,
                    color: ai.color,
                    carId: ai.carId,
                    particle: 'smoke' as ParticleId,
                    flag: (idx === 0 ? 'checkered' : 'none') as FlagId,
                    horn: 'classic' as HornId,
                    slot,
                    wx: grid.wx,
                    wy: grid.wy,
                    heading: initAngle,
                    steerVisual: 0,
                    splineIdx: 0,
                    lastTrackDist: startSp.dist,
                    s: 16,
                    speed: 0,
                    visualAngle: initAngle,
                    lap: 1,
                    lapStartMs: 0,
                    bestLapMs: 0,
                    finished: false,
                    finishMs: 0,
                    spinTimer: 0,
                    spinAngle: 0,
                    spinGrace: 0,
                    collideCooldown: 0,
                    overSpeedTime: 0,
                    boostTimer: 0,
                    slowTimer: 0,
                    hornTimer: 0,
                    powerups: [ 'boost', null, null ] as Array<PowerupType | null>,
                    aiSkill: ai.skill,
                    aiTargetLat: grid.off * 0.7,
                    aiLatTimer: 1.5 + idx * 0.6
                };
            })
        ];

        const pickups: TrackPickup[] = Array.from({ length: 10 }, (_, idx) => spawnPickup(idx + 1, 20));
        const skidMarks: SkidMark[] = [];
        const hazards: Hazard[] = [];
        const missiles: MissileProjectile[] = [];
        const explosions: ExplosionFx[] = [];
        const particles: ExhaustParticle[] = [];
        let nextHazardId = 1;
        let nextMissileId = 1;
        let particleBandSeq = 0;
        let powerupsUsed = 0;
        let countdownLeft = 3.1;
        let lastDigit = 4;
        let goPhaseTimer = 0;
        let startTimeMs = 0;
        let humanFinished = false;
        let camIx = 0;
        let camIy = 0;
        let camInit = false;

        const resizeCanvas = () =>
        {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.max(1, Math.round(rect.width * dpr));
            canvas.height = Math.max(1, Math.round(rect.height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const loadIm = (src: string) => { const im = new Image(); im.src = src; return im; };
        const groundIm = loadIm(selectedTrack.groundImg);
        const fxGlueIm = loadIm(fxGlueImg);
        const treeIm = loadIm(selectedTrack.id === 'arctic' ? propSnowPinesImg : propTree1Img);
        const pineIm = loadIm(propPineImg);
        const barrelIm = loadIm(propBarrelImg);
        const gar1Im = loadIm(propGarage1Img);
        const pickupImgs: Record<PowerupType, HTMLImageElement> = {
            boost: loadIm(puBoostImg),
            glue: loadIm(puGlueImg),
            missile: loadIm(puMissileImg)
        };

        // Roadside props safely outside track + start-line tree cluster & billboards (Images 3 & 4!)
        const props: Array<{ wx: number; wy: number; ix: number; iy: number; im: HTMLImageElement; scale?: number }> = [];
        for(let i = 0; i < 42; i++)
        {
            const wx = 90 + ((i * 467) % (WORLD_W - 180));
            const wy = 90 + ((i * 337) % (WORLD_H - 180));
            const tooClose = samples.some(sp => Math.hypot(sp.wx - wx, sp.wy - wy) < BARRIER_HALF_W + 46);
            if(!tooClose)
            {
                const iso = toIso(wx, wy);
                props.push({
                    wx,
                    wy,
                    ix: iso.ix,
                    iy: iso.iy,
                    im: i % 5 === 0 ? barrelIm : (i % 3 === 0 ? pineIm : treeIm)
                });
            }
        }
        // Iconic brick garage near start/finish plaza
        const s0 = samples[0];
        const garWx = s0.wx - s0.nx * (ROAD_HALF_W + 125) - s0.tx * 95;
        const garWy = s0.wy - s0.ny * (ROAD_HALF_W + 125) - s0.ty * 95;
        const garIso = toIso(garWx, garWy);
        props.push({ wx: garWx, wy: garWy, ix: garIso.ix, iy: garIso.iy, im: gar1Im, scale: 0.72 });

        const maxSpeedBase = 590 * chosenCar.topSpeed;
        const gripMul = (selectedTrack.id === 'arctic' ? 0.88 : 1.0) * chosenCar.grip;

        const triggerSpinout = (r: Racer, dur = 0.92, speedMul = 0.48) =>
        {
            r.spinTimer = Math.max(r.spinTimer, dur);
            r.spinAngle = 0;
            r.overSpeedTime = 0;
            r.speed *= speedMul;
            if(r.isHuman) playSfx('spin', mutedRef.current);
        };

        const firePowerup = (r: Racer, slotIdx: number) =>
        {
            if(slotIdx < 0 || slotIdx >= r.powerups.length) return;
            const pu = r.powerups[slotIdx];
            if(!pu) return;
            r.powerups[slotIdx] = null;
            if(r.isHuman) powerupsUsed++;

            if(pu === 'boost')
            {
                r.boostTimer = 2.6;
                if(r.isHuman) playSfx('boost', mutedRef.current);
            }
            else if(pu === 'glue')
            {
                hazards.push({
                    id: nextHazardId++,
                    wx: r.wx - Math.cos(r.heading) * 40,
                    wy: r.wy - Math.sin(r.heading) * 40,
                    ownerId: r.id,
                    life: 20
                });
                if(r.isHuman) playSfx('tick', mutedRef.current);
            }
            else if(pu === 'missile')
            {
                const ahead = racers
                    .filter(o => o.id !== r.id && !o.finished && o.s > r.s)
                    .sort((a, b) => a.s - b.s)[0];
                const fallbackTarget = ahead || racers
                    .filter(o => o.id !== r.id && !o.finished)
                    .sort((a, b) => Math.hypot(a.wx - r.wx, a.wy - r.wy) - Math.hypot(b.wx - r.wx, b.wy - r.wy))[0] || null;

                const cosH = Math.cos(r.heading);
                const sinH = Math.sin(r.heading);
                const mWx = r.wx + cosH * 36;
                const mWy = r.wy + sinH * 36;
                missiles.push({
                    id: nextMissileId++,
                    wx: mWx,
                    wy: mWy,
                    heading: r.heading,
                    speed: Math.max(820, Math.abs(r.speed) + 340),
                    ownerId: r.id,
                    targetId: fallbackTarget ? fallbackTarget.id : null,
                    life: 5.5,
                    trailAcc: 0
                });
                for(let k = 0; k < 6; k++)
                {
                    particles.push({
                        wx: mWx + (Math.random() - 0.5) * 10,
                        wy: mWy + (Math.random() - 0.5) * 10,
                        wz: 12,
                        r: 14 + Math.random() * 5,
                        alpha: 0.95,
                        color: k % 2 === 0 ? '#f97316' : '#e2e8f0',
                        kind: k % 2 === 0 ? 'spin' : 'smoke',
                        rot: Math.random() * 6,
                        bandIdx: 0
                    });
                }
                if(r.isHuman) playSfx('missile_launch', mutedRef.current);
            }
        };

        const submitFinish = async () =>
        {
            const ordered = [ ...racers ].sort((a, b) =>
            {
                if(a.finished && b.finished) return a.finishMs - b.finishMs;
                if(a.finished) return -1;
                if(b.finished) return 1;
                return b.s - a.s;
            });
            const podiumRows = ordered.map((r, idx) => ({
                id: r.id,
                name: r.name,
                isHuman: r.isHuman,
                pos: idx + 1,
                fullUrl: avatarBundlesRef.current.get(r.id)?.fullUrl || ''
            }));
            setFinalStandings(podiumRows);

            const meRow = podiumRows.find(x => x.isHuman);
            const me = racers[0];
            const finalPos = Math.max(1, Math.min(4, meRow?.pos || 4));
            const clampedBestLap = Math.max(4000, Math.min(200000, Math.round(me.bestLapMs || 15000)));
            const clampedPowerups = Math.max(0, Math.min(30, powerupsUsed));

            if(!practiceMode)
            {
                const basePointsByPos: Record<number, number> = { 1: 120, 2: 80, 3: 50, 4: 25 };
                const speedBonus = Math.max(0, Math.min(40, Math.round((25000 - clampedBestLap) / 400)));
                const instantScore = (basePointsByPos[finalPos] || 25) + speedBonus + Math.min(20, clampedPowerups * 4);
                const instantCredits = finalPos === 1 ? 15 : (finalPos === 2 ? 8 : (finalPos === 3 ? 5 : 2));
                const instantDuckets = finalPos === 1 ? 35 : (finalPos === 2 ? 20 : 10);
                setFinishReward({
                    score: instantScore,
                    credits: instantCredits,
                    duckets: instantDuckets
                });
            }

            setRaceFinished(true);
            playSfx('win', mutedRef.current);

            // Practice mode grants no points, no economy rewards, and no achievements
            if(practiceMode) return;

            try
            {
                const res = await fetch('/api/games/speedway/finish', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        position: finalPos,
                        trackName: selectedTrack.name,
                        carId: chosenCar.id,
                        totalTimeMs: me.finishMs || 60000,
                        bestLapMs: clampedBestLap,
                        powerupsUsed: clampedPowerups
                    })
                });
                const json = await res.json();
                if(json?.success)
                {
                    setFinishReward({
                        score: json.score,
                        credits: json.reward_credits,
                        duckets: json.reward_duckets
                    });
                    if(Array.isArray(json.unlocked_achievements))
                    {
                        json.unlocked_achievements.forEach((ach: { badge?: string; title?: string }, i: number) =>
                        {
                            if(!ach?.badge) return;
                            window.setTimeout(() =>
                            {
                                window.dispatchEvent(new CustomEvent('habbten-badge-unlocked', { detail: { badgeCode: ach.badge, title: ach.title } }));
                            }, 350 + i * 120);
                        });
                    }
                }
            }
            catch {}
        };

        let raf = 0;
        let lastTs = performance.now();
        let hudAcc = 0;
        const engineAudio = new CarEngineAudio();
        engineAudio.start(mutedRef.current);

        const tick = (now: number) =>
        {
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
            lastTs = now;
            const vw = canvas.getBoundingClientRect().width || 960;
            const vh = canvas.getBoundingClientRect().height || 600;

            if(countdownLeft > 0)
            {
                countdownLeft = Math.max(0, countdownLeft - dt);
                const dig = Math.ceil(countdownLeft);
                if(dig !== lastDigit && dig > 0)
                {
                    lastDigit = dig;
                    setStartBanner(dig === 3 ? '3' : (dig === 2 ? '2' : '1'));
                    playSfx('countdown', mutedRef.current);
                }
                if(countdownLeft <= 0)
                {
                    startTimeMs = now;
                    goPhaseTimer = 1.0;
                    setStartBanner('go');
                    playSfx('go', mutedRef.current);
                    for(const r of racers) r.lapStartMs = now;
                }
            }
            else
            {
                // Manage GO! -> press spacebar! -> smooth fade out when Space is pressed!
                if(goPhaseTimer > 0)
                {
                    goPhaseTimer -= dt;
                    if(goPhaseTimer <= 0)
                    {
                        if(keysRef.current.pressedSpaceOnce) setStartBanner('hidden');
                        else setStartBanner('space');
                    }
                }
                else if(keysRef.current.pressedSpaceOnce)
                {
                    setStartBanner(prev => (prev === 'space' || prev === 'go') ? 'fading' : prev);
                }

                const me = racers[0];
                if(keysRef.current.horn)
                {
                    keysRef.current.horn = false;
                    me.hornTimer = 1.0;
                    playSfx('beep', mutedRef.current, me.horn);
                }
                if(keysRef.current.useSlot >= 0)
                {
                    const idx = keysRef.current.useSlot;
                    keysRef.current.useSlot = -1;
                    firePowerup(me, idx);
                }

                for(let i = hazards.length - 1; i >= 0; i--)
                {
                    hazards[i].life -= dt;
                    if(hazards[i].life <= 0) hazards.splice(i, 1);
                }
                for(let i = explosions.length - 1; i >= 0; i--)
                {
                    explosions[i].age += dt;
                    if(explosions[i].age >= explosions[i].maxAge) explosions.splice(i, 1);
                }
                for(let i = missiles.length - 1; i >= 0; i--)
                {
                    const m = missiles[i];
                    m.life -= dt;

                    // Home smoothly toward target rival car!
                    if(m.targetId)
                    {
                        const target = racers.find(o => o.id === m.targetId && !o.finished);
                        if(target)
                        {
                            const desired = Math.atan2(target.wy - m.wy, target.wx - m.wx);
                            const err = normalizeAngle(desired - m.heading);
                            m.heading = normalizeAngle(m.heading + Math.max(-5.8 * dt, Math.min(5.8 * dt, err * 6.5 * dt)));
                        }
                    }

                    m.wx += Math.cos(m.heading) * m.speed * dt;
                    m.wy += Math.sin(m.heading) * m.speed * dt;

                    // Dense fiery rocket smoke trail behind flying missile
                    m.trailAcc += dt;
                    if(m.trailAcc >= 0.018)
                    {
                        m.trailAcc = 0;
                        const cosM = Math.cos(m.heading);
                        const sinM = Math.sin(m.heading);
                        particles.push(
                            {
                                wx: m.wx - cosM * 16 + (Math.random() - 0.5) * 4,
                                wy: m.wy - sinM * 16 + (Math.random() - 0.5) * 4,
                                wz: 15,
                                r: 12 + Math.random() * 4,
                                alpha: 0.95,
                                color: Math.random() < 0.55 ? '#f97316' : '#facc15',
                                kind: 'spin',
                                rot: Math.random() * 6,
                                bandIdx: 0
                            },
                            {
                                wx: m.wx - cosM * 26 + (Math.random() - 0.5) * 6,
                                wy: m.wy - sinM * 26 + (Math.random() - 0.5) * 6,
                                wz: 14,
                                r: 15 + Math.random() * 5,
                                alpha: 0.78,
                                color: '#e2e8f0',
                                kind: 'smoke',
                                rot: Math.random() * 6,
                                bandIdx: 0
                            }
                        );
                    }

                    // Impact check against any rival racer
                    let hit = false;
                    for(const o of racers)
                    {
                        if(o.id === m.ownerId || o.finished) continue;
                        if(Math.hypot(o.wx - m.wx, o.wy - m.wy) < 38)
                        {
                            hit = true;
                            explosions.push({ wx: o.wx, wy: o.wy, age: 0, maxAge: 0.65 });
                            triggerSpinout(o, 1.15, 0.34);
                            for(let k = 0; k < 14; k++)
                            {
                                const ang = (k / 14) * Math.PI * 2;
                                const rad = 10 + Math.random() * 24;
                                particles.push({
                                    wx: o.wx + Math.cos(ang) * rad,
                                    wy: o.wy + Math.sin(ang) * rad,
                                    wz: 10 + Math.random() * 14,
                                    r: 15 + Math.random() * 8,
                                    alpha: 0.98,
                                    color: k % 3 === 0 ? '#ef4444' : (k % 3 === 1 ? '#facc15' : '#f97316'),
                                    kind: k % 4 === 0 ? 'stars' : 'spin',
                                    rot: Math.random() * 6,
                                    bandIdx: 0
                                });
                            }
                            if(m.ownerId === 'me' || o.isHuman) playSfx('explosion', mutedRef.current);
                            break;
                        }
                    }

                    if(hit || m.life <= 0)
                    {
                        if(!hit) explosions.push({ wx: m.wx, wy: m.wy, age: 0, maxAge: 0.45 });
                        missiles.splice(i, 1);
                    }
                }
                for(let i = particles.length - 1; i >= 0; i--)
                {
                    particles[i].r += dt * (particles[i].kind === 'rainbow' ? 7 : 14);
                    particles[i].wz += dt * 10;
                    particles[i].rot += dt * (particles[i].kind === 'stars' ? 3.5 : 0.7);
                    particles[i].alpha -= dt * (particles[i].kind === 'rainbow' ? 1.05 : 1.32);
                    if(particles[i].alpha <= 0) particles.splice(i, 1);
                }
                for(let i = skidMarks.length - 1; i >= 0; i--)
                {
                    skidMarks[i].alpha -= dt * 0.14;
                    if(skidMarks[i].alpha <= 0) skidMarks.splice(i, 1);
                }
                for(const pk of pickups)
                {
                    pk.phase += dt * 3.8;
                    if(pk.respawnTimer > 0)
                    {
                        pk.respawnTimer = Math.max(0, pk.respawnTimer - dt);
                        if(pk.respawnTimer <= 0)
                        {
                            const fresh = spawnPickup(pk.id, 18);
                            pk.wx = fresh.wx;
                            pk.wy = fresh.wy;
                            pk.type = fresh.type;
                        }
                    }
                }

                for(const r of racers)
                {
                    if(r.boostTimer > 0) r.boostTimer = Math.max(0, r.boostTimer - dt);
                    if(r.slowTimer > 0) r.slowTimer = Math.max(0, r.slowTimer - dt);
                    if(r.hornTimer > 0) r.hornTimer = Math.max(0, r.hornTimer - dt);
                    if(r.spinGrace > 0) r.spinGrace = Math.max(0, r.spinGrace - dt);
                    if(r.collideCooldown > 0) r.collideCooldown = Math.max(0, r.collideCooldown - dt);

                    const nearest = findNearestSpline(samples, r.wx, r.wy, r.splineIdx);
                    r.splineIdx = nearest.idx;
                    const sp = nearest.sp;
                    const spAhead = sampleAt(samples, totalLen, sp.dist + 165);
                    const maxCurv = Math.max(sp.curvature, spAhead.curvature * 0.78);
                    const offRoad = Math.abs(nearest.lat) > ROAD_HALF_W - 4;
                    const prevWx = r.wx;
                    const prevWy = r.wy;

                    let steerInput = 0;

                    if(r.spinTimer > 0)
                    {
                        r.spinTimer = Math.max(0, r.spinTimer - dt);
                        r.spinAngle += dt * 15.5;
                        r.steerVisual *= Math.pow(0.05, dt);
                        r.speed = Math.max(70, r.speed * Math.pow(0.28, dt));
                        if(r.spinTimer <= 0)
                        {
                            r.spinGrace = 1.25;
                            r.overSpeedTime = 0;
                            // Gently realign nose somewhat toward track forward direction after trompo recovery
                            const trackAng = Math.atan2(sp.ty, sp.tx);
                            r.heading = lerpAngle(r.heading, trackAng, 0.55);
                        }
                        if(Math.random() < 0.75)
                        {
                            particles.push({
                                wx: r.wx + (Math.random() - 0.5) * 18,
                                wy: r.wy + (Math.random() - 0.5) * 18,
                                wz: 4,
                                r: 12 + Math.random() * 6,
                                alpha: 0.88,
                                color: '#e2e8f0',
                                kind: 'spin',
                                rot: Math.random() * 6,
                                bandIdx: 0
                            });
                        }
                    }
                    else
                    {
                        r.spinAngle = 0;
                        let gas = false;
                        let brake = false;

                        if(r.finished)
                        {
                            // Auto-cruise gently along the track after crossing finish while Podium is open
                            gas = r.speed < 210;
                            const aimSp = sampleAt(samples, totalLen, sp.dist + 150);
                            const desiredAng = Math.atan2(aimSp.wy - r.wy, aimSp.wx - r.wx);
                            steerInput = Math.max(-1, Math.min(1, normalizeAngle(desiredAng - r.heading) * 2.2));
                        }
                        else if(r.isHuman)
                        {
                            gas = keysRef.current.gas;
                            brake = keysRef.current.brake;
                            steerInput = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
                        }
                        else
                        {
                            // Free-steering AI pilot: adjusts lane, hunts nearby pickups, avoids glue!
                            r.aiLatTimer -= dt;
                            if(r.aiLatTimer <= 0)
                            {
                                r.aiLatTimer = 1.6 + Math.random() * 2.2;
                                r.aiTargetLat = (Math.random() * 2 - 1) * (ROAD_HALF_W - 34);
                            }

                            // Steer toward a nearby road power-up if AI has a free slot
                            if(r.powerups.some(p => p === null))
                            {
                                for(const pk of pickups)
                                {
                                    if(pk.respawnTimer > 0) continue;
                                    const d = Math.hypot(pk.wx - r.wx, pk.wy - r.wy);
                                    if(d < 210)
                                    {
                                        const toPkDot = (pk.wx - r.wx) * sp.tx + (pk.wy - r.wy) * sp.ty;
                                        if(toPkDot > 25)
                                        {
                                            r.aiTargetLat = Math.max(-(ROAD_HALF_W - 24), Math.min(ROAD_HALF_W - 24, (pk.wx - sp.wx) * sp.nx + (pk.wy - sp.wy) * sp.ny));
                                            break;
                                        }
                                    }
                                }
                            }

                            const lookAhead = 125 + Math.min(85, r.speed * 0.16);
                            const aimSp = sampleAt(samples, totalLen, sp.dist + lookAhead);
                            const txW = aimSp.wx + aimSp.nx * r.aiTargetLat;
                            const tyW = aimSp.wy + aimSp.ny * r.aiTargetLat;
                            const desiredAng = Math.atan2(tyW - r.wy, txW - r.wx);
                            const angErr = normalizeAngle(desiredAng - r.heading);
                            steerInput = Math.max(-1, Math.min(1, angErr * 2.45));

                            const aiCurveCap = maxCurv > 0.0030
                                ? Math.max(290, (1.85 / Math.max(0.0030, maxCurv)) * 0.72 * gripMul)
                                : maxSpeedBase;
                            const aiTargetSpd = Math.min(maxSpeedBase * r.aiSkill, aiCurveCap * (0.94 + Math.random() * 0.05));
                            gas = r.speed < aiTargetSpd && Math.abs(angErr) < 1.15;
                            brake = r.speed > aiTargetSpd + 95;

                            if(r.powerups.some(Boolean) && Math.random() < dt * 0.18)
                            {
                                const pi = r.powerups.findIndex(Boolean);
                                if(pi >= 0) firePowerup(r, pi);
                            }
                        }

                        r.steerVisual += (steerInput - r.steerVisual) * Math.min(1, dt * 13);

                        const surfaceMul = offRoad ? 0.62 : 1.0;
                        const topSpd = maxSpeedBase * surfaceMul * (r.boostTimer > 0 ? 1.28 : 1) * (r.slowTimer > 0 ? 0.56 : 1);
                        if(gas)
                        {
                            r.speed = Math.min(topSpd, r.speed + (offRoad ? 310 : 470) * dt);
                        }
                        else if(brake)
                        {
                            r.speed = Math.max(-135, r.speed - 740 * dt);
                        }
                        else
                        {
                            if(r.speed > 0) r.speed = Math.max(0, r.speed - (offRoad ? 540 : 340) * dt);
                            else if(r.speed < 0) r.speed = Math.min(0, r.speed + 520 * dt);
                        }

                        // True free steering: turning left/right physically rotates car heading across the whole track!
                        if(Math.abs(r.speed) > 10 && Math.abs(steerInput) > 0.01)
                        {
                            const speedFactor = Math.min(1, Math.abs(r.speed) / 135);
                            const agility = (2.35 + 0.55 * (1 - Math.min(1, Math.abs(r.speed) / maxSpeedBase))) * gripMul;
                            const dirSign = r.speed >= 0 ? 1 : -1;
                            r.heading = normalizeAngle(r.heading + steerInput * agility * speedFactor * dt * dirSign);
                        }

                        // Extreme over-speed hard steering on tight curves triggers a drift trompo!
                        const sharpDriftOver = !r.finished
                            && Math.abs(steerInput) > 0.65
                            && r.speed > maxSpeedBase * 0.94
                            && maxCurv > 0.0038
                            && r.boostTimer <= 0
                            && r.spinGrace <= 0;
                        if(sharpDriftOver)
                        {
                            r.overSpeedTime += dt;
                            if(r.overSpeedTime >= 0.52)
                            {
                                triggerSpinout(r, 0.85, 0.52);
                            }
                        }
                        else
                        {
                            r.overSpeedTime = Math.max(0, r.overSpeedTime - dt * 2.2);
                        }

                        // Exhaust trail particles matching Garage icon (real sprites + 6-color rainbow!)
                        if(Math.abs(r.speed) > 100 && r.particle !== 'none' && Math.random() < (r.particle === 'rainbow' ? 0.65 : 0.42))
                        {
                            const pColor = PARTICLE_OPTIONS.find(p => p.id === r.particle)?.color || '#bae6fd';
                            const cosH = Math.cos(r.heading);
                            const sinH = Math.sin(r.heading);
                            particles.push({
                                wx: r.wx - cosH * 28 + (Math.random() - 0.5) * 4,
                                wy: r.wy - sinH * 28 + (Math.random() - 0.5) * 4,
                                wz: 6,
                                r: r.particle === 'rainbow' ? 15 : (13 + Math.random() * 5),
                                alpha: 0.92,
                                color: pColor,
                                kind: r.particle,
                                rot: (Math.random() - 0.5) * 1.4,
                                bandIdx: particleBandSeq++
                            });
                        }

                        // Off-road grass puffs when straying onto grass shoulder
                        if(offRoad && Math.abs(r.speed) > 90 && Math.random() < 0.45)
                        {
                            particles.push({
                                wx: r.wx - Math.cos(r.heading) * 18 + (Math.random() - 0.5) * 12,
                                wy: r.wy - Math.sin(r.heading) * 18 + (Math.random() - 0.5) * 12,
                                wz: 3,
                                r: 9 + Math.random() * 5,
                                alpha: 0.72,
                                color: '#65a30d',
                                kind: 'grass',
                                rot: 0,
                                bandIdx: 0
                            });
                        }
                    }

                    // Advance world coordinates freely along car heading
                    r.wx += Math.cos(r.heading) * r.speed * dt;
                    r.wy += Math.sin(r.heading) * r.speed * dt;

                    // Leave visible twin tire skid marks on hard turns or trompo spinouts!
                    if((Math.abs(r.steerVisual) > 0.42 && Math.abs(r.speed) > 230) || r.spinTimer > 0)
                    {
                        const cosH = Math.cos(r.heading);
                        const sinH = Math.sin(r.heading);
                        const sideX = -sinH * 13;
                        const sideY = cosH * 13;
                        skidMarks.push(
                            { x1: prevWx - cosH * 14 + sideX, y1: prevWy - sinH * 14 + sideY, x2: r.wx - cosH * 14 + sideX, y2: r.wy - sinH * 14 + sideY, alpha: 0.46 },
                            { x1: prevWx - cosH * 14 - sideX, y1: prevWy - sinH * 14 - sideY, x2: r.wx - cosH * 14 - sideX, y2: r.wy - sinH * 14 - sideY, alpha: 0.46 }
                        );
                        if(skidMarks.length > 220) skidMarks.splice(0, skidMarks.length - 220);
                    }

                    // Track boundary collision: going straight into a curve hits the outer barrier & bounces/spins out!
                    const postNear = findNearestSpline(samples, r.wx, r.wy, r.splineIdx);
                    r.splineIdx = postNear.idx;
                    const pSp = postNear.sp;
                    if(Math.abs(postNear.lat) > BARRIER_HALF_W)
                    {
                        const signLat = Math.sign(postNear.lat);
                        r.wx = pSp.wx + pSp.nx * (signLat * BARRIER_HALF_W);
                        r.wy = pSp.wy + pSp.ny * (signLat * BARRIER_HALF_W);

                        const impactDot = (Math.cos(r.heading) * pSp.nx + Math.sin(r.heading) * pSp.ny) * signLat;
                        const trackAng = Math.atan2(pSp.ty, pSp.tx);
                        r.heading = lerpAngle(r.heading, trackAng, 0.38);

                        if(r.speed > 300 && impactDot > 0.28 && r.spinTimer <= 0 && r.spinGrace <= 0)
                        {
                            triggerSpinout(r, 0.82, 0.48);
                        }
                        else
                        {
                            r.speed *= 0.78;
                            if(r.isHuman && impactDot > 0.25) playSfx('bump', mutedRef.current);
                        }
                    }

                    // Visual angle tracks actual steering heading directly
                    r.visualAngle = r.heading;

                    // Monotonic lap & progress calculation from track projection
                    const prevLapIdx = Math.floor(r.s / totalLen);
                    const rawDist = ((pSp.dist + postNear.along) % totalLen + totalLen) % totalLen;
                    let deltaDist = rawDist - r.lastTrackDist;
                    if(deltaDist < -totalLen * 0.5) deltaDist += totalLen;
                    else if(deltaDist > totalLen * 0.5) deltaDist -= totalLen;
                    r.lastTrackDist = rawDist;
                    r.s += deltaDist;

                    const newLapIdx = Math.floor(r.s / totalLen);
                    if(!r.finished && newLapIdx > prevLapIdx && r.s > totalLen * 0.85)
                    {
                        const lapMs = now - r.lapStartMs;
                        if(r.bestLapMs === 0 || lapMs < r.bestLapMs) r.bestLapMs = lapMs;
                        r.lapStartMs = now;
                        r.lap = newLapIdx + 1;
                        if(r.lap > TOTAL_LAPS)
                        {
                            r.finished = true;
                            r.finishMs = now - startTimeMs;
                            if(r.isHuman && !humanFinished)
                            {
                                humanFinished = true;
                                playSfx('finish_cheer', mutedRef.current);
                                submitFinish();
                            }
                        }
                        else if(r.isHuman)
                        {
                            playSfx('lap_cheer', mutedRef.current);
                        }
                    }

                    // Random road power-up pickup collection
                    if(!r.finished)
                    {
                        for(const pk of pickups)
                        {
                            if(pk.respawnTimer > 0) continue;
                            if(Math.hypot(r.wx - pk.wx, r.wy - pk.wy) < 36)
                            {
                                const freeIdx = r.powerups.findIndex(slot => slot === null);
                                if(freeIdx >= 0)
                                {
                                    r.powerups[freeIdx] = pk.type;
                                    pk.respawnTimer = 6.5;
                                    if(r.isHuman) playSfx('pickup', mutedRef.current);
                                    for(let k = 0; k < 5; k++)
                                    {
                                        particles.push({
                                            wx: pk.wx + (Math.random() - 0.5) * 20,
                                            wy: pk.wy + (Math.random() - 0.5) * 20,
                                            wz: 10 + Math.random() * 8,
                                            r: 14,
                                            alpha: 0.95,
                                            color: '#fde047',
                                            kind: 'stars',
                                            rot: Math.random() * 6,
                                            bandIdx: 0
                                        });
                                    }
                                }
                            }
                        }
                    }

                    // World-coordinate glue hazard collision
                    for(let i = hazards.length - 1; i >= 0; i--)
                    {
                        const hz = hazards[i];
                        if(hz.ownerId === r.id) continue;
                        if(Math.hypot(r.wx - hz.wx, r.wy - hz.wy) < 34)
                        {
                            r.slowTimer = 2.4;
                            hazards.splice(i, 1);
                            if(r.isHuman) playSfx('bump', mutedRef.current);
                        }
                    }
                }

                // Car-to-car collisions: clean separation + situational trompo spin-outs!
                for(let i = 0; i < racers.length; i++)
                {
                    for(let j = i + 1; j < racers.length; j++)
                    {
                        const a = racers[i];
                        const b = racers[j];
                        const dx = b.wx - a.wx;
                        const dy = b.wy - a.wy;
                        const dist = Math.hypot(dx, dy);
                        if(dist < CAR_COLLIDE_DIST)
                        {
                            const nx = dist > 0.01 ? dx / dist : 1;
                            const ny = dist > 0.01 ? dy / dist : 0;
                            const push = (CAR_COLLIDE_DIST - dist) * 0.54;
                            a.wx -= nx * push;
                            a.wy -= ny * push;
                            b.wx += nx * push;
                            b.wy += ny * push;

                            if(a.collideCooldown <= 0 && b.collideCooldown <= 0)
                            {
                                a.collideCooldown = 0.65;
                                b.collideCooldown = 0.65;

                                const avx = Math.cos(a.heading) * a.speed;
                                const avy = Math.sin(a.heading) * a.speed;
                                const bvx = Math.cos(b.heading) * b.speed;
                                const bvy = Math.sin(b.heading) * b.speed;
                                const relSpeed = Math.hypot(avx - bvx, avy - bvy);

                                const aPush = avx * nx + avy * ny;
                                const bPush = -(bvx * nx + bvy * ny);
                                const aBoostEdge = a.boostTimer > 0 && b.boostTimer <= 0;
                                const bBoostEdge = b.boostTimer > 0 && a.boostTimer <= 0;

                                // Burst impact smoke/stars at contact midpoint
                                const midX = (a.wx + b.wx) * 0.5;
                                const midY = (a.wy + b.wy) * 0.5;
                                for(let k = 0; k < 4; k++)
                                {
                                    particles.push({
                                        wx: midX + (Math.random() - 0.5) * 14,
                                        wy: midY + (Math.random() - 0.5) * 14,
                                        wz: 8,
                                        r: 13,
                                        alpha: 0.9,
                                        color: '#fde047',
                                        kind: k % 2 === 0 ? 'stars' : 'spin',
                                        rot: Math.random() * 6,
                                        bandIdx: 0
                                    });
                                }

                                if(aBoostEdge || (aPush > bPush + 70 && a.speed > 210))
                                {
                                    // A rams B hard -> B spins out!
                                    if(b.spinTimer <= 0) triggerSpinout(b, 0.92, 0.46);
                                    a.speed *= 0.88;
                                    if(a.isHuman) playSfx('bump', mutedRef.current);
                                }
                                else if(bBoostEdge || (bPush > aPush + 70 && b.speed > 210))
                                {
                                    // B rams A hard -> A spins out!
                                    if(a.spinTimer <= 0) triggerSpinout(a, 0.92, 0.46);
                                    b.speed *= 0.88;
                                    if(b.isHuman) playSfx('bump', mutedRef.current);
                                }
                                else if(relSpeed > 145 || (a.speed > 310 && b.speed > 310))
                                {
                                    // High-speed side-by-side or head-on collision -> BOTH cars spin out!
                                    if(a.spinTimer <= 0) triggerSpinout(a, 0.85, 0.54);
                                    if(b.spinTimer <= 0) triggerSpinout(b, 0.85, 0.54);
                                }
                                else
                                {
                                    // Gentle fender bump at lower speed -> knock apart without spinning
                                    a.speed *= 0.84;
                                    b.speed *= 0.84;
                                    if(a.isHuman || b.isHuman) playSfx('bump', mutedRef.current);
                                }
                            }
                        }
                    }
                }

                // Update HUD (~12 Hz)
                hudAcc += dt;
                if(hudAcc >= 0.08)
                {
                    hudAcc = 0;
                    const sorted = [ ...racers ].sort((a, b) =>
                    {
                        if(a.finished && b.finished) return a.finishMs - b.finishMs;
                        if(a.finished) return -1;
                        if(b.finished) return 1;
                        return b.s - a.s;
                    });
                    const totalRaceDist = totalLen * TOTAL_LAPS;
                    const meSpNow = samples[me.splineIdx] || samples[0];
                    const headingDot = Math.cos(me.heading) * meSpNow.tx + Math.sin(me.heading) * meSpNow.ty;
                    let wrongWay: 'none' | 'reverse' | 'wrong_way' = 'none';
                    if(!me.finished && me.spinTimer <= 0)
                    {
                        if(me.speed < -18) wrongWay = 'reverse';
                        else if(headingDot < -0.25 && me.speed > 25) wrongWay = 'wrong_way';
                    }
                    setRaceHud({
                        lap: Math.min(TOTAL_LAPS, Math.max(1, me.lap)),
                        pos: sorted.findIndex(x => x.isHuman) + 1,
                        speedPct: Math.min(100, Math.round((Math.abs(me.speed) / (maxSpeedBase * 1.12)) * 100)),
                        powerups: [ ...me.powerups ],
                        wrongWay,
                        standings: sorted.map(r => ({
                            id: r.id,
                            name: r.name,
                            isHuman: r.isHuman,
                            progress: Math.max(0, Math.min(100, (r.s / totalRaceDist) * 100)),
                            headUrl: avatarBundlesRef.current.get(r.id)?.headUrl || ''
                        }))
                    });
                }
            }

            // Update live dynamic car engine hum matching speed, boost & spinout
            const me = racers[0];
            engineAudio.update(Math.abs(me.speed) / maxSpeedBase, me.boostTimer > 0, me.spinTimer > 0, mutedRef.current || humanFinished);

            // Smooth isometric camera tracking player's true free-roaming position & heading!
            const lookDist = humanFinished ? 20 : 88;
            const targetIso = toIso(me.wx + Math.cos(me.heading) * lookDist, me.wy + Math.sin(me.heading) * lookDist);
            if(!camInit) { camIx = targetIso.ix; camIy = targetIso.iy; camInit = true; }
            else
            {
                const sm = 1 - Math.pow(0.004, dt);
                camIx += (targetIso.ix - camIx) * sm;
                camIy += (targetIso.iy - camIy) * sm;
            }

            const camZoom = Math.min(1, Math.max(0.56, Math.min(vw / 780, vh / 450)));
            const camOffsetX = (vw * 0.5) / camZoom - camIx;
            const camOffsetY = (vh * 0.50) / camZoom - camIy;

            // ==================== RENDER ISOMETRIC SPEEDWAY MAP ====================
            ctx.fillStyle = selectedTrack.groundFallback;
            ctx.fillRect(0, 0, vw, vh);

            ctx.save();
            ctx.scale(camZoom, camZoom);

            if(groundIm.complete && groundIm.naturalWidth > 0)
            {
                const pat = ctx.createPattern(groundIm, 'repeat');
                if(pat)
                {
                    ctx.save();
                    ctx.translate(camOffsetX % groundIm.naturalWidth, camOffsetY % groundIm.naturalHeight);
                    ctx.fillStyle = pat;
                    ctx.fillRect(
                        -groundIm.naturalWidth * 2,
                        -groundIm.naturalHeight * 2,
                        (vw / camZoom) + groundIm.naturalWidth * 4,
                        (vh / camZoom) + groundIm.naturalHeight * 4
                    );
                    ctx.restore();
                }
            }

            ctx.translate(camOffsetX, camOffsetY);

            // 1. Alternating Red/White 3D Isometric Kerbs
            const step = 3;
            for(let i = 0; i < samples.length; i += step)
            {
                const a = samples[i];
                const b = samples[(i + step) % samples.length];
                const kerbCol = Math.floor(i / step) % 2 === 0 ? selectedTrack.curbA : selectedTrack.curbB;
                for(const side of [ -1, 1 ])
                {
                    const innerR = ROAD_HALF_W - 6;
                    const outerR = ROAD_HALF_W + 11;
                    const p1 = toIso(a.wx + a.nx * innerR * side, a.wy + a.ny * innerR * side);
                    const p2 = toIso(a.wx + a.nx * outerR * side, a.wy + a.ny * outerR * side);
                    const p3 = toIso(b.wx + b.nx * outerR * side, b.wy + b.ny * outerR * side);
                    const p4 = toIso(b.wx + b.nx * innerR * side, b.wy + b.ny * innerR * side);
                    ctx.beginPath();
                    ctx.moveTo(p1.ix, p1.iy);
                    ctx.lineTo(p2.ix, p2.iy);
                    ctx.lineTo(p3.ix, p3.iy);
                    ctx.lineTo(p4.ix, p4.iy);
                    ctx.closePath();
                    ctx.fillStyle = kerbCol;
                    ctx.fill();
                    ctx.strokeStyle = '#18181b';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }

            // 2. Road Surface Strip
            for(let i = 0; i < samples.length; i++)
            {
                const a = samples[i];
                const b = samples[(i + 1) % samples.length];
                const r = ROAD_HALF_W - 5;
                const p1 = toIso(a.wx - a.nx * r, a.wy - a.ny * r);
                const p2 = toIso(a.wx + a.nx * r, a.wy + a.ny * r);
                const p3 = toIso(b.wx + b.nx * r, b.wy + b.ny * r);
                const p4 = toIso(b.wx - b.nx * r, b.wy - b.ny * r);
                ctx.beginPath();
                ctx.moveTo(p1.ix, p1.iy);
                ctx.lineTo(p2.ix, p2.iy);
                ctx.lineTo(p3.ix, p3.iy);
                ctx.lineTo(p4.ix, p4.iy);
                ctx.closePath();
                ctx.fillStyle = selectedTrack.roadColor;
                ctx.fill();
            }

            // 3. White road border lines + dashed racing center line
            for(const edge of [ -(ROAD_HALF_W - 9), ROAD_HALF_W - 9 ])
            {
                ctx.beginPath();
                samples.forEach((sp, i) =>
                {
                    const p = toIso(sp.wx + sp.nx * edge, sp.wy + sp.ny * edge);
                    if(i === 0) ctx.moveTo(p.ix, p.iy);
                    else ctx.lineTo(p.ix, p.iy);
                });
                ctx.closePath();
                ctx.strokeStyle = selectedTrack.roadEdgeLine;
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            ctx.save();
            ctx.setLineDash([ 14, 16 ]);
            ctx.beginPath();
            samples.forEach((sp, i) =>
            {
                const p = toIso(sp.wx, sp.wy);
                if(i === 0) ctx.moveTo(p.ix, p.iy);
                else ctx.lineTo(p.ix, p.iy);
            });
            ctx.closePath();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();

            // 3B. Tire skid marks left on hard turns and spinouts
            for(const sk of skidMarks)
            {
                const p1 = toIso(sk.x1, sk.y1);
                const p2 = toIso(sk.x2, sk.y2);
                ctx.save();
                ctx.globalAlpha = Math.max(0, sk.alpha);
                ctx.strokeStyle = '#18181b';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(p1.ix, p1.iy);
                ctx.lineTo(p2.ix, p2.iy);
                ctx.stroke();
                ctx.restore();
            }

            // 4. Wide Checkered Start/Finish Line (Images 3, 4, 5!)
            for(let row = 0; row < 3; row++)
            {
                for(let col = -6; col < 6; col++)
                {
                    const u0 = -28 + row * 15;
                    const u1 = u0 + 15;
                    const v0 = col * 19;
                    const v1 = v0 + 19;
                    const c1 = toIso(s0.wx + s0.tx * u0 + s0.nx * v0, s0.wy + s0.ty * u0 + s0.ny * v0);
                    const c2 = toIso(s0.wx + s0.tx * u0 + s0.nx * v1, s0.wy + s0.ty * u0 + s0.ny * v1);
                    const c3 = toIso(s0.wx + s0.tx * u1 + s0.nx * v1, s0.wy + s0.ty * u1 + s0.ny * v1);
                    const c4 = toIso(s0.wx + s0.tx * u1 + s0.nx * v0, s0.wy + s0.ty * u1 + s0.ny * v0);
                    ctx.beginPath();
                    ctx.moveTo(c1.ix, c1.iy);
                    ctx.lineTo(c2.ix, c2.iy);
                    ctx.lineTo(c3.ix, c3.iy);
                    ctx.lineTo(c4.ix, c4.iy);
                    ctx.closePath();
                    ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
                    ctx.fill();
                }
            }

            // 5. World-positioned glue hazards
            for(const hz of hazards)
            {
                const iso = toIso(hz.wx, hz.wy);
                if(fxGlueIm.complete && fxGlueIm.naturalWidth > 0)
                {
                    ctx.drawImage(fxGlueIm, iso.ix - 20, iso.iy - 15, 40, 30);
                }
            }

            // 5B. Random glowing track power-up pickups!
            for(const pk of pickups)
            {
                if(pk.respawnTimer > 0) continue;
                const iso = toIso(pk.wx, pk.wy);
                const bob = Math.sin(pk.phase) * 4;
                const pulse = 0.72 + Math.sin(pk.phase * 1.4) * 0.24;
                ctx.save();
                // Isometric glowing pad on asphalt
                ctx.translate(iso.ix, iso.iy);
                ctx.beginPath();
                ctx.moveTo(0, -13);
                ctx.lineTo(24, 0);
                ctx.lineTo(0, 13);
                ctx.lineTo(-24, 0);
                ctx.closePath();
                ctx.fillStyle = `rgba(56, 189, 248, ${ (0.28 * pulse).toFixed(2) })`;
                ctx.fill();
                ctx.strokeStyle = `rgba(250, 204, 21, ${ pulse.toFixed(2) })`;
                ctx.lineWidth = 2;
                ctx.stroke();

                const pim = pickupImgs[pk.type];
                if(pim.complete && pim.naturalWidth > 0)
                {
                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(pim, -16, -34 + bob, 32, 32);
                }
                ctx.restore();
            }

            // 6. Real sprite exhaust particles (smoke, stars, ice, 6-color rainbow!) + spinout/grass puffs
            for(const pt of particles)
            {
                const iso = toIso(pt.wx, pt.wy);
                drawParticleEffect(ctx, iso.ix, iso.iy - pt.wz, pt.kind, pt.r, pt.alpha, pt.rot, pt.color, pt.bandIdx);
            }

            // 7. Depth-sorted Props, Sponsor Billboards, & Free-Steering 2.5D Habbo Cars!
            const rankedIds = [ ...racers ].sort((a, b) => b.s - a.s).map(r => r.id);
            type RenderEntity = { iy: number; draw: () => void };
            const entities: RenderEntity[] = [];

            for(const pr of props)
            {
                entities.push({
                    iy: pr.iy,
                    draw: () =>
                    {
                        if(pr.im.complete && pr.im.naturalWidth > 0)
                        {
                            const sc = pr.scale || 1;
                            const w = Math.min(180, pr.im.naturalWidth * sc);
                            const h = Math.min(180, pr.im.naturalHeight * sc);
                            ctx.drawImage(pr.im, pr.ix - w * 0.5, pr.iy - h + 14, w, h);
                        }
                    }
                });
            }

            // Iconic white-framed black Speedway track billboards near start/finish (Images 3 & 4!)
            for(const bOff of [ -130, 175 ])
            {
                const bWx = s0.wx - s0.nx * (ROAD_HALF_W + 28) + s0.tx * bOff;
                const bWy = s0.wy - s0.ny * (ROAD_HALF_W + 28) + s0.ty * bOff;
                const bIso = toIso(bWx, bWy);
                entities.push({
                    iy: bIso.iy,
                    draw: () =>
                    {
                        ctx.save();
                        ctx.translate(bIso.ix, bIso.iy);
                        ctx.beginPath();
                        ctx.moveTo(-36, -6);
                        ctx.lineTo(36, -42);
                        ctx.lineTo(36, -78);
                        ctx.lineTo(-36, -42);
                        ctx.closePath();
                        ctx.fillStyle = '#ffffff';
                        ctx.fill();
                        ctx.strokeStyle = '#111827';
                        ctx.lineWidth = 2;
                        ctx.stroke();

                        ctx.beginPath();
                        ctx.moveTo(-31, -12);
                        ctx.lineTo(31, -43);
                        ctx.lineTo(31, -72);
                        ctx.lineTo(-31, -41);
                        ctx.closePath();
                        ctx.fillStyle = '#111827';
                        ctx.fill();
                        ctx.restore();
                    }
                });
            }

            for(const r of racers)
            {
                const iso = toIso(r.wx, r.wy);
                const drawWorldAngle = r.spinTimer > 0 ? (r.visualAngle + r.spinAngle) : r.visualAngle;
                const rank = rankedIds.indexOf(r.id) + 1;
                const isTargeted = missiles.some(m => m.targetId === r.id);

                entities.push({
                    iy: iso.iy,
                    draw: () =>
                    {
                        if(isTargeted)
                        {
                            ctx.save();
                            const pulseR = 30 + Math.sin(now * 0.025) * 4;
                            ctx.strokeStyle = '#ef4444';
                            ctx.lineWidth = 2.4;
                            ctx.setLineDash([ 6, 4 ]);
                            ctx.beginPath();
                            ctx.ellipse(iso.ix, iso.iy + 2, pulseR, pulseR * 0.52, 0, 0, Math.PI * 2);
                            ctx.stroke();
                            ctx.restore();
                        }
                        drawIsoHabboCar(
                            ctx,
                            iso.ix,
                            iso.iy,
                            drawWorldAngle,
                            r.carId,
                            r.color,
                            r.flag,
                            avatarBundlesRef.current.get(r.id),
                            {
                                scale: 0.90,
                                isBoost: r.boostTimer > 0,
                                isSpinning: r.spinTimer > 0,
                                rankBadge: rank,
                                isHuman: r.isHuman,
                                hornTimer: r.hornTimer,
                                wavePhase: now * 0.0025,
                                steerVisual: r.spinTimer > 0 ? 0 : r.steerVisual
                            }
                        );
                    }
                });
            }

            // Active flying homing missiles!
            for(const m of missiles)
            {
                const iso = toIso(m.wx, m.wy);
                const cosM = Math.cos(m.heading);
                const sinM = Math.sin(m.heading);
                const screenAng = Math.atan2((cosM + sinM) * 0.36, (cosM - sinM) * 0.72);
                entities.push({
                    iy: iso.iy + 2,
                    draw: () =>
                    {
                        ctx.save();
                        // Shadow on track beneath hovering rocket
                        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
                        ctx.beginPath();
                        ctx.ellipse(iso.ix, iso.iy + 3, 14, 7, 0, 0, Math.PI * 2);
                        ctx.fill();

                        // Crisp rotating rocket body + tail fins + blazing exhaust flame
                        ctx.translate(iso.ix, iso.iy - 16);
                        ctx.rotate(screenAng);

                        // Flame jet behind rocket
                        const flameLen = 14 + Math.random() * 8;
                        ctx.fillStyle = '#f97316';
                        ctx.beginPath();
                        ctx.moveTo(-13, -4.5);
                        ctx.lineTo(-13 - flameLen, 0);
                        ctx.lineTo(-13, 4.5);
                        ctx.closePath();
                        ctx.fill();
                        ctx.fillStyle = '#fef08a';
                        ctx.beginPath();
                        ctx.moveTo(-13, -2.5);
                        ctx.lineTo(-13 - flameLen * 0.58, 0);
                        ctx.lineTo(-13, 2.5);
                        ctx.closePath();
                        ctx.fill();

                        // Tail fins
                        ctx.fillStyle = '#dc2626';
                        ctx.strokeStyle = '#0f172a';
                        ctx.lineWidth = 1.4;
                        ctx.beginPath();
                        ctx.moveTo(-12, -3);
                        ctx.lineTo(-17, -9);
                        ctx.lineTo(-7, -4);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.moveTo(-12, 3);
                        ctx.lineTo(-17, 9);
                        ctx.lineTo(-7, 4);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();

                        // Rocket fuselage (silver/olive matching pu_missile.png)
                        ctx.fillStyle = '#cbd5e1';
                        ctx.beginPath();
                        ctx.roundRect(-13, -5, 22, 10, 3);
                        ctx.fill();
                        ctx.stroke();

                        // Yellow hazard band
                        ctx.fillStyle = '#facc15';
                        ctx.fillRect(-3, -4.5, 5, 9);

                        // Red warhead nose cone
                        ctx.fillStyle = '#ef4444';
                        ctx.beginPath();
                        ctx.moveTo(8, -5);
                        ctx.lineTo(18, 0);
                        ctx.lineTo(8, 5);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();

                        ctx.restore();
                    }
                });
            }

            // Missile impact shockwave explosions!
            for(const ex of explosions)
            {
                const iso = toIso(ex.wx, ex.wy);
                const t = Math.min(1, ex.age / ex.maxAge);
                const inv = 1 - t;
                entities.push({
                    iy: iso.iy + 8,
                    draw: () =>
                    {
                        ctx.save();
                        ctx.translate(iso.ix, iso.iy - 14);
                        // Outer fiery shockwave ring
                        ctx.globalAlpha = inv * 0.92;
                        ctx.strokeStyle = '#f97316';
                        ctx.lineWidth = 5 * inv + 1;
                        ctx.beginPath();
                        ctx.ellipse(0, 4, 14 + t * 52, (14 + t * 52) * 0.56, 0, 0, Math.PI * 2);
                        ctx.stroke();

                        // Bright inner blast flash
                        ctx.fillStyle = t < 0.35 ? '#ffffff' : '#facc15';
                        ctx.globalAlpha = inv * 0.88;
                        ctx.beginPath();
                        ctx.arc(0, 0, (1 - t * 0.5) * 28, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                    }
                });
            }

            entities.sort((a, b) => a.iy - b.iy);
            for(const ent of entities) ent.draw();
            ctx.restore();

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () =>
        {
            cancelAnimationFrame(raf);
            engineAudio.stop();
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [ screen, selectedTrack, activeSlot, equippedPowers, practiceMode, myUsername, myFigure ]);

    const selectedCarMeta = CARS.find(c => c.id === activeSlot.carId) || CARS[0];
    const selectedHornMeta = HORN_OPTIONS.find(h => h.id === activeSlot.horn) || HORN_OPTIONS[0];
    const raceHornIcon = activeSlot.horn === 'none' ? iconHornClassicImg : selectedHornMeta.icon;
    void avatarTick;

    const bindHoldControl = (control: 'gas' | 'brake' | 'left' | 'right') => ({
        onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) =>
        {
            e.preventDefault();
            e.stopPropagation();
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
            keysRef.current[control] = true;
            if(control === 'gas') keysRef.current.pressedSpaceOnce = true;
            e.currentTarget.setAttribute('data-pressed', 'true');
        },
        onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) =>
        {
            e.preventDefault();
            keysRef.current[control] = false;
            e.currentTarget.removeAttribute('data-pressed');
        },
        onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) =>
        {
            keysRef.current[control] = false;
            e.currentTarget.removeAttribute('data-pressed');
        },
        onLostPointerCapture: (e: ReactPointerEvent<HTMLButtonElement>) =>
        {
            keysRef.current[control] = false;
            e.currentTarget.removeAttribute('data-pressed');
        }
    });

    const soundToggleBtn = (extraClass = '') => (
        <button
            type="button"
            className={ `sw-sound-btn ${ extraClass } ${ muted ? 'is-muted' : '' }` }
            title={ muted ? 'Activar sonido' : 'Silenciar sonido' }
            onClick={ () => setMuted(m => !m) }
        >
            <img src={ iconSoundImg } alt="Sonido" />
        </button>
    );

    return (
        <div className={ `speedway-game-root ${ isTouchUi ? 'is-touch-ui' : '' }` }>
            {/* ==================== 1. LOADING SCREEN (IMAGE 9) ==================== */}
            { screen === 'loading' && (
                <div className="sw-loading-screen">
                    <img src={ slotcarLogoImg } alt="Habbten Speedway" className="sw-loading-logo" />
                    <div className="sw-loading-text">cargando</div>
                </div>
            ) }

            {/* ==================== 2. DAILY DRAW ROULETTE (IMAGE 2 — CLASSIC HABBO YELLOW DUCK!) ==================== */}
            { screen === 'daily_draw' && (
                <div className="sw-daily-screen">
                    <div className="sw-daily-quit">
                        <button type="button" className="sw-chevron-btn is-back is-compact" onClick={ () => setScreen('menu') }>
                            Salir
                        </button>
                    </div>
                    <div className="sw-daily-stage" style={ { backgroundImage: `url(${ speedwayCockpitImg })` } }>
                        <div className="sw-daily-monitor" onClick={ triggerDailyStop }>
                            <div className="sw-daily-header">
                                <h2>¡El Sorteo Diario!</h2>
                                <p>Tu oportunidad de ganar un poder gratis una vez al día</p>
                            </div>
                            <div className="sw-daily-roulette-row">
                                <div className={ `sw-daily-item ${ dailyLitIdx === 0 ? (dailyPhase === 'done' ? 'is-winner' : 'is-lit') : '' }` }>
                                    <img src={ iconDuckImg } alt="Pato clásico" />
                                </div>
                                <div className={ `sw-daily-item ${ dailyLitIdx === 1 ? (dailyPhase === 'done' ? 'is-winner' : 'is-lit') : '' }` }>
                                    <img src={ puBoostImg } alt="Turbo" />
                                </div>
                                <div className={ `sw-daily-item ${ dailyLitIdx === 2 ? (dailyPhase === 'done' ? 'is-winner' : 'is-lit') : '' }` }>
                                    <img src={ puGlueImg } alt="Pegamento" />
                                </div>
                                <div className={ `sw-daily-item ${ dailyLitIdx === 3 ? (dailyPhase === 'done' ? 'is-winner' : 'is-lit') : '' }` }>
                                    <img src={ puMissileImg } alt="Misil" />
                                </div>
                            </div>
                            <div className={ `sw-daily-prompt ${ dailyPhase === 'done' ? 'is-win' : '' }` }>
                                { dailyPhase === 'done' ? dailyResultText : (isTouchUi ? '¡Toca el botón rojo!' : '! Pulsa Espacio !') }
                            </div>
                        </div>
                        <button
                            type="button"
                            className="sw-daily-red-hotspot"
                            title="Pulsa Espacio o haz clic para detener la ruleta"
                            onClick={ triggerDailyStop }
                        />
                    </div>
                </div>
            ) }

            {/* ==================== 3. MAIN MENU (IMAGE 1 + CLASIFICACIÓN ABOVE SALIR) ==================== */}
            { screen === 'menu' && (
                <div className="sw-menu-screen">
                    <canvas ref={ menuBgCanvasRef } className="sw-menu-bg-canvas" />
                    { soundToggleBtn('sw-menu-sound') }

                    <div className="sw-menu-center">
                        <img src={ slotcarLogoImg } alt="Habbten Speedway" className="sw-menu-logo" />
                        <div className="sw-menu-stack">
                            { menuSub === 'main' ? (
                                <>
                                    <button type="button" className="sw-chevron-btn" onClick={ () => setMenuSub('play') }>
                                        Jugar
                                    </button>
                                    <button type="button" className="sw-chevron-btn" onClick={ () => { setStashMsg(null); setScreen('garage'); } }>
                                        Mi Garaje
                                    </button>
                                    <button type="button" className="sw-chevron-btn" onClick={ () => setShowControls(true) }>
                                        Controles
                                    </button>
                                    <button type="button" className="sw-chevron-btn" onClick={ () => setScreen('leaderboard') }>
                                        Clasificación
                                    </button>
                                    <button type="button" className="sw-chevron-btn" onClick={ handleQuitGame }>
                                        Salir
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        className="sw-chevron-btn"
                                        onClick={ () =>
                                        {
                                            setPracticeMode(false);
                                            const rnd = TRACKS[Math.floor(Math.random() * TRACKS.length)];
                                            setSelectedTrackId(rnd.id);
                                            setScreen('finding_players');
                                        } }
                                    >
                                        Unirse a partida
                                    </button>
                                    <button
                                        type="button"
                                        className="sw-chevron-btn"
                                        onClick={ () =>
                                        {
                                            setPracticeMode(true);
                                            setSelectedTrackId(TRACKS[0].id);
                                            setEquippedPowers([ null, null, null ]);
                                            setStashMsg(null);
                                            setPreraceCountdown(7);
                                            setScreen('prerace');
                                        } }
                                    >
                                        Practicar
                                    </button>
                                    <button type="button" className="sw-chevron-btn" onClick={ () => setMenuSub('main') }>
                                        Volver
                                    </button>
                                </>
                            ) }
                        </div>
                    </div>

                    { showControls && (
                        <div className="sw-controls-backdrop" onClick={ () => setShowControls(false) }>
                            <div className="sw-controls-modal" onClick={ e => e.stopPropagation() }>
                                <h3>Controles de Habbten Speedway</h3>
                                <img src={ speedwayHowtoImg } alt="Controles de Speedway" />
                                <ul>
                                    <li><code>Espacio</code> / <code>W</code> / <code>↑</code>: Acelerar; <code>S</code> / <code>↓</code>: Frenar o dar marcha atrás.</li>
                                    <li><code>A</code> / <code>D</code> o <code>←</code> / <code>→</code>: Girar libremente hacia la izquierda o derecha por toda la pista.</li>
                                    <li><b>Choques y curvas:</b> Tomar curvas a máxima velocidad o chocar fuerte contra otro vehículo provoca trompos.</li>
                                    <li><code>1</code>, <code>2</code>, <code>3</code> (o clic en las casillas): Activa tus poderes equipados o recogidos en la vía.</li>
                                    <li><code>H</code> (o botón inferior derecho): Tocar la bocina.</li>
                                    <li><b>Móvil / Táctil:</b> Usa los botones <code>◀</code> / <code>▶</code> a la izquierda para girar y <code>ACELERAR</code> / <code>FRENO</code> a la derecha.</li>
                                </ul>
                                <div style={ { display: 'flex', justifyContent: 'center' } }>
                                    <button type="button" className="sw-chevron-btn" onClick={ () => setShowControls(false) }>
                                        Cerrar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) }
                </div>
            ) }

            {/* ==================== 3B. SPEEDWAY LEADERBOARD SCREEN ==================== */}
            { screen === 'leaderboard' && (
                <div className="sw-carbon-screen">
                    <div className="sw-carbon-topbar">
                        <button type="button" className="sw-chevron-btn is-back" onClick={ () => { setMenuSub('main'); setScreen('menu'); } }>
                            Volver
                        </button>
                        <div className="sw-carbon-title">Clasificación Speedway</div>
                        { soundToggleBtn() }
                    </div>

                    <div className="sw-lb-screen-body">
                        <div className="sw-lb-tabs-row">
                            { ([
                                [ 'week', 'Semana' ],
                                [ 'all', 'Histórico' ],
                                [ 'friends', 'Amigos' ],
                                [ 'history', 'Mis carreras' ]
                            ] as const).map(([ key, lbl ]) => (
                                <button
                                    key={ key }
                                    type="button"
                                    className="sw-chevron-btn is-compact"
                                    style={ lbTab === key ? { filter: 'brightness(1.35)', color: '#fde047' } : { opacity: 0.72 } }
                                    onClick={ () => setLbTab(key) }
                                >
                                    { lbl }
                                </button>
                            )) }
                        </div>

                        <div className="sw-metal-panel" style={ { flex: 1, minHeight: 0 } }>
                            <div className="sw-metal-panel-title">
                                { lbTab === 'week'
                                    ? 'Mejores pilotos de la semana (premio cada lunes)'
                                    : (lbTab === 'friends'
                                        ? 'Clasificación de amigos'
                                        : (lbTab === 'history' ? 'Historial de tus carreras' : 'Clasificación histórica')) }
                            </div>
                            <div className="sw-metal-inner">
                                <div className="sw-lb-table-scroll">
                                    { lbLoading ? (
                                        <div className="sw-lb-empty">Cargando clasificación...</div>
                                    ) : lbTab === 'history' ? (
                                        lbHistory.length === 0 ? (
                                            <div className="sw-lb-empty">Aún no has completado carreras oficiales de Habbten Speedway.</div>
                                        ) : lbHistory.map(m =>
                                        {
                                            const carMeta = CARS.find(c => c.id === m.car_id);
                                            const bestSec = m.best_lap_ms > 0 ? `${ (m.best_lap_ms / 1000).toFixed(1) }s` : null;
                                            return (
                                                <div key={ m.id } className={ `sw-lb-entry-row ${ m.position === 1 ? 'is-top' : '' }` }>
                                                    <span className="rk">#{ m.position }</span>
                                                    <span className="un">
                                                        { m.track_name }
                                                        { carMeta ? ` · ${ carMeta.name }` : '' }
                                                        { bestSec ? ` (${ bestSec }/vuelta)` : '' }
                                                    </span>
                                                    <span className="sc">{ Number(m.score || 0).toLocaleString() } pts</span>
                                                    { m.reward_credits > 0 && (
                                                        <span className="sw-cur-val" style={ { color: '#fde047', fontWeight: 800, fontSize: 12 } }>
                                                            +{ m.reward_credits } <LayoutCurrencyIcon type={ -1 } />
                                                        </span>
                                                    ) }
                                                    { m.reward_duckets > 0 && (
                                                        <span className="sw-cur-val" style={ { color: '#e9d5ff', fontWeight: 800, fontSize: 12 } }>
                                                            +{ m.reward_duckets } <LayoutCurrencyIcon type={ 0 } />
                                                        </span>
                                                    ) }
                                                </div>
                                            );
                                        })
                                    ) : lbEntries.length === 0 ? (
                                        <div className="sw-lb-empty">Aún no hay puntuaciones registradas en esta categoría.</div>
                                    ) : lbEntries.map((row, idx) => (
                                        <div key={ `${ row.user_id }-${ idx }` } className={ `sw-lb-entry-row ${ idx < 3 ? 'is-top' : '' }` }>
                                            <span className="rk">#{ idx + 1 }</span>
                                            { row.look && (
                                                <img
                                                    src={ `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(row.look) }&size=s&headonly=1&direction=3&head_direction=3` }
                                                    alt={ row.username }
                                                    className="av"
                                                />
                                            ) }
                                            <span className="un">{ row.username }</span>
                                            { typeof row.wins === 'number' && <span className="wn">{ row.wins } { row.wins === 1 ? 'victoria' : 'victorias' }</span> }
                                            <span className="sc">{ Number(row.score || 0).toLocaleString() } pts</span>
                                        </div>
                                    )) }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) }

            {/* ==================== 4. MY GARAGE (IMAGE 6 — 7 SEQUENTIAL SLOTS + PAID STASH + AUTHENTIC ICONS) ==================== */}
            { screen === 'garage' && (
                <div className="sw-carbon-screen">
                    <div className="sw-carbon-topbar">
                        <button type="button" className="sw-chevron-btn is-back" onClick={ () => { setMenuSub('main'); setScreen('menu'); } }>
                            Volver
                        </button>
                        <div className="sw-carbon-title">Mi Garaje</div>
                        { soundToggleBtn() }
                    </div>

                    <div className="sw-garage-layout">
                        <div className="sw-garage-upper">
                            <div className="sw-garage-stage-frame">
                                <div className="sw-frame-red-title">Espacios de Garaje..</div>
                                <div className="sw-garage-preview-wrap">
                                    <button
                                        type="button"
                                        className="sw-tri-arrow is-left"
                                        title="Vehículo anterior"
                                        onClick={ () => stepGarageSlot(-1) }
                                    />
                                    <canvas ref={ garagePreviewRef } className="sw-garage-preview-canvas" />
                                    <button
                                        type="button"
                                        className="sw-tri-arrow is-right"
                                        title="Siguiente vehículo"
                                        onClick={ () => stepGarageSlot(1) }
                                    />
                                </div>
                                <div className="sw-garage-slot-meta">
                                    <div>Bocina : { selectedHornMeta.label }</div>
                                    <div>Espacio { activeSlotIdx + 1 }/{ garageSlots.length } : { selectedCarMeta.name }</div>
                                </div>
                            </div>

                            <div className="sw-garage-hinge">
                                <span />
                                <span />
                            </div>

                            <div className="sw-garage-options-panel">
                                <div className="sw-options-heading">Opciones...</div>
                                <div className="sw-options-scroll">
                                    { garageTab === 'vehicle' && CARS.map((c, idx) => (
                                        <button
                                            key={ c.id }
                                            type="button"
                                            className={ `sw-option-tile ${ activeSlot.carId === c.id ? 'is-selected' : '' }` }
                                            onClick={ () =>
                                            {
                                                if(garageSlots[idx]?.carId === c.id) setActiveSlotIdx(idx);
                                                else updateActiveSlot({ carId: c.id });
                                            } }
                                        >
                                            <img src={ c.thumb } alt={ c.name } />
                                            <span>{ c.name }</span>
                                        </button>
                                    )) }

                                    { garageTab === 'paint' && PAINT_COLORS.map(pc => (
                                        <button
                                            key={ pc.id }
                                            type="button"
                                            className={ `sw-option-tile ${ activeSlot.paint === pc.hex ? 'is-selected' : '' }` }
                                            onClick={ () => updateActiveSlot({ paint: pc.hex }) }
                                        >
                                            <img src={ pc.spray } alt={ pc.label } />
                                            <span>{ pc.label }</span>
                                        </button>
                                    )) }

                                    { garageTab === 'particles' && PARTICLE_OPTIONS.map(pt => (
                                        <button
                                            key={ pt.id }
                                            type="button"
                                            className={ `sw-option-tile ${ activeSlot.particle === pt.id ? 'is-selected' : '' }` }
                                            onClick={ () => updateActiveSlot({ particle: pt.id }) }
                                        >
                                            <img src={ pt.icon } alt={ pt.label } style={ { width: 32, height: 32 } } />
                                            <span>{ pt.label }</span>
                                        </button>
                                    )) }

                                    { garageTab === 'flags' && FLAG_OPTIONS.map(fl => (
                                        <button
                                            key={ fl.id }
                                            type="button"
                                            className={ `sw-option-tile ${ activeSlot.flag === fl.id ? 'is-selected' : '' }` }
                                            onClick={ () => updateActiveSlot({ flag: fl.id }) }
                                        >
                                            <img src={ fl.icon } alt={ fl.label } style={ { width: 38, height: 28, objectFit: 'contain' } } />
                                            <span>{ fl.label }</span>
                                        </button>
                                    )) }

                                    { garageTab === 'horns' && HORN_OPTIONS.map(hn => (
                                        <button
                                            key={ hn.id }
                                            type="button"
                                            className={ `sw-option-tile ${ activeSlot.horn === hn.id ? 'is-selected' : '' }` }
                                            onClick={ () => { updateActiveSlot({ horn: hn.id }); if(hn.id !== 'none') playSfx('beep', muted, hn.id); } }
                                        >
                                            <img src={ hn.icon } alt={ hn.label } style={ { width: 32, height: 32 } } />
                                            <span>{ hn.label }</span>
                                        </button>
                                    )) }
                                </div>
                            </div>

                            <div className="sw-garage-tabs">
                                { ([
                                    [ 'vehicle',   'Tipos de Vehículo' ],
                                    [ 'paint',     'Color de Pintura' ],
                                    [ 'particles', 'Efectos de Partículas' ],
                                    [ 'flags',     'Banderas' ],
                                    [ 'horns',     'Bocinas' ]
                                ] as const).map(([ id, label ]) => (
                                    <button
                                        key={ id }
                                        type="button"
                                        className={ `sw-ribbon-tab ${ garageTab === id ? 'is-active' : '' }` }
                                        onClick={ () => setGarageTab(id) }
                                    >
                                        { label }
                                    </button>
                                )) }
                            </div>
                        </div>

                        <div className="sw-stash-bar">
                            <div className="sw-stash-copy">
                                <b>Mi Reserva de Poderes...</b>
                                <span>Los poderes que compres o ganes en el sorteo diario se guardan aquí.</span>
                                <div className="sw-stash-buy-row">
                                    <button
                                        type="button"
                                        className="sw-chevron-btn is-compact"
                                        disabled={ buyingPack }
                                        onClick={ buyPowerupPack }
                                    >
                                        { buyingPack ? 'Comprando...' : (
                                            <span className="sw-cur-val">Comprar { packCostDuckets } <LayoutCurrencyIcon type={ 0 } /></span>
                                        ) }
                                    </button>
                                    <span className="sw-stash-duckets sw-cur-val">
                                        <LayoutCurrencyIcon type={ 0 } /> { userDuckets }
                                    </span>
                                </div>
                                { stashMsg && <div className={ `sw-stash-msg ${ stashMsg.ok ? 'is-ok' : '' }` }>{ stashMsg.text }</div> }
                            </div>
                            <div className="sw-stash-tiles">
                                { ([ 'boost', 'glue', 'missile' ] as const).map(pu => (
                                    <div key={ pu } className="sw-stash-tile" style={ { backgroundImage: `url(${ slotBlueImg })` } } title={ PU_META[pu].label }>
                                        <span className="sw-stash-count">{ stash[pu] }</span>
                                        <img src={ PU_META[pu].img } alt={ PU_META[pu].label } />
                                    </div>
                                )) }
                            </div>
                        </div>
                    </div>
                </div>
            ) }

            {/* ==================== 5. FINDING PLAYERS (IMAGE 7) ==================== */}
            { screen === 'finding_players' && (
                <div className="sw-carbon-screen">
                    <div className="sw-carbon-topbar">
                        <button type="button" className="sw-chevron-btn is-back" onClick={ () => setScreen('menu') }>
                            Volver
                        </button>
                        <div className="sw-carbon-title">Buscando Pilotos</div>
                        { soundToggleBtn() }
                    </div>

                    <div className="sw-finding-body">
                        <div className="sw-metal-panel">
                            <div className="sw-metal-panel-title">Pista Elegida (Selección aleatoria)...</div>
                            <div className="sw-metal-inner">
                                <div className="sw-track-info-grid">
                                    <span className="k">Título de Pista</span><span className="c">:</span><span className="v">{ selectedTrack.name }</span>
                                    <span className="k">Creador</span><span className="c">:</span><span className="v">{ selectedTrack.creator }</span>
                                    <span className="k">Dificultad</span><span className="c">:</span><span className="v">{ selectedTrack.difficulty }</span>
                                </div>
                                <canvas ref={ trackPreviewRef } className="sw-track-preview-canvas" />
                            </div>
                        </div>

                        <div className="sw-garage-hinge">
                            <span />
                            <span />
                        </div>

                        <div className="sw-metal-panel">
                            <div className="sw-metal-panel-title">Pilotos Encontrados...</div>
                            <div className="sw-metal-inner">
                                <div className="sw-players-grid">
                                    { Array.from({ length: 8 }).map((_, idx) =>
                                    {
                                        const isMe = idx === 0;
                                        const ai = idx > 0 && idx <= AI_PILOTS.length ? AI_PILOTS[idx - 1] : null;
                                        const joined = idx < foundCount && (isMe || ai);
                                        const avUrl = isMe
                                            ? avatarBundlesRef.current.get('me')?.fullUrl
                                            : (ai ? avatarBundlesRef.current.get(`ai-${ idx - 1 }`)?.fullUrl : '');
                                        return (
                                            <div key={ idx } className="sw-player-slot">
                                                { joined ? (
                                                    <>
                                                        <div className="sw-player-av-box">
                                                            { avUrl && <img src={ avUrl } alt="" /> }
                                                        </div>
                                                        <span className={ `sw-player-name ${ isMe ? 'is-me' : '' }` }>
                                                            { isMe ? myUsername : ai?.name }
                                                        </span>
                                                    </>
                                                ) : (
                                                    <div className="sw-dot-spinner" />
                                                ) }
                                            </div>
                                        );
                                    }) }
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="sw-bottom-countdown">
                        <span>La carrera comienza en { matchCountdown }</span>
                    </div>
                </div>
            ) }

            {/* ==================== 6. PRE-RACE CUSTOMISATION (IMAGE 8) ==================== */}
            { screen === 'prerace' && (
                <div className="sw-carbon-screen">
                    <div className="sw-carbon-topbar">
                        <button type="button" className="sw-chevron-btn is-back" onClick={ () => setScreen('menu') }>
                            Volver
                        </button>
                        <div className="sw-carbon-title">Personalización Pre-carrera</div>
                        { soundToggleBtn() }
                    </div>

                    <div className="sw-prerace-layout">
                        <div className="sw-stash-bar">
                            <div className="sw-stash-copy">
                                <b>Elegir Poderes...</b>
                                <span>Elige hasta tres poderes de tu reserva para llevar a la carrera.</span>
                                <div className="sw-stash-buy-row">
                                    <button
                                        type="button"
                                        className="sw-chevron-btn is-compact"
                                        disabled={ buyingPack }
                                        onClick={ buyPowerupPack }
                                    >
                                        { buyingPack ? 'Comprando...' : (
                                            <span className="sw-cur-val">Comprar { packCostDuckets } <LayoutCurrencyIcon type={ 0 } /></span>
                                        ) }
                                    </button>
                                    <span className="sw-stash-duckets sw-cur-val">
                                        <LayoutCurrencyIcon type={ 0 } /> { userDuckets }
                                    </span>
                                </div>
                                { stashMsg && <div className={ `sw-stash-msg ${ stashMsg.ok ? 'is-ok' : '' }` }>{ stashMsg.text }</div> }
                            </div>
                            <div className="sw-stash-tiles">
                                { ([ 'boost', 'glue', 'missile' ] as const).map(pu => (
                                    <button
                                        key={ pu }
                                        type="button"
                                        className="sw-stash-tile"
                                        style={ { backgroundImage: `url(${ slotBlueImg })` } }
                                        disabled={ stash[pu] <= 0 || equippedPowers.every(Boolean) }
                                        title={ `Equipar ${ PU_META[pu].label }` }
                                        onClick={ () => equipPowerFromStash(pu) }
                                    >
                                        <span className="sw-stash-count">{ stash[pu] }</span>
                                        <img src={ PU_META[pu].img } alt={ PU_META[pu].label } />
                                    </button>
                                )) }
                            </div>
                        </div>

                        <div className="sw-prerace-lower">
                            <div className="sw-prerace-car-box">
                                <div className="sw-frame-red-title">¿Con qué coche correrás?</div>
                                <div className="sw-garage-preview-wrap">
                                    <button type="button" className="sw-tri-arrow is-left" onClick={ () => stepGarageSlot(-1) } />
                                    <canvas ref={ garagePreviewRef } className="sw-garage-preview-canvas" />
                                    <button type="button" className="sw-tri-arrow is-white-right" onClick={ () => stepGarageSlot(1) } />
                                </div>
                                <div className="sw-garage-slot-meta">
                                    <div>Bocina : { selectedHornMeta.label }</div>
                                    <div>Espacio { activeSlotIdx + 1 }/{ garageSlots.length } : { selectedCarMeta.name }</div>
                                </div>
                            </div>

                            <div className="sw-prerace-rack-wrap">
                                <div className="sw-prerace-rack" style={ { backgroundImage: `url(${ preraceRackImg })` } }>
                                    { [ 0, 1, 2 ].map(slotIdx =>
                                    {
                                        const pu = equippedPowers[slotIdx];
                                        return (
                                            <button
                                                key={ slotIdx }
                                                type="button"
                                                className={ `sw-rack-slot slot-${ slotIdx }` }
                                                title={ pu ? `Quitar ${ PU_META[pu].label }` : `Ranura ${ slotIdx + 1 } vacía` }
                                                onClick={ () => unequipPowerToStash(slotIdx) }
                                            >
                                                { pu && <img src={ PU_META[pu].img } alt={ PU_META[pu].label } /> }
                                            </button>
                                        );
                                    }) }
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="sw-bottom-countdown">
                        <span>La carrera comienza en : { preraceCountdown }</span>
                        <button type="button" className="sw-chevron-btn is-compact" onClick={ launchRaceNow }>
                            ¡Correr ya!
                        </button>
                    </div>
                </div>
            ) }

            {/* ==================== 7 & 8. LIVE RACE + PODIUM OVERLAY ON SAME MAP (IMAGES 3, 4, 5) ==================== */}
            { screen === 'racing' && (
                <div className="sw-race-fullscreen">
                    <canvas
                        ref={ raceCanvasRef }
                        className="sw-canvas-full"
                    />

                    {/* Top horizontal progress bar with checkered origin/destination & live avatar heads (Image 3) */}
                    { !raceFinished && (
                        <div className="sw-progress-rail">
                            <div className="sw-progress-flag" />
                            <div className="sw-progress-track">
                                { raceHud.standings.map(st => (
                                    <div
                                        key={ st.id }
                                        className={ `sw-progress-head ${ st.isHuman ? 'is-me' : '' }` }
                                        style={ { left: `${ Math.max(2, Math.min(98, st.progress)) }%` } }
                                        title={ st.name }
                                    >
                                        { st.headUrl && <img src={ st.headUrl } alt={ st.name } /> }
                                    </div>
                                )) }
                            </div>
                            <div className="sw-progress-flag" />
                        </div>
                    ) }

                    {/* Top-left Official Lap & Position Trapezoid + Quit + Live Standings (Image 3) */}
                    { !raceFinished && (
                        <div className="sw-hud-tl">
                            <div className="sw-lap-trapezoid" style={ { backgroundImage: `url(${ hudLapBoxImg })` } }>
                                <div className="sw-lap-line">
                                    <b>{ raceHud.lap }/{ TOTAL_LAPS }</b>
                                    <span>vuelta actual</span>
                                </div>
                                <div className="sw-lap-line">
                                    <b>{ raceHud.pos }</b>
                                    <span>posición</span>
                                </div>
                            </div>
                            <button type="button" className="sw-race-quit-btn" onClick={ () => { setMenuSub('main'); setScreen('menu'); } }>
                                Salir
                            </button>
                            <div className="sw-live-standings">
                                { raceHud.standings.map((st, idx) => (
                                    <div key={ st.id } className={ st.isHuman ? 'is-me' : '' }>
                                        { idx + 1 }. { st.name }
                                    </div>
                                )) }
                            </div>
                        </div>
                    ) }

                    {/* Top-right Official Speedometer Bars + Mute button (Image 3) */}
                    { !raceFinished && (
                        <div className="sw-hud-tr">
                            <div className="sw-speedo-trapezoid">
                                <img src={ hudSpeedBgImg } alt="" />
                                <img
                                    src={ hudSpeedFillImg }
                                    alt="Velocímetro"
                                    style={ { clipPath: `inset(0 ${ Math.max(0, 100 - raceHud.speedPct) }% 0 0)` } }
                                />
                            </div>
                            <div className="sw-race-sound-wrap">
                                { soundToggleBtn() }
                            </div>
                        </div>
                    ) }

                    {/* Wrong-way / Reverse alert banner */}
                    { !raceFinished && startBanner !== '3' && startBanner !== '2' && startBanner !== '1' && startBanner !== 'go' && raceHud.wrongWay !== 'none' && (
                        <div className={ `sw-wrongway-banner ${ raceHud.wrongWay === 'reverse' ? 'is-reverse' : '' }` }>
                            <b>{ raceHud.wrongWay === 'reverse' ? '¡VAS EN REVERSA!' : '¡SENTIDO CONTRARIO!' }</b>
                            <span>{ raceHud.wrongWay === 'reverse' ? 'Acelera hacia adelante para avanzar' : 'Da la vuelta y sigue el circuito' }</span>
                        </div>
                    ) }

                    {/* Start Countdown 3 -> 2 -> 1 -> ¡YA! -> ¡Pulsa Espacio! (Image 4) */}
                    { !raceFinished && startBanner !== 'hidden' && (
                        <div className={ `sw-start-banner ${ startBanner === 'fading' ? 'is-fading' : '' }` }>
                            { (startBanner === '3' || startBanner === '2' || startBanner === '1') && (
                                <div className="sw-start-digit">{ startBanner }</div>
                            ) }
                            { startBanner === 'go' && (
                                <div className="sw-start-go">¡YA!</div>
                            ) }
                            { (startBanner === 'space' || startBanner === 'fading') && (
                                <div className="sw-start-press-space">{ isTouchUi ? '¡Pulsa Acelerar!' : '¡Pulsa Espacio!' }</div>
                            ) }
                        </div>
                    ) }

                    {/* Bottom-left Official Blue 3 Power-up Buttons (Image 3) */}
                    { !raceFinished && (
                        <div className="sw-race-pu-bar">
                            { [ 0, 1, 2 ].map(slotIdx =>
                            {
                                const pu = raceHud.powerups[slotIdx] || null;
                                return (
                                    <button
                                        key={ slotIdx }
                                        type="button"
                                        className="sw-race-pu-btn"
                                        style={ { backgroundImage: `url(${ pu ? slotBlueImg : slotDarkImg })` } }
                                        disabled={ !pu }
                                        title={ pu ? `${ PU_META[pu].label } (Tecla ${ slotIdx + 1 })` : `Ranura ${ slotIdx + 1 } vacía` }
                                        onClick={ () => { keysRef.current.useSlot = slotIdx; } }
                                    >
                                        <span className="sw-pu-num">{ slotIdx + 1 }</span>
                                        { pu && <img src={ PU_META[pu].img } alt={ PU_META[pu].label } /> }
                                    </button>
                                );
                            }) }
                        </div>
                    ) }

                    {/* Bottom-right Official Square Horn Button (Authentic Habbo furni icon!) */}
                    { !raceFinished && (
                        <div className="sw-race-horn-wrap">
                            <button
                                type="button"
                                className="sw-race-horn-btn"
                                style={ { backgroundImage: `url(${ slotDarkImg })` } }
                                title="Bocina (Tecla H)"
                                onClick={ () => { keysRef.current.horn = true; } }
                            >
                                <img src={ raceHornIcon } alt="Bocina" />
                            </button>
                        </div>
                    ) }

                    {/* Mobile / Touch Arcade Controls: Steering left + Gas/Brake right (multi-touch pointer capture) */}
                    { !raceFinished && isTouchUi && (
                        <>
                            <div className="sw-touch-steer">
                                <button
                                    type="button"
                                    className="sw-touch-btn is-steer"
                                    aria-label="Girar izquierda"
                                    { ...bindHoldControl('left') }
                                >
                                    ◀
                                </button>
                                <button
                                    type="button"
                                    className="sw-touch-btn is-steer"
                                    aria-label="Girar derecha"
                                    { ...bindHoldControl('right') }
                                >
                                    ▶
                                </button>
                            </div>
                            <div className="sw-touch-pedals">
                                <button
                                    type="button"
                                    className="sw-touch-btn is-brake"
                                    aria-label="Frenar o reversa"
                                    { ...bindHoldControl('brake') }
                                >
                                    FRENO
                                </button>
                                <button
                                    type="button"
                                    className="sw-touch-btn is-gas"
                                    aria-label="Acelerar"
                                    { ...bindHoldControl('gas') }
                                >
                                    ACELERAR
                                </button>
                            </div>
                        </>
                    ) }

                    {/* Results Podium Overlay directly on top of the live map with single "Continuar" button (Image 5) */}
                    { raceFinished && (
                        <div className="sw-podium-overlay">
                            <div className="sw-podium-frame" style={ { backgroundImage: `url(${ speedwayPodiumImg })` } }>
                                { finalStandings[0]?.fullUrl && (
                                    <div className="sw-podium-avatar rank-1">
                                        <img src={ finalStandings[0].fullUrl } alt={ finalStandings[0].name } />
                                    </div>
                                ) }
                                { finalStandings[1]?.fullUrl && (
                                    <div className="sw-podium-avatar rank-2">
                                        <img src={ finalStandings[1].fullUrl } alt={ finalStandings[1].name } />
                                    </div>
                                ) }
                                { finalStandings[2]?.fullUrl && (
                                    <div className="sw-podium-avatar rank-3">
                                        <img src={ finalStandings[2].fullUrl } alt={ finalStandings[2].name } />
                                    </div>
                                ) }
                                <div className="sw-podium-inner">
                                    <div className="sw-podium-list">
                                        { finalStandings.map(st => (
                                            <div key={ st.id } className={ `sw-podium-row ${ st.isHuman ? 'is-me' : '' }` }>
                                                <span>{ st.pos } . { st.name }</span>
                                            </div>
                                        )) }
                                    </div>
                                    { practiceMode ? (
                                        <div className="sw-podium-rewards">
                                            <span>Modo práctica · Sin puntos ni premios</span>
                                        </div>
                                    ) : finishReward && (
                                        <div className="sw-podium-rewards">
                                            <span>+{ finishReward.score } pts</span>
                                            <span className="sw-cur-val">+{ finishReward.credits } <LayoutCurrencyIcon type={ -1 } /></span>
                                            <span className="sw-cur-val">+{ finishReward.duckets } <LayoutCurrencyIcon type={ 0 } /></span>
                                        </div>
                                    ) }
                                </div>
                            </div>
                            <button
                                type="button"
                                className="sw-chevron-btn sw-podium-continue"
                                onClick={ () => { setMenuSub('main'); setScreen('menu'); } }
                            >
                                Continuar
                            </button>
                        </div>
                    ) }
                </div>
            ) }
        </div>
    );
};
