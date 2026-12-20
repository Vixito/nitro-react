import { AvatarScaleType, AvatarSetType } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GetAvatarRenderManager, GetSessionDataManager } from '../../../api';
import { useGameCenter } from '../../../hooks';
import groundGrassImg from '../../../assets/images/gamecenter/speedway/ground_grass.png';
import groundSandImg from '../../../assets/images/gamecenter/speedway/ground_sand.png';
import groundSnowImg from '../../../assets/images/gamecenter/speedway/ground_snow.png';
import groundCityImg from '../../../assets/images/gamecenter/speedway/ground_city.png';
import puBoostImg from '../../../assets/images/gamecenter/speedway/pu_boost.png';
import puGlueImg from '../../../assets/images/gamecenter/speedway/pu_glue.png';
import puMineImg from '../../../assets/images/gamecenter/speedway/pu_mine.png';
import puMissileImg from '../../../assets/images/gamecenter/speedway/pu_missile.png';
import fxGlueImg from '../../../assets/images/gamecenter/speedway/fx_glue.png';
import fxMineImg from '../../../assets/images/gamecenter/speedway/fx_mine.png';
import propTree1Img from '../../../assets/images/gamecenter/speedway/prop_tree1.png';
import propPineImg from '../../../assets/images/gamecenter/speedway/prop_pine.png';
import propBarrelImg from '../../../assets/images/gamecenter/speedway/prop_barrel.png';
import speedGaugeImg from '../../../assets/images/gamecenter/speedway/speed_gauge.png';
import slotcarLogoImg from '../../../assets/images/gamecenter/speedway/slotcar_logo.png';
import speedwayCockpitImg from '../../../assets/images/gamecenter/speedway/speedway_cockpit.webp';
import speedwayGrandstandImg from '../../../assets/images/gamecenter/speedway/speedway_grandstand.webp';
import speedwayHowtoImg from '../../../assets/images/gamecenter/speedway/speedway_howto.webp';
import speedwayPodiumImg from '../../../assets/images/gamecenter/speedway/speedway_podium.webp';
import speedwayLightsImg from '../../../assets/images/gamecenter/speedway/speedway_lights.png';
import speedwayRedBtnImg from '../../../assets/images/gamecenter/speedway/speedway_red_btn.png';
import speedwayPuSlotsImg from '../../../assets/images/gamecenter/speedway/speedway_pu_slots.png';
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

type Stage = 'garage' | 'racing' | 'results';
type PowerupType = 'boost' | 'glue' | 'mine' | 'missile';

interface TrackDef
{
    id: string;
    name: string;
    subtitle: string;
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
    bodyColor: string;
    accentColor: string;
    topSpeed: number;
    grip: number;
}

const CARS: CarDef[] = [
    { id: 'c1',  name: 'Fórmula Habbten', thumb: carC1Img,  bodyColor: '#dc2626', accentColor: '#facc15', topSpeed: 1.04, grip: 1.00 },
    { id: 'c2',  name: 'Descapotable',    thumb: carC2Img,  bodyColor: '#2563eb', accentColor: '#e2e8f0', topSpeed: 0.99, grip: 1.07 },
    { id: 'c3',  name: 'Deportivo GT',    thumb: carC3Img,  bodyColor: '#f97316', accentColor: '#111827', topSpeed: 1.03, grip: 1.02 },
    { id: 'c10', name: 'Tractor Turbo',   thumb: carC10Img, bodyColor: '#16a34a', accentColor: '#fde047', topSpeed: 0.96, grip: 1.13 },
    { id: 'c11', name: 'OVNI Galáctico',  thumb: carC11Img, bodyColor: '#7c3aed', accentColor: '#38bdf8', topSpeed: 1.05, grip: 0.98 },
    { id: 'c12', name: 'Furgoneta Retro', thumb: carC12Img, bodyColor: '#0ea5e9', accentColor: '#ffffff', topSpeed: 0.98, grip: 1.09 },
    { id: 'c13', name: 'Pato Móvil',      thumb: carC13Img, bodyColor: '#eab308', accentColor: '#ea580c', topSpeed: 1.01, grip: 1.05 }
];

const PAINT_COLORS = [
    { id: 'red',    label: 'Rojo',     hex: '#dc2626', spray: sprayRedImg },
    { id: 'blue',   label: 'Azul',     hex: '#2563eb', spray: sprayBlueImg },
    { id: 'gold',   label: 'Dorado',   hex: '#eab308', spray: sprayYellowImg },
    { id: 'green',  label: 'Verde',    hex: '#16a34a', spray: sprayGreenImg },
    { id: 'purple', label: 'Morado',   hex: '#9333ea', spray: sprayPurpleImg },
    { id: 'cyan',   label: 'Cian',     hex: '#06b6d4', spray: sprayCyanImg },
    { id: 'black',  label: 'Negro',    hex: '#1f2937', spray: sprayBlackImg }
];

const TRACKS: TrackDef[] = [
    {
        id: 'classic',
        name: 'Circuito Clásico',
        subtitle: 'Tierra clásica con chicana rápida sobre pradera',
        groundImg: groundGrassImg,
        groundFallback: '#6b7e34',
        roadColor: '#9c8e70',
        roadEdgeLine: '#f2efe6',
        curbA: '#c81e1e',
        curbB: '#ececec',
        points: [
            { x: 0.18, y: 0.22 }, { x: 0.50, y: 0.15 }, { x: 0.82, y: 0.22 },
            { x: 0.88, y: 0.46 }, { x: 0.78, y: 0.74 }, { x: 0.58, y: 0.82 },
            { x: 0.48, y: 0.63 }, { x: 0.34, y: 0.80 }, { x: 0.14, y: 0.72 },
            { x: 0.11, y: 0.45 }
        ]
    },
    {
        id: 'desert',
        name: 'Desierto Turbo',
        subtitle: 'Curvas amplias de alta velocidad sobre arena',
        groundImg: groundSandImg,
        groundFallback: '#d6a856',
        roadColor: '#8e7c62',
        roadEdgeLine: '#fff6de',
        curbA: '#d97706',
        curbB: '#1f2937',
        points: [
            { x: 0.18, y: 0.26 }, { x: 0.42, y: 0.14 }, { x: 0.68, y: 0.28 },
            { x: 0.85, y: 0.20 }, { x: 0.89, y: 0.52 }, { x: 0.76, y: 0.80 },
            { x: 0.46, y: 0.84 }, { x: 0.20, y: 0.76 }, { x: 0.12, y: 0.52 }
        ]
    },
    {
        id: 'arctic',
        name: 'Pista Ártica',
        subtitle: 'Curvas cerradas sobre hielo resbaladizo',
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
        subtitle: 'Circuito técnico de 4 esquinas rápidas',
        groundImg: groundCityImg,
        groundFallback: '#8f98a3',
        roadColor: '#565c66',
        roadEdgeLine: '#f8fafc',
        curbA: '#eab308',
        curbB: '#18181b',
        points: [
            { x: 0.16, y: 0.20 }, { x: 0.84, y: 0.18 }, { x: 0.87, y: 0.50 },
            { x: 0.65, y: 0.52 }, { x: 0.65, y: 0.80 }, { x: 0.16, y: 0.82 },
            { x: 0.13, y: 0.48 }
        ]
    }
];

const TOTAL_LAPS = 3;
const WORLD_W = 2400;
const WORLD_H = 1860;
const ROAD_HALF_W = 116;
const SLOT_OFFSETS = [ -66, -22, 22, 66 ]; // 4 fixed slot-car rails scaled for large Habbo cars!

const AI_FIGURES = [
    'hr-155-31.hd-180-1.ch-255-66.lg-275-82.sh-290-62.ea-1404-64',
    'hr-515-33.hd-600-1.ch-635-70.lg-716-66.sh-730-62.ha-1012-70',
    'hr-893-45.hd-209-1.ch-210-66.lg-285-82.sh-305-62.ea-1406-62'
];

const PU_ICONS: Record<PowerupType, string> = {
    boost: puBoostImg,
    glue: puGlueImg,
    mine: puMineImg,
    missile: puMissileImg
};

const PU_LABELS: Record<PowerupType, string> = {
    boost: 'Turbo',
    glue: 'Pegamento',
    mine: 'Mina',
    missile: 'Misil'
};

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
    slot: number; // Fixed slot rail 0..3 (NO left/right lane switching!)
    s: number;
    speed: number;
    lap: number;
    lapStartMs: number;
    bestLapMs: number;
    finished: boolean;
    finishMs: number;
    spinTimer: number;
    spinAngle: number;
    spinGrace: number;
    overSpeedTime: number;
    boostTimer: number;
    slowTimer: number;
    hornTimer: number;
    powerups: PowerupType[]; // Up to 3 power-up slots (official Image 63!)
    aiSkill: number;
}

interface Hazard
{
    id: number;
    type: 'glue' | 'mine';
    s: number;
    slot: number;
    ownerId: string;
    life: number;
}

interface TrackPickup
{
    s: number;
    slot: number;
    type: PowerupType;
    cooldown: number;
}

interface SmokePuff
{
    wx: number;
    wy: number;
    r: number;
    alpha: number;
    dark: boolean;
}

function toIso(wx: number, wy: number): { ix: number; iy: number }
{
    return {
        ix: (wx - wy) * 0.72,
        iy: (wx + wy) * 0.36
    };
}

function buildSpline(pts: Array<{ x: number; y: number }>, w: number, h: number): { samples: SampledPoint[]; totalLen: number }
{
    const raw: Array<{ wx: number; wy: number }> = [];
    const n = pts.length;
    const stepsPerSeg = 34;

    for (let i = 0; i < n; i++)
    {
        const p0 = pts[(i - 1 + n) % n];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % n];
        const p3 = pts[(i + 2) % n];
        for (let st = 0; st < stepsPerSeg; st++)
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
    for (let i = 0; i < raw.length; i++)
    {
        const prev = raw[(i - 1 + raw.length) % raw.length];
        const cur = raw[i];
        const next = raw[(i + 1) % raw.length];
        if (i > 0) dist += Math.hypot(cur.wx - prev.wx, cur.wy - prev.wy);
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
        const angleDiff = Math.acos(dot);
        const curvature = angleDiff / Math.max(1, (l1 + l2) * 0.5);

        samples.push({ wx: cur.wx, wy: cur.wy, tx, ty, nx, ny, curvature, dist });
    }
    const last = raw[raw.length - 1];
    const first = raw[0];
    const totalLen = dist + Math.hypot(first.wx - last.wx, first.wy - last.wy);
    return { samples, totalLen };
}

function sampleAt(samples: SampledPoint[], totalLen: number, s: number): SampledPoint
{
    const wrapped = ((s % totalLen) + totalLen) % totalLen;
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi)
    {
        const mid = (lo + hi + 1) >> 1;
        if (samples[mid].dist <= wrapped) lo = mid;
        else hi = mid - 1;
    }
    return samples[lo];
}

function formatMs(ms: number): string
{
    const clamped = Math.max(0, Math.round(ms));
    const mins = Math.floor(clamped / 60000);
    const secs = Math.floor((clamped % 60000) / 1000);
    const cent = Math.floor((clamped % 1000) / 10);
    return `${ String(mins).padStart(2, '0') }:${ String(secs).padStart(2, '0') }.${ String(cent).padStart(2, '0') }`;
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

function playHornBeep(): void
{
    try
    {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if(!Ctx) return;
        const ctx = new Ctx();
        const now = ctx.currentTime;
        [ 440, 554.37 ].forEach(freq =>
        {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            g.gain.setValueAtTime(0.08, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.24);
        });
    }
    catch {}
}

interface AvatarHeadSet
{
    dirs: Array<HTMLCanvasElement | HTMLImageElement | null>;
}

function trimTransparentHead(img: HTMLImageElement): HTMLCanvasElement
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

function loadHabboHeadSet(figure: string, onUpdate?: () => void): AvatarHeadSet
{
    const set: AvatarHeadSet = { dirs: [ null, null, null, null, null, null, null, null ] };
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
                    if(attempt < 4) window.setTimeout(() => build(attempt + 1), 120);
                },
                dispose: () => {},
                disposed: false
            }, null);

            if(!avatarImg) return;

            const isPh = avatarImg.isPlaceholder();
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
                        set.dirs[dir] = trimTransparentHead(im);
                        if(onUpdate) onUpdate();
                    };
                    im.src = cropped.src;
                }
            }

            if(isPh && attempt < 5)
            {
                window.setTimeout(() => build(attempt + 1), 400);
            }
        }
        catch {}
    };

    build(0);
    return set;
}

interface IsoBoxPart
{
    // Local car-space center (x = forward, y = right, z = up) and full dimensions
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
    decal?: 'num1' | 'stripe' | 'headlight' | 'taillight';
}

function getCarBoxParts(carId: string, color: string): { parts: IsoBoxPart[]; seatX: number; seatZ: number }
{
    const dark = '#1b1f27';
    const tire = '#15181e';
    const rim = '#d1d5db';
    const chrome = '#e5e7eb';
    const glass = '#93c5fd';
    const accent = shadeHex(color, 1.24);
    const deep = shadeHex(color, 0.72);

    const makeWheel = (wx: number, wy: number, size: number, width: number): IsoBoxPart[] => [
        { x: wx, y: wy, z: size * 0.5, lx: size, ly: width, lz: size, color: tire, topColor: '#252a34', sideColorA: '#111419', sideColorB: '#0c0e12' },
        { x: wx, y: wy + (wy >= 0 ? width * 0.42 : -width * 0.42), z: size * 0.5, lx: size * 0.52, ly: 2, lz: size * 0.52, color: rim, topColor: '#f3f4f6', sideColorA: '#cbd5e1', sideColorB: '#94a3b8' }
    ];

    if(carId === 'c2')
    {
        // Classic 1950s Habbo Convertible with tailfins, chrome bumper & open cabin
        return {
            seatX: -2,
            seatZ: 14,
            parts: [
                ...makeWheel(18, -16, 12, 6), ...makeWheel(18, 16, 12, 6),
                ...makeWheel(-18, -16, 12, 6), ...makeWheel(-18, 16, 12, 6),
                // Main lower body
                { x: 0, y: 0, z: 9, lx: 56, ly: 28, lz: 12, color },
                // Chrome front & rear bumpers
                { x: 29, y: 0, z: 7, lx: 4, ly: 29, lz: 6, color: chrome },
                { x: -29, y: 0, z: 7, lx: 4, ly: 29, lz: 6, color: chrome },
                // Hood top
                { x: 17, y: 0, z: 16, lx: 20, ly: 24, lz: 4, color: accent },
                // Left & right tailfins
                { x: -20, y: -12, z: 18, lx: 18, ly: 4, lz: 8, color: accent },
                { x: -20, y: 12, z: 18, lx: 18, ly: 4, lz: 8, color: accent },
                // Cabin dark interior
                { x: -3, y: 0, z: 15, lx: 20, ly: 20, lz: 4, color: dark },
                // Windshield
                { x: 8, y: 0, z: 20, lx: 3, ly: 24, lz: 9, color: glass, alpha: 0.85 },
                // Headlights
                { x: 28, y: -10, z: 13, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: 28, y: 10, z: 13, lx: 3, ly: 5, lz: 4, color: '#fef08a' }
            ]
        };
    }

    if(carId === 'c3')
    {
        // Compact Habbo Mini / Sports GT with twin white racing stripes
        return {
            seatX: -2,
            seatZ: 16,
            parts: [
                ...makeWheel(15, -15, 12, 6), ...makeWheel(15, 15, 12, 6),
                ...makeWheel(-15, -15, 12, 6), ...makeWheel(-15, 15, 12, 6),
                // Chunky compact body
                { x: 0, y: 0, z: 10, lx: 46, ly: 28, lz: 14, color },
                // Front hood with twin white racing stripes
                { x: 14, y: -5, z: 17.5, lx: 16, ly: 4, lz: 2, color: '#ffffff' },
                { x: 14, y: 5, z: 17.5, lx: 16, ly: 4, lz: 2, color: '#ffffff' },
                // Front grille + headlights
                { x: 23.5, y: 0, z: 9, lx: 3, ly: 14, lz: 7, color: '#27272a' },
                { x: 23.5, y: -10, z: 12, lx: 3, ly: 5, lz: 5, color: '#fef08a' },
                { x: 23.5, y: 10, z: 12, lx: 3, ly: 5, lz: 5, color: '#fef08a' },
                // Open top cockpit & rear roll bar
                { x: -3, y: 0, z: 17, lx: 18, ly: 21, lz: 4, color: dark },
                { x: 7, y: 0, z: 22, lx: 3, ly: 23, lz: 8, color: glass, alpha: 0.85 },
                { x: -22, y: 0, z: 20, lx: 5, ly: 24, lz: 4, color: deep }
            ]
        };
    }

    if(carId === 'c10')
    {
        // Tractor Turbo: huge rear wheels, tall front hood + smokestack
        return {
            seatX: -10,
            seatZ: 22,
            parts: [
                ...makeWheel(18, -14, 11, 6), ...makeWheel(18, 14, 11, 6),
                ...makeWheel(-12, -18, 22, 9), ...makeWheel(-12, 18, 22, 9),
                // Chassis & hood
                { x: 6, y: 0, z: 14, lx: 36, ly: 18, lz: 14, color },
                { x: 24.5, y: 0, z: 13, lx: 3, ly: 14, lz: 11, color: '#1f2937' },
                // Exhaust smokestack
                { x: 15, y: -10, z: 27, lx: 4, ly: 4, lz: 16, color: '#52525b' },
                // Rear cab seat & fenders
                { x: -11, y: 0, z: 17, lx: 18, ly: 22, lz: 10, color: deep },
                { x: -12, y: -14, z: 22, lx: 16, ly: 6, lz: 4, color: accent },
                { x: -12, y: 14, z: 22, lx: 16, ly: 6, lz: 4, color: accent }
            ]
        };
    }

    if(carId === 'c11')
    {
        // OVNI Galáctico: glowing saucer + dome around avatar
        return {
            seatX: 0,
            seatZ: 18,
            parts: [
                // Hovering saucer layers
                { x: 0, y: 0, z: 10, lx: 46, ly: 42, lz: 6, color: '#475569' },
                { x: 0, y: 0, z: 15, lx: 38, ly: 34, lz: 6, color },
                // Glowing rim lights
                { x: 22, y: 0, z: 12, lx: 5, ly: 8, lz: 4, color: '#38bdf8' },
                { x: -22, y: 0, z: 12, lx: 5, ly: 8, lz: 4, color: '#f43f5e' },
                { x: 0, y: -20, z: 12, lx: 8, ly: 5, lz: 4, color: '#fde047' },
                { x: 0, y: 20, z: 12, lx: 8, ly: 5, lz: 4, color: '#fde047' },
                // Cockpit seat rim
                { x: 0, y: 0, z: 19, lx: 22, ly: 20, lz: 4, color: dark }
            ]
        };
    }

    if(carId === 'c12')
    {
        // Furgoneta Retro: boxy Habbo van with white top & stripe
        return {
            seatX: 4,
            seatZ: 18,
            parts: [
                ...makeWheel(16, -15, 12, 6), ...makeWheel(16, 15, 12, 6),
                ...makeWheel(-16, -15, 12, 6), ...makeWheel(-16, 15, 12, 6),
                // Lower colored hull
                { x: 0, y: 0, z: 11, lx: 52, ly: 28, lz: 14, color },
                // White upper rear cabin + open front sunroof for avatar
                { x: -12, y: 0, z: 22, lx: 26, ly: 26, lz: 10, color: '#f8fafc' },
                // Front windshield & headlights
                { x: 25.5, y: 0, z: 18, lx: 3, ly: 24, lz: 8, color: glass, alpha: 0.85 },
                { x: 26.5, y: -9, z: 10, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                { x: 26.5, y: 9, z: 10, lx: 3, ly: 5, lz: 4, color: '#fef08a' },
                // Sunroof interior
                { x: 8, y: 0, z: 18, lx: 16, ly: 20, lz: 4, color: dark }
            ]
        };
    }

    if(carId === 'c13')
    {
        // Pato Móvil: classic Habbo Duck car with orange beak & wings!
        return {
            seatX: -4,
            seatZ: 17,
            parts: [
                ...makeWheel(14, -15, 11, 6), ...makeWheel(14, 15, 11, 6),
                ...makeWheel(-14, -15, 11, 6), ...makeWheel(-14, 15, 11, 6),
                // Duck body
                { x: -2, y: 0, z: 11, lx: 44, ly: 26, lz: 14, color },
                // Duck wings on sides
                { x: -4, y: -15, z: 13, lx: 22, ly: 5, lz: 8, color: accent },
                { x: -4, y: 15, z: 13, lx: 22, ly: 5, lz: 8, color: accent },
                // Duck head front + orange bill!
                { x: 18, y: 0, z: 17, lx: 14, ly: 16, lz: 12, color },
                { x: 28, y: 0, z: 14, lx: 11, ly: 14, lz: 6, color: '#f97316' },
                // Duck eyes
                { x: 21, y: -8.5, z: 20, lx: 4, ly: 2, lz: 4, color: '#111827' },
                { x: 21, y: 8.5, z: 20, lx: 4, ly: 2, lz: 4, color: '#111827' },
                // Tail feather
                { x: -24, y: 0, z: 18, lx: 8, ly: 12, lz: 8, color: accent },
                // Cockpit seat
                { x: -4, y: 0, z: 18, lx: 16, ly: 18, lz: 3, color: dark }
            ]
        };
    }

    // Default `c1` — Fórmula Habbten (exact yellow/silver/colored Habbo F1 from Varie/Image 42.png!)
    return {
        seatX: -2,
        seatZ: 14,
        parts: [
            // 4 wide exposed F1 racing slicks with whitewall/silver rims
            ...makeWheel(19, -18, 13, 8), ...makeWheel(19, 18, 13, 8),
            ...makeWheel(-19, -19, 15, 9), ...makeWheel(-19, 19, 15, 9),
            // Wide front spoiler wing
            { x: 29, y: 0, z: 6, lx: 8, ly: 34, lz: 4, color: accent },
            // Tapered F1 nose cone + racing #1 white pad
            { x: 18, y: 0, z: 9, lx: 20, ly: 14, lz: 9, color },
            { x: 20, y: 0, z: 14, lx: 10, ly: 10, lz: 1.5, color: '#ffffff', decal: 'num1' },
            // Sculpted sidepods
            { x: -3, y: -12, z: 9, lx: 26, ly: 9, lz: 10, color },
            { x: -3, y: 12, z: 9, lx: 26, ly: 9, lz: 10, color },
            // Central chassis & engine cover
            { x: -6, y: 0, z: 10, lx: 34, ly: 16, lz: 12, color },
            // Deep cockpit well
            { x: -2, y: 0, z: 16, lx: 15, ly: 13, lz: 3, color: dark },
            // Tall rear spoiler struts + wide rear wing!
            { x: -24, y: -6, z: 17, lx: 4, ly: 3, lz: 10, color: dark },
            { x: -24, y: 6, z: 17, lx: 4, ly: 3, lz: 10, color: dark },
            { x: -25, y: 0, z: 23, lx: 9, ly: 32, lz: 4, color: accent }
        ]
    };
}

function drawIsoBox(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    cosA: number,
    sinA: number,
    p: IsoBoxPart
)
{
    const hx = p.lx * 0.5;
    const hy = p.ly * 0.5;
    const hz = p.lz * 0.5;

    // 8 local corners -> rotated around Z -> isometric 2:1 screen coordinates
    const proj = (dx: number, dy: number, dz: number) =>
    {
        const lx = p.x + dx;
        const ly = p.y + dy;
        const lz = p.z + dz;
        const rx = lx * cosA - ly * sinA;
        const ry = lx * sinA + ly * cosA;
        return {
            x: sx + (rx - ry) * 0.72,
            y: sy + (rx + ry) * 0.36 - lz
        };
    };

    const topC = p.topColor || shadeHex(p.color, 1.15);
    const sideA = p.sideColorA || shadeHex(p.color, 0.92);
    const sideB = p.sideColorB || shadeHex(p.color, 0.66);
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
        ctx.lineWidth = 1.35;
        ctx.lineJoin = 'round';
        ctx.stroke();
    };

    ctx.save();
    if(p.alpha !== undefined) ctx.globalAlpha = p.alpha;

    // Camera looks from (+1, +1, +1) direction in world space, so a face normal (nx, ny) is visible when nx + ny > 0!
    // Face +X normal in world: (cosA, sinA), dot with (1,1) = cosA + sinA
    const visPosX = (cosA + sinA) >= 0;
    // Face +Y normal in world: (-sinA, cosA), dot with (1,1) = cosA - sinA
    const visPosY = (cosA - sinA) >= 0;

    if(visPosX)
    {
        drawQuad([ proj(hx, -hy, -hz), proj(hx, hy, -hz), proj(hx, hy, hz), proj(hx, -hy, hz) ], sideA);
    }
    else
    {
        drawQuad([ proj(-hx, -hy, -hz), proj(-hx, hy, -hz), proj(-hx, hy, hz), proj(-hx, -hy, hz) ], sideB);
    }

    if(visPosY)
    {
        drawQuad([ proj(-hx, hy, -hz), proj(hx, hy, -hz), proj(hx, hy, hz), proj(-hx, hy, hz) ], sideB);
    }
    else
    {
        drawQuad([ proj(-hx, -hy, -hz), proj(hx, -hy, -hz), proj(hx, -hy, hz), proj(-hx, -hy, hz) ], sideA);
    }

    // Top face (+Z) is always visible
    const topPts = [ proj(-hx, -hy, hz), proj(hx, -hy, hz), proj(hx, hy, hz), proj(-hx, hy, hz) ];
    drawQuad(topPts, topC);

    if(p.decal === 'num1')
    {
        const center = proj(0, 0, hz + 0.5);
        ctx.fillStyle = '#111827';
        ctx.font = 'bold 8px Ubuntu, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('1', center.x, center.y);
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
    avatarHeads: AvatarHeadSet | undefined,
    isBoost: boolean,
    isSpinning: boolean,
    name: string,
    isHuman: boolean,
    hornTimer: number
)
{
    const cosA = Math.cos(worldAngle);
    const sinA = Math.sin(worldAngle);

    // Map world heading angle to exact Habbo 8-way direction (0..7)
    const habboDir = ((Math.round((worldAngle * 4) / Math.PI) + 2) % 8 + 8) % 8;

    // 1. Soft oval isometric ground shadow beneath the vehicle
    ctx.save();
    ctx.translate(sx, sy + 2);
    ctx.scale(1, 0.52);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 4, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Turbo exhaust flames behind rear bumper
    if(isBoost)
    {
        const bx = sx + ((-30 * cosA) - (-30 * sinA)) * 0.72;
        const by = sy + ((-30 * cosA) + (-30 * sinA)) * 0.36 - 9;
        const fx = sx + ((-52 * cosA) - (-52 * sinA)) * 0.72;
        const fy = sy + ((-52 * cosA) + (-52 * sinA)) * 0.36 - 9;
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(fx + (Math.random() - 0.5) * 6, fy + (Math.random() - 0.5) * 4);
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo((bx + fx) * 0.5, (by + fy) * 0.5);
        ctx.stroke();
        ctx.restore();
    }

    // 3. Build 3D Habbo vehicle parts + Real Habbo Avatar seated in cockpit, depth-sorted!
    const { parts, seatX, seatZ } = getCarBoxParts(carId, color);

    type DrawItem = { depth: number; run: () => void };
    const queue: DrawItem[] = parts.map(p =>
    {
        const rx = p.x * cosA - p.y * sinA;
        const ry = p.x * sinA + p.y * cosA;
        return {
            depth: rx + ry + p.z * 0.45,
            run: () => drawIsoBox(ctx, sx, sy, cosA, sinA, p)
        };
    });

    // Real Habbo Avatar sitting inside the cockpit!
    const seatRx = seatX * cosA;
    const seatRy = seatX * sinA;
    const seatScreenX = sx + (seatRx - seatRy) * 0.72;
    const seatScreenY = sy + (seatRx + seatRy) * 0.36 - seatZ;
    let headTopY = seatScreenY - 34;

    queue.push({
        depth: seatRx + seatRy + seatZ * 0.45 + 6,
        run: () =>
        {
            // Driver shoulders / racing suit collar seated inside cockpit
            ctx.save();
            ctx.fillStyle = isHuman ? '#ffffff' : shadeHex(color, 1.3);
            ctx.strokeStyle = '#0f1116';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(seatScreenX - 8, seatScreenY - 7, 16, 10, 4);
            ctx.fill();
            ctx.stroke();

            // Trimmed real Habbo Avatar Head sprite seated right on the shoulders!
            const headSpr = avatarHeads?.dirs[habboDir] || avatarHeads?.dirs[2] || avatarHeads?.dirs.find(Boolean) || null;
            const sw = headSpr ? (headSpr instanceof HTMLCanvasElement ? headSpr.width : headSpr.naturalWidth) : 0;
            const sh = headSpr ? (headSpr instanceof HTMLCanvasElement ? headSpr.height : headSpr.naturalHeight) : 0;
            if(headSpr && sw > 0 && sh > 0)
            {
                ctx.imageSmoothingEnabled = false;
                const scale = 0.85;
                const drawW = Math.round(sw * scale);
                const drawH = Math.round(sh * scale);
                const drawY = Math.round(seatScreenY - drawH - 3);
                headTopY = drawY;
                ctx.drawImage(headSpr, Math.round(seatScreenX - drawW * 0.5), drawY, drawW, drawH);
            }
            else
            {
                // Clean Habbo-style fallback racing helmet only while avatar asset loads
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(seatScreenX, seatScreenY - 14, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#111827';
                ctx.fillRect(seatScreenX - 4, seatScreenY - 17, 8, 5);
                headTopY = seatScreenY - 24;
            }
            ctx.restore();
        }
    });

    queue.sort((a, b) => a.depth - b.depth);
    for(const item of queue) item.run();

    // 4. Spinning-top ("trompo") motion rings when spinning out
    if(isSpinning)
    {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([ 7, 5 ]);
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 42, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // 5. Driver nameplate cleanly above the avatar's head (never covering the face!)
    ctx.save();
    ctx.font = isHuman ? 'bold 12px Ubuntu, sans-serif' : '11px Ubuntu, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.74)';
    const labelW = ctx.measureText(name).width + 10;
    const labelTop = headTopY - 20;
    ctx.beginPath();
    ctx.roundRect(seatScreenX - labelW * 0.5, labelTop, labelW, 16, 3);
    ctx.fill();
    ctx.fillStyle = isHuman ? '#fde047' : '#ffffff';
    ctx.fillText(name, seatScreenX, labelTop + 12);
    ctx.restore();

    // 6. Horn speech bubble cleanly above the nameplate
    if(hornTimer > 0)
    {
        ctx.save();
        ctx.font = 'bold 11px Ubuntu, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        const beepTop = labelTop - 22;
        ctx.beginPath();
        ctx.roundRect(seatScreenX - 24, beepTop, 48, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.textAlign = 'center';
        ctx.fillText('¡BEEP!', seatScreenX, beepTop + 13);
        ctx.restore();
    }
}

export const SpeedwayGameView: FC<{}> = () =>
{
    const { setIsSpeedwayPlaying = null } = useGameCenter();
    const myUsername = useMemo(() => GetSessionDataManager()?.userName || 'Piloto', []);
    const myFigure = useMemo(() => GetSessionDataManager()?.figure || '', []);

    const [ stage, setStage ] = useState<Stage>('garage');
    const [ selectedTrackId, setSelectedTrackId ] = useState<string>('classic');
    const [ selectedCarId, setSelectedCarId ] = useState<string>('c1');
    const [ selectedPaint, setSelectedPaint ] = useState<string>('#dc2626');
    const [ lbTab, setLbTab ] = useState<'week' | 'all' | 'friends'>('week');
    const [ lbEntries, setLbEntries ] = useState<Array<{ username: string; score: number }>>([]);
    const [ countdown, setCountdown ] = useState<number>(0);
    const [ gasPressedUi, setGasPressedUi ] = useState<boolean>(false);
    const [ hud, setHud ] = useState<{
        lap: number;
        pos: number;
        speedPct: number;
        powerups: PowerupType[];
        raceTimeMs: number;
        warning: boolean;
        spinning: boolean;
    }>({ lap: 1, pos: 1, speedPct: 0, powerups: [], raceTimeMs: 0, warning: false, spinning: false });
    const [ standings, setStandings ] = useState<Array<{ name: string; isHuman: boolean; pos: number; timeMs: number; bestLapMs: number; color: string }>>([]);
    const [ finishData, setFinishData ] = useState<{ score: number; reward_credits: number; reward_duckets: number } | null>(null);
    const [ rematchCountdown, setRematchCountdown ] = useState<number>(15);
    const [ rematchBusy, setRematchBusy ] = useState<boolean>(false);
    const [ rematchError, setRematchError ] = useState<string>('');

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const keysRef = useRef<{ gas: boolean; useSlot: number; horn: boolean }>({ gas: false, useSlot: -1, horn: false });
    const autoRematchFiredRef = useRef<boolean>(false);
    const raceRef = useRef<{
        racers: Racer[];
        hazards: Hazard[];
        pickups: TrackPickup[];
        smoke: SmokePuff[];
        nextHazardId: number;
        startTimeMs: number;
        countdownLeft: number;
        finished: boolean;
        powerupsUsed: number;
        camIx: number;
        camIy: number;
        camInit: boolean;
    } | null>(null);

    const selectedTrack = useMemo(() => TRACKS.find(t => t.id === selectedTrackId) || TRACKS[0], [ selectedTrackId ]);
    const selectedCar = useMemo(() => CARS.find(c => c.id === selectedCarId) || CARS[0], [ selectedCarId ]);

    useEffect(() =>
    {
        window.dispatchEvent(new CustomEvent('habbten-minigame-state', { detail: { active: true } }));
        return () =>
        {
            window.dispatchEvent(new CustomEvent('habbten-minigame-state', { detail: { active: false } }));
        };
    }, []);

    useEffect(() =>
    {
        let alive = true;
        fetch(`/api/games/speedway/leaderboard?period=${ lbTab }`, { credentials: 'include' })
            .then(r => r.json())
            .then(d => { if (alive && d?.success) setLbEntries(d.entries || []); })
            .catch(() => {});
        return () => { alive = false; };
    }, [ lbTab, stage ]);

    const handleLeave = useCallback(() =>
    {
        if (setIsSpeedwayPlaying) setIsSpeedwayPlaying(false);
    }, [ setIsSpeedwayPlaying ]);

    const startRace = useCallback(async () =>
    {
        setRematchBusy(true);
        setRematchError('');
        try
        {
            const res = await fetch('/api/games/speedway/start', { method: 'POST', credentials: 'include' });
            const json = await res.json();
            if (!json?.success)
            {
                setRematchError(json?.error || 'No se pudo iniciar la carrera.');
                setRematchBusy(false);
                return;
            }

            const aiNames = [ 'TurboPixel', 'RayoVeloz', 'NitroMax' ];
            const aiColors = [ '#2563eb', '#16a34a', '#9333ea' ];
            const racers: Racer[] = [
                {
                    id: 'me',
                    name: myUsername,
                    figure: myFigure,
                    isHuman: true,
                    color: selectedPaint,
                    carId: selectedCar.id,
                    slot: 1,
                    s: 20,
                    speed: 0,
                    lap: 1,
                    lapStartMs: 0,
                    bestLapMs: 0,
                    finished: false,
                    finishMs: 0,
                    spinTimer: 0,
                    spinAngle: 0,
                    spinGrace: 0,
                    overSpeedTime: 0,
                    boostTimer: 0,
                    slowTimer: 0,
                    hornTimer: 0,
                    powerups: [ 'boost' ],
                    aiSkill: 1
                },
                ...aiNames.map((n, idx) => ({
                    id: `ai-${ idx }`,
                    name: n,
                    figure: AI_FIGURES[idx % AI_FIGURES.length],
                    isHuman: false,
                    color: aiColors[idx],
                    carId: CARS[(idx + 1) % CARS.length].id,
                    slot: idx === 0 ? 0 : (idx === 1 ? 2 : 3),
                    s: 20,
                    speed: 0,
                    lap: 1,
                    lapStartMs: 0,
                    bestLapMs: 0,
                    finished: false,
                    finishMs: 0,
                    spinTimer: 0,
                    spinAngle: 0,
                    spinGrace: 0,
                    overSpeedTime: 0,
                    boostTimer: 0,
                    slowTimer: 0,
                    hornTimer: 0,
                    powerups: [] as PowerupType[],
                    aiSkill: 0.90 + idx * 0.045
                }))
            ];

            const puTypes: PowerupType[] = [ 'boost', 'glue', 'mine', 'missile' ];
            const pickups: TrackPickup[] = [];
            for (let i = 0; i < 10; i++)
            {
                pickups.push({
                    s: 520 + i * 560,
                    slot: i % 4,
                    type: puTypes[i % puTypes.length],
                    cooldown: 0
                });
            }

            raceRef.current = {
                racers,
                hazards: [],
                pickups,
                smoke: [],
                nextHazardId: 1,
                startTimeMs: 0,
                countdownLeft: 3.1,
                finished: false,
                powerupsUsed: 0,
                camIx: 0,
                camIy: 0,
                camInit: false
            };
            setFinishData(null);
            setCountdown(3);
            setGasPressedUi(false);
            autoRematchFiredRef.current = false;
            setStage('racing');
        }
        catch
        {
            setRematchError('Error de conexión con Habbten Speedway.');
        }
        finally
        {
            setRematchBusy(false);
        }
    }, [ myUsername, myFigure, selectedPaint, selectedCar.id ]);

    // Auto-rematch at 0 on Results screen
    useEffect(() =>
    {
        if (stage !== 'results') return;
        if (rematchCountdown <= 0)
        {
            if (!autoRematchFiredRef.current && !rematchBusy)
            {
                autoRematchFiredRef.current = true;
                startRace();
            }
            return;
        }
        const t = setTimeout(() => setRematchCountdown(c => Math.max(0, c - 1)), 1000);
        return () => clearTimeout(t);
    }, [ stage, rematchCountdown, rematchBusy, startRace ]);

    // True Habbo Speedway keyboard controls: ONLY Space/Up/W accelerate, 1/2/3 power-ups, H horn!
    useEffect(() =>
    {
        if (stage !== 'racing') return;
        const onDown = (e: KeyboardEvent) =>
        {
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')
            {
                e.preventDefault();
                keysRef.current.gas = true;
                setGasPressedUi(true);
            }
            if (e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); keysRef.current.useSlot = 0; }
            if (e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); keysRef.current.useSlot = 1; }
            if (e.code === 'Digit3' || e.code === 'Numpad3') { e.preventDefault(); keysRef.current.useSlot = 2; }
            if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')
            {
                e.preventDefault();
                keysRef.current.useSlot = 0;
            }
            if (e.code === 'KeyH')
            {
                e.preventDefault();
                keysRef.current.horn = true;
            }
        };
        const onUp = (e: KeyboardEvent) =>
        {
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')
            {
                keysRef.current.gas = false;
                setGasPressedUi(false);
            }
        };
        window.addEventListener('keydown', onDown);
        window.addEventListener('keyup', onUp);
        return () =>
        {
            window.removeEventListener('keydown', onDown);
            window.removeEventListener('keyup', onUp);
            keysRef.current = { gas: false, useSlot: -1, horn: false };
            setGasPressedUi(false);
        };
    }, [ stage ]);

    // Main Full-Viewport Isometric Habbo Speedway Loop
    useEffect(() =>
    {
        if (stage !== 'racing') return;
        const canvas = canvasRef.current;
        const race = raceRef.current;
        if (!canvas || !race) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeCanvas = () =>
        {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.max(640, Math.round(rect.width * dpr));
            canvas.height = Math.max(420, Math.round(rect.height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const { samples, totalLen } = buildSpline(selectedTrack.points, WORLD_W, WORLD_H);
        const loadImg = (src: string) => { const im = new Image(); im.src = src; return im; };
        const groundIm = loadImg(selectedTrack.groundImg);
        const puImgs: Record<PowerupType, HTMLImageElement> = {
            boost: loadImg(puBoostImg),
            glue: loadImg(puGlueImg),
            mine: loadImg(puMineImg),
            missile: loadImg(puMissileImg)
        };
        const fxGlueIm = loadImg(fxGlueImg);
        const fxMineIm = loadImg(fxMineImg);
        const tree1Im = loadImg(propTree1Img);
        const pineIm = loadImg(propPineImg);
        const barrelIm = loadImg(propBarrelImg);

        // Preload real Habbo avatar heads (all 8 directions) for player and AI rivals
        const avatarHeadMap = new Map<string, AvatarHeadSet>();
        for(const r of race.racers)
        {
            avatarHeadMap.set(r.id, loadHabboHeadSet(r.figure));
        }

        // Place isometric roadside scenery safely outside track
        const props: Array<{ wx: number; wy: number; ix: number; iy: number; im: HTMLImageElement }> = [];
        for (let i = 0; i < 48; i++)
        {
            const wx = 90 + ((i * 457) % (WORLD_W - 180));
            const wy = 90 + ((i * 331) % (WORLD_H - 180));
            const tooClose = samples.some(sp => Math.hypot(sp.wx - wx, sp.wy - wy) < ROAD_HALF_W + 72);
            if (!tooClose)
            {
                const iso = toIso(wx, wy);
                props.push({
                    wx,
                    wy,
                    ix: iso.ix,
                    iy: iso.iy,
                    im: i % 4 === 0 ? barrelIm : (selectedTrack.id === 'arctic' ? pineIm : tree1Im)
                });
            }
        }

        let raf = 0;
        let lastTs = performance.now();
        let hudAcc = 0;
        const maxSpeedBase = 600 * selectedCar.topSpeed;
        const gripMul = (selectedTrack.id === 'arctic' ? 0.84 : 1.0) * selectedCar.grip;

        const finishRace = async () =>
        {
            if (race.finished) return;
            race.finished = true;
            const nowMs = performance.now() - race.startTimeMs;
            const ordered = [ ...race.racers ].sort((a, b) =>
            {
                if (a.finished && b.finished) return a.finishMs - b.finishMs;
                if (a.finished) return -1;
                if (b.finished) return 1;
                return b.s - a.s;
            });
            const table = ordered.map((r, idx) => ({
                name: r.name,
                isHuman: r.isHuman,
                pos: idx + 1,
                timeMs: r.finished ? r.finishMs : Math.round(nowMs + (TOTAL_LAPS * totalLen - r.s) * 2.5),
                bestLapMs: r.bestLapMs || Math.round(nowMs / TOTAL_LAPS),
                color: r.color
            }));
            setStandings(table);
            setRematchCountdown(15);
            autoRematchFiredRef.current = false;
            setStage('results');

            const meRow = table.find(t => t.isHuman);
            try
            {
                const res = await fetch('/api/games/speedway/finish', {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        position: meRow?.pos || 4,
                        trackName: selectedTrack.name,
                        carId: selectedCar.id,
                        totalTimeMs: meRow?.timeMs || 60000,
                        bestLapMs: meRow?.bestLapMs || 20000,
                        powerupsUsed: race.powerupsUsed
                    })
                });
                const json = await res.json();
                if (json?.success)
                {
                    setFinishData({
                        score: json.score,
                        reward_credits: json.reward_credits,
                        reward_duckets: json.reward_duckets
                    });
                    if (Array.isArray(json.unlocked_achievements))
                    {
                        json.unlocked_achievements.forEach((ach: { badge?: string; title?: string }, idx: number) =>
                        {
                            if (!ach?.badge) return;
                            window.setTimeout(() =>
                            {
                                window.dispatchEvent(new CustomEvent('habbten-badge-unlocked', { detail: { badgeCode: ach.badge, title: ach.title } }));
                            }, 350 + idx * 120);
                        });
                    }
                }
            }
            catch {}
        };

        const firePowerup = (r: Racer, slotIndex: number) =>
        {
            if (slotIndex < 0 || slotIndex >= r.powerups.length) return;
            const pu = r.powerups[slotIndex];
            r.powerups.splice(slotIndex, 1);
            if (r.isHuman) race.powerupsUsed++;
            if (pu === 'boost')
            {
                r.boostTimer = 2.6;
            }
            else if (pu === 'glue' || pu === 'mine')
            {
                race.hazards.push({
                    id: race.nextHazardId++,
                    type: pu,
                    s: Math.max(0, r.s - 50),
                    slot: r.slot,
                    ownerId: r.id,
                    life: 16
                });
            }
            else if (pu === 'missile')
            {
                const ahead = race.racers
                    .filter(o => o.id !== r.id && !o.finished && o.s > r.s)
                    .sort((a, b) => a.s - b.s)[0];
                if (ahead)
                {
                    ahead.spinTimer = 1.65;
                    ahead.speed *= 0.25;
                }
            }
        };

        const tick = (now: number) =>
        {
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
            lastTs = now;

            const vw = canvas.getBoundingClientRect().width || 960;
            const vh = canvas.getBoundingClientRect().height || 600;

            if (race.countdownLeft > 0)
            {
                race.countdownLeft = Math.max(0, race.countdownLeft - dt);
                setCountdown(Math.ceil(race.countdownLeft));
                if (race.countdownLeft <= 0)
                {
                    race.startTimeMs = now;
                    for (const r of race.racers) r.lapStartMs = now;
                }
            }
            else if (!race.finished)
            {
                const me = race.racers[0];

                if (keysRef.current.horn)
                {
                    keysRef.current.horn = false;
                    me.hornTimer = 1.0;
                    playHornBeep();
                }

                if (keysRef.current.useSlot >= 0)
                {
                    const idx = keysRef.current.useSlot;
                    keysRef.current.useSlot = -1;
                    firePowerup(me, idx);
                }

                for (const p of race.pickups)
                {
                    if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
                }
                for (let i = race.hazards.length - 1; i >= 0; i--)
                {
                    race.hazards[i].life -= dt;
                    if (race.hazards[i].life <= 0) race.hazards.splice(i, 1);
                }
                for (let i = race.smoke.length - 1; i >= 0; i--)
                {
                    race.smoke[i].r += dt * 22;
                    race.smoke[i].alpha -= dt * 1.4;
                    if (race.smoke[i].alpha <= 0) race.smoke.splice(i, 1);
                }

                for (const r of race.racers)
                {
                    if (r.finished) continue;
                    if (r.boostTimer > 0) r.boostTimer = Math.max(0, r.boostTimer - dt);
                    if (r.slowTimer > 0) r.slowTimer = Math.max(0, r.slowTimer - dt);
                    if (r.hornTimer > 0) r.hornTimer = Math.max(0, r.hornTimer - dt);
                    if (r.spinGrace > 0) r.spinGrace = Math.max(0, r.spinGrace - dt);

                    const sp = sampleAt(samples, totalLen, r.s);
                    const spAhead = sampleAt(samples, totalLen, r.s + 165);
                    const maxCurv = Math.max(sp.curvature, spAhead.curvature * 0.8);
                    // Balanced Habbo Speedway cornering speed: gentle curves are full-throttle, sharp hairpins require briefly lifting off gas
                    const safeCurveSpeed = maxCurv > 0.0029
                        ? Math.max(335, (1.92 / Math.max(0.0029, maxCurv)) * 0.72 * gripMul)
                        : maxSpeedBase * 1.6;

                    if (r.spinTimer > 0)
                    {
                        r.spinTimer = Math.max(0, r.spinTimer - dt);
                        r.spinAngle += dt * 15.5; // Rapid spinning top ("trompo")
                        r.speed = Math.max(120, r.speed * Math.pow(0.28, dt));
                        if (r.spinTimer <= 0)
                        {
                            r.spinGrace = 1.45;
                            r.overSpeedTime = 0;
                        }
                        if (Math.random() < 0.75)
                        {
                            const off = SLOT_OFFSETS[r.slot];
                            race.smoke.push({
                                wx: sp.wx + sp.nx * off + (Math.random() - 0.5) * 18,
                                wy: sp.wy + sp.ny * off + (Math.random() - 0.5) * 18,
                                r: 6 + Math.random() * 6,
                                alpha: 0.85,
                                dark: Math.random() < 0.25
                            });
                        }
                    }
                    else
                    {
                        r.spinAngle = 0;
                        let gas = false;
                        if (r.isHuman)
                        {
                            gas = keysRef.current.gas;
                        }
                        else
                        {
                            const aiTarget = Math.min(maxSpeedBase * r.aiSkill, safeCurveSpeed * (0.94 + Math.random() * 0.05));
                            gas = r.speed < aiTarget;
                            if (r.powerups.length > 0 && Math.random() < dt * 0.65)
                            {
                                firePowerup(r, 0);
                            }
                        }

                        const topSpd = maxSpeedBase * (r.boostTimer > 0 ? 1.30 : 1) * (r.slowTimer > 0 ? 0.55 : 1);
                        if (gas) r.speed = Math.min(topSpd, r.speed + 460 * dt);
                        else r.speed = Math.max(0, r.speed - 640 * dt); // Responsive engine braking when lifting off Space

                        // Only trigger spin-out ("trompo") if player keeps flooring gas through a sharp curve for > 0.24s
                        const overCurveLimit = sp.curvature > 0.0030 && r.speed > safeCurveSpeed * 1.12 && gas && r.boostTimer <= 0 && r.spinGrace <= 0;
                        if (overCurveLimit)
                        {
                            r.overSpeedTime += dt;
                            if (r.overSpeedTime >= 0.24)
                            {
                                r.spinTimer = 0.95;
                                r.spinAngle = 0;
                                r.overSpeedTime = 0;
                            }
                        }
                        else
                        {
                            r.overSpeedTime = Math.max(0, r.overSpeedTime - dt * 2.5);
                        }
                    }

                    const prevLapIdx = Math.floor(r.s / totalLen);
                    r.s += r.speed * dt;
                    const newLapIdx = Math.floor(r.s / totalLen);
                    if (newLapIdx > prevLapIdx)
                    {
                        const lapMs = now - r.lapStartMs;
                        if (r.bestLapMs === 0 || lapMs < r.bestLapMs) r.bestLapMs = lapMs;
                        r.lapStartMs = now;
                        r.lap = newLapIdx + 1;
                        if (r.lap > TOTAL_LAPS)
                        {
                            r.finished = true;
                            r.finishMs = now - race.startTimeMs;
                            if (r.isHuman) finishRace();
                        }
                    }

                    // Pickup collection (on matching slot rail)
                    const wrappedS = ((r.s % totalLen) + totalLen) % totalLen;
                    for (const p of race.pickups)
                    {
                        if (p.cooldown <= 0 && p.slot === r.slot && Math.abs(p.s - wrappedS) < 38)
                        {
                            if (r.powerups.length < 3)
                            {
                                r.powerups.push(p.type);
                            }
                            p.cooldown = 6.5;
                        }
                    }

                    // Hazard collision
                    for (let i = race.hazards.length - 1; i >= 0; i--)
                    {
                        const hz = race.hazards[i];
                        if (hz.ownerId === r.id) continue;
                        const hzS = ((hz.s % totalLen) + totalLen) % totalLen;
                        if (hz.slot === r.slot && Math.abs(hzS - wrappedS) < 34)
                        {
                            if (hz.type === 'glue') r.slowTimer = 2.4;
                            else { r.spinTimer = 1.5; r.speed *= 0.28; }
                            race.hazards.splice(i, 1);
                        }
                    }
                }

                // Update HUD at ~10Hz
                hudAcc += dt;
                if (hudAcc >= 0.1)
                {
                    hudAcc = 0;
                    const sorted = [ ...race.racers ].sort((a, b) => b.s - a.s);
                    const myPos = sorted.findIndex(r => r.isHuman) + 1;
                    const spMe = sampleAt(samples, totalLen, me.s + 195);
                    const warning = spMe.curvature > 0.0030 && me.speed > 420;
                    setHud({
                        lap: Math.min(TOTAL_LAPS, me.lap),
                        pos: myPos,
                        speedPct: Math.min(100, Math.round((me.speed / (maxSpeedBase * 1.25)) * 100)),
                        powerups: [ ...me.powerups ],
                        raceTimeMs: race.startTimeMs ? (now - race.startTimeMs) : 0,
                        warning,
                        spinning: me.spinTimer > 0
                    });
                }
            }

            // ==================== ISOMETRIC CAMERA TRACKING PLAYER CAR ====================
            const me = race.racers[0];
            const meSp = sampleAt(samples, totalLen, me.s);
            const meOff = SLOT_OFFSETS[me.slot];
            const meWx = meSp.wx + meSp.nx * meOff + meSp.tx * 70; // Slight look-ahead
            const meWy = meSp.wy + meSp.ny * meOff + meSp.ty * 70;
            const targetIso = toIso(meWx, meWy);
            if (!race.camInit)
            {
                race.camIx = targetIso.ix;
                race.camIy = targetIso.iy;
                race.camInit = true;
            }
            else
            {
                const smooth = 1 - Math.pow(0.004, dt);
                race.camIx += (targetIso.ix - race.camIx) * smooth;
                race.camIy += (targetIso.iy - race.camIy) * smooth;
            }

            const camOffsetX = vw * 0.5 - race.camIx;
            const camOffsetY = vh * 0.52 - race.camIy;

            // ==================== RENDER ISOMETRIC ARENA ====================
            ctx.fillStyle = selectedTrack.groundFallback;
            ctx.fillRect(0, 0, vw, vh);

            // Scrolling tiled pixel ground texture across the whole viewport!
            if (groundIm.complete && groundIm.naturalWidth > 0)
            {
                const pat = ctx.createPattern(groundIm, 'repeat');
                if (pat)
                {
                    ctx.save();
                    ctx.translate(camOffsetX % groundIm.naturalWidth, camOffsetY % groundIm.naturalHeight);
                    ctx.fillStyle = pat;
                    ctx.fillRect(-groundIm.naturalWidth * 2, -groundIm.naturalHeight * 2, vw + groundIm.naturalWidth * 4, vh + groundIm.naturalHeight * 4);
                    ctx.restore();
                }
            }

            ctx.save();
            ctx.translate(camOffsetX, camOffsetY);

            // 1. Isometric Track Outer Shadow / Embankment
            ctx.beginPath();
            samples.forEach((sp, i) =>
            {
                const p = toIso(sp.wx, sp.wy);
                if (i === 0) ctx.moveTo(p.ix, p.iy + 7);
                else ctx.lineTo(p.ix, p.iy + 7);
            });
            ctx.closePath();
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
            ctx.lineWidth = ROAD_HALF_W * 1.92;
            ctx.lineJoin = 'round';
            ctx.stroke();

            // 2. Alternating 3D Red/White Isometric Kerbs along outer & inner borders (matching Percorso classico!)
            const step = 3;
            for (let i = 0; i < samples.length; i += step)
            {
                const a = samples[i];
                const b = samples[(i + step) % samples.length];
                const isA = Math.floor(i / step) % 2 === 0;
                const kerbCol = isA ? selectedTrack.curbA : selectedTrack.curbB;

                for (const side of [ -1, 1 ])
                {
                    const innerR = ROAD_HALF_W - 6;
                    const outerR = ROAD_HALF_W + 10;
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

            // 3. Road Surface Polygon Strip (authentic tan dirt/asphalt!)
            for (let i = 0; i < samples.length; i++)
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

            // 4. White inner road edge lines + 4 subtle slot-car rail grooves + curve skid marks
            for (const edge of [ -(ROAD_HALF_W - 9), ROAD_HALF_W - 9 ])
            {
                ctx.beginPath();
                samples.forEach((sp, i) =>
                {
                    const p = toIso(sp.wx + sp.nx * edge, sp.wy + sp.ny * edge);
                    if (i === 0) ctx.moveTo(p.ix, p.iy);
                    else ctx.lineTo(p.ix, p.iy);
                });
                ctx.closePath();
                ctx.strokeStyle = selectedTrack.roadEdgeLine;
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            for (const off of SLOT_OFFSETS)
            {
                ctx.beginPath();
                samples.forEach((sp, i) =>
                {
                    const p = toIso(sp.wx + sp.nx * off, sp.wy + sp.ny * off);
                    if (i === 0) ctx.moveTo(p.ix, p.iy);
                    else ctx.lineTo(p.ix, p.iy);
                });
                ctx.closePath();
                ctx.strokeStyle = 'rgba(28, 24, 20, 0.34)';
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            // Curve tire skid marks (like f0 (4).png)
            ctx.strokeStyle = 'rgba(34, 28, 22, 0.25)';
            ctx.lineWidth = 3;
            for (let i = 0; i < samples.length; i += 2)
            {
                const sp = samples[i];
                if (sp.curvature < 0.0017) continue;
                const sp2 = samples[(i + 2) % samples.length];
                for (const off of [ -44, 44 ])
                {
                    const p1 = toIso(sp.wx + sp.nx * off, sp.wy + sp.ny * off);
                    const p2 = toIso(sp2.wx + sp2.nx * off, sp2.wy + sp2.ny * off);
                    ctx.beginPath();
                    ctx.moveTo(p1.ix, p1.iy);
                    ctx.lineTo(p2.ix, p2.iy);
                    ctx.stroke();
                }
            }

            // 5. Checkered Start/Finish Line
            const s0 = samples[0];
            for (let row = 0; row < 2; row++)
            {
                for (let col = -6; col < 6; col++)
                {
                    const u0 = row * 14;
                    const u1 = (row + 1) * 14;
                    const v0 = col * 18;
                    const v1 = (col + 1) * 18;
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

            // 6. Pickups & Hazards on road
            for (const p of race.pickups)
            {
                if (p.cooldown > 0) continue;
                const sp = sampleAt(samples, totalLen, p.s);
                const off = SLOT_OFFSETS[p.slot];
                const iso = toIso(sp.wx + sp.nx * off, sp.wy + sp.ny * off);
                const im = puImgs[p.type];
                if (im.complete && im.naturalWidth > 0)
                {
                    const bob = Math.sin(now * 0.006 + p.s) * 3;
                    ctx.drawImage(im, iso.ix - 17, iso.iy - 22 + bob, 34, 34);
                }
            }

            for (const hz of race.hazards)
            {
                const sp = sampleAt(samples, totalLen, hz.s);
                const off = SLOT_OFFSETS[hz.slot];
                const iso = toIso(sp.wx + sp.nx * off, sp.wy + sp.ny * off);
                const im = hz.type === 'glue' ? fxGlueIm : fxMineIm;
                if (im.complete && im.naturalWidth > 0)
                {
                    ctx.drawImage(im, iso.ix - 18, iso.iy - 14, 36, 28);
                }
            }

            // 7. Tire smoke puffs
            for (const sm of race.smoke)
            {
                const iso = toIso(sm.wx, sm.wy);
                ctx.save();
                ctx.globalAlpha = Math.max(0, sm.alpha);
                ctx.fillStyle = sm.dark ? '#64748b' : '#f1f5f9';
                ctx.beginPath();
                ctx.arc(iso.ix, iso.iy - 4, sm.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // 8. Depth-sorted Props + Isometric Habbo Cars!
            type RenderEntity = { iy: number; draw: () => void };
            const entities: RenderEntity[] = [];

            for (const pr of props)
            {
                entities.push({
                    iy: pr.iy,
                    draw: () =>
                    {
                        if (pr.im.complete && pr.im.naturalWidth > 0)
                        {
                            const w = Math.min(82, pr.im.naturalWidth);
                            const h = Math.min(92, pr.im.naturalHeight);
                            ctx.drawImage(pr.im, pr.ix - w * 0.5, pr.iy - h + 10, w, h);
                        }
                    }
                });
            }

            for (const r of race.racers)
            {
                const sp = sampleAt(samples, totalLen, r.s);
                const off = SLOT_OFFSETS[r.slot];
                const wx = sp.wx + sp.nx * off;
                const wy = sp.wy + sp.ny * off;
                const iso = toIso(wx, wy);
                // True world heading angle (stays upright in 2.5D isometric projection!)
                const baseWorldAngle = Math.atan2(sp.ty, sp.tx);
                const drawWorldAngle = r.spinTimer > 0 ? (baseWorldAngle + r.spinAngle) : baseWorldAngle;

                entities.push({
                    iy: iso.iy,
                    draw: () => drawIsoHabboCar(
                        ctx,
                        iso.ix,
                        iso.iy,
                        drawWorldAngle,
                        r.carId,
                        r.color,
                        avatarHeadMap.get(r.id),
                        r.boostTimer > 0,
                        r.spinTimer > 0,
                        r.name,
                        r.isHuman,
                        r.hornTimer
                    )
                });
            }

            entities.sort((a, b) => a.iy - b.iy);
            for (const ent of entities) ent.draw();

            ctx.restore();

            // 9. Mini Track Radar Overlay (top-left under race info)
            const mapX = 16;
            const mapY = 92;
            const mapW = 148;
            const mapH = 112;
            ctx.save();
            ctx.fillStyle = 'rgba(26, 30, 36, 0.85)';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(mapX, mapY, mapW, mapH, 5);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            samples.forEach((sp, i) =>
            {
                const rx = mapX + 10 + (sp.wx / WORLD_W) * (mapW - 20);
                const ry = mapY + 10 + (sp.wy / WORLD_H) * (mapH - 20);
                if (i === 0) ctx.moveTo(rx, ry);
                else ctx.lineTo(rx, ry);
            });
            ctx.closePath();
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 4;
            ctx.stroke();

            for (const r of race.racers)
            {
                const sp = sampleAt(samples, totalLen, r.s);
                const rx = mapX + 10 + (sp.wx / WORLD_W) * (mapW - 20);
                const ry = mapY + 10 + (sp.wy / WORLD_H) * (mapH - 20);
                ctx.fillStyle = r.isHuman ? '#facc15' : r.color;
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(rx, ry, r.isHuman ? 5 : 3.8, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }
            ctx.restore();

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () =>
        {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [ stage, selectedTrack, selectedCar ]);

    return (
        <div
            className="speedway-game-root"
            style={ { backgroundImage: stage === 'garage' ? `linear-gradient(180deg, rgba(16,22,30,0.68) 0%, rgba(12,16,22,0.88) 100%), url(${ speedwayCockpitImg })` : undefined } }
        >
            { stage === 'garage' && (
                <div className="sw-garage-wrap">
                    <div className="sw-grandstand-hero" style={ { backgroundImage: `url(${ speedwayGrandstandImg })` } }>
                        <div className="sw-grandstand-scrim">
                            <img src={ slotcarLogoImg } alt="Habbten Speedway" className="sw-hero-logo" />
                            <div className="sw-hero-copy">
                                <div className="sw-hero-tag">SLOT-CAR ISOMÉTRICO</div>
                                <div className="sw-hero-sub">Mantén ESPACIO o el botón rojo para acelerar. Suelta antes de las curvas o harás un trompo.</div>
                            </div>
                            <button type="button" className="sw-retro-exit-btn" onClick={ handleLeave }>
                                ✕ Salir
                            </button>
                        </div>
                    </div>

                    <div className="sw-garage-shell">
                        <div className="sw-garage-left">
                            <div className="sw-panel-title">1. Elige tu circuito</div>
                            <div className="sw-track-grid">
                                { TRACKS.map(tr => (
                                    <button
                                        key={ tr.id }
                                        type="button"
                                        className={ `sw-track-card ${ selectedTrackId === tr.id ? 'is-selected' : '' }` }
                                        onClick={ () => setSelectedTrackId(tr.id) }
                                    >
                                        <div className="sw-track-thumb" style={ { backgroundImage: `url(${ tr.groundImg })` } } />
                                        <div className="sw-track-meta">
                                            <b>{ tr.name }</b>
                                            <span>{ tr.subtitle }</span>
                                        </div>
                                    </button>
                                )) }
                            </div>

                            <div className="sw-panel-title mt-1">2. Tu coche y pintura en spray</div>
                            <div className="sw-car-grid">
                                { CARS.map(c => (
                                    <button
                                        key={ c.id }
                                        type="button"
                                        className={ `sw-car-card ${ selectedCarId === c.id ? 'is-selected' : '' }` }
                                        onClick={ () => { setSelectedCarId(c.id); setSelectedPaint(c.bodyColor); } }
                                    >
                                        <img src={ c.thumb } alt={ c.name } />
                                        <span>{ c.name }</span>
                                    </button>
                                )) }
                            </div>
                            <div className="sw-paint-row">
                                <span className="sw-paint-label">Spray:</span>
                                { PAINT_COLORS.map(pc => (
                                    <button
                                        key={ pc.id }
                                        type="button"
                                        className={ `sw-spray-btn ${ selectedPaint === pc.hex ? 'is-selected' : '' }` }
                                        title={ pc.label }
                                        onClick={ () => setSelectedPaint(pc.hex) }
                                    >
                                        <img src={ pc.spray } alt={ pc.label } />
                                    </button>
                                )) }
                            </div>

                            <div className="sw-howto-banner">
                                <img src={ speedwayHowtoImg } alt="Cómo jugar a Habbten Speedway" />
                                <div className="sw-controls-hint">
                                    <b>Controles originales:</b> <code>Espacio</code> o botón rojo = Acelerar · Suelta en curvas para no hacer trompo · <code>1</code>/<code>2</code>/<code>3</code> = Poderes · <code>H</code> = Bocina
                                </div>
                            </div>

                            { rematchError && <div className="sw-error">{ rematchError }</div> }

                            <button type="button" className="sw-start-btn" disabled={ rematchBusy } onClick={ startRace }>
                                { rematchBusy ? 'Preparando pista...' : '¡ARRANCAR CARRERA!' }
                            </button>
                        </div>

                        <div className="sw-garage-right">
                            <div className="sw-panel-title">Clasificación Speedway</div>
                            <div className="sw-lb-tabs">
                                { ([ [ 'week', 'Semana' ], [ 'all', 'Histórico' ], [ 'friends', 'Amigos' ] ] as const).map(([ k, lbl ]) => (
                                    <button key={ k } type="button" className={ lbTab === k ? 'is-active' : '' } onClick={ () => setLbTab(k) }>{ lbl }</button>
                                )) }
                            </div>
                            <div className="sw-lb-list">
                                { lbEntries.length === 0 ? (
                                    <div className="sw-lb-empty">Sé el primer campeón de Habbten Speedway esta semana.</div>
                                ) : lbEntries.map((e, i) => (
                                    <div key={ e.username } className="sw-lb-row">
                                        <span className="sw-lb-rank">#{ i + 1 }</span>
                                        <span className="sw-lb-user">{ e.username }</span>
                                        <span className="sw-lb-score">{ e.score } pts</span>
                                    </div>
                                )) }
                            </div>
                        </div>
                    </div>
                </div>
            ) }

            { stage === 'racing' && (
                <div className="sw-race-fullscreen">
                    <canvas ref={ canvasRef } className="sw-canvas-full" />

                    {/* Top-left classic Habbo Speedway riveted metal HUD */}
                    <div className="sw-retro-race-box">
                        <div className="sw-retro-stat">
                            <span>POS</span>
                            <b>{ hud.pos }°/4</b>
                        </div>
                        <div className="sw-retro-stat">
                            <span>VUELTA</span>
                            <b>{ hud.lap }/{ TOTAL_LAPS }</b>
                        </div>
                        <div className="sw-retro-stat">
                            <span>TIEMPO</span>
                            <b>{ formatMs(hud.raceTimeMs) }</b>
                        </div>
                    </div>

                    {/* Curve / Spinout alert banner */}
                    { (hud.spinning || hud.warning) && (
                        <div className={ `sw-retro-alert ${ hud.spinning ? 'is-spin' : 'is-curve' }` }>
                            { hud.spinning ? '¡TROMPO! PERDISTE TRACCIÓN' : '¡CURVA CERRADA! SUELTA EL ACELERADOR' }
                        </div>
                    ) }

                    {/* Top-right classic Speedway metal Exit button (NO modern navbar!) */}
                    <button type="button" className="sw-retro-exit-btn is-floating" onClick={ handleLeave }>
                        ✕ Salir
                    </button>

                    {/* Official 3-Light Starting Gantry */}
                    { countdown > 0 && (
                        <div className="sw-countdown-overlay">
                            <div className="sw-gantry-box">
                                <img src={ speedwayLightsImg } alt="Semáforo" className="sw-gantry-img" />
                                <div className={ `sw-gantry-lamp lamp-top ${ countdown <= 3 ? 'is-red' : '' }` } />
                                <div className={ `sw-gantry-lamp lamp-bl ${ countdown <= 2 ? 'is-red' : '' }` } />
                                <div className={ `sw-gantry-lamp lamp-br ${ countdown <= 1 ? 'is-amber' : '' }` } />
                                <div className="sw-countdown-num">{ countdown }</div>
                            </div>
                        </div>
                    ) }

                    {/* Bottom-left Speedometer + Horn */}
                    <div className="sw-hud-bl">
                        <div className="sw-speedo-box">
                            <img src={ speedGaugeImg } alt="Velocímetro" className="sw-speedo-img" />
                            <div className="sw-speedo-bar">
                                <div className="sw-speedo-fill" style={ { width: `${ hud.speedPct }%` } } />
                            </div>
                            <span className="sw-speedo-text">{ Math.round(hud.speedPct * 2.4) } km/h</span>
                        </div>
                        <button
                            type="button"
                            className="sw-horn-btn"
                            title="Bocina (H)"
                            onClick={ () => { keysRef.current.horn = true; } }
                        >
                            Bocina (H)
                        </button>
                    </div>

                    {/* Bottom-center Official 3-Slot Metallic Power-Up Bar (Image 63) */}
                    <div className="sw-hud-bc" style={ { backgroundImage: `url(${ speedwayPuSlotsImg })` } }>
                        { [ 0, 1, 2 ].map(slotIdx =>
                        {
                            const pu = hud.powerups[slotIdx] || null;
                            return (
                                <button
                                    key={ slotIdx }
                                    type="button"
                                    className={ `sw-pu-slot ${ pu ? 'has-pu' : '' }` }
                                    disabled={ !pu }
                                    title={ pu ? `${ PU_LABELS[pu] } (Tecla ${ slotIdx + 1 })` : `Ranura ${ slotIdx + 1 } vacía` }
                                    onClick={ () => { keysRef.current.useSlot = slotIdx; } }
                                >
                                    <span className="sw-pu-key">{ slotIdx + 1 }</span>
                                    { pu && <img src={ PU_ICONS[pu] } alt={ PU_LABELS[pu] } /> }
                                </button>
                            );
                        }) }
                    </div>

                    {/* Bottom-right Official Big Red Accelerate Button (Image 47) */}
                    <div className="sw-hud-br">
                        <button
                            type="button"
                            className={ `sw-big-red-btn ${ gasPressedUi ? 'is-pressed' : '' }` }
                            onMouseDown={ () => { keysRef.current.gas = true; setGasPressedUi(true); } }
                            onMouseUp={ () => { keysRef.current.gas = false; setGasPressedUi(false); } }
                            onMouseLeave={ () => { keysRef.current.gas = false; setGasPressedUi(false); } }
                            onTouchStart={ e => { e.preventDefault(); keysRef.current.gas = true; setGasPressedUi(true); } }
                            onTouchEnd={ () => { keysRef.current.gas = false; setGasPressedUi(false); } }
                        >
                            <img src={ speedwayRedBtnImg } alt="Acelerar" />
                            <span>ACELERAR (ESPACIO)</span>
                        </button>
                    </div>
                </div>
            ) }

            { stage === 'results' && (
                <div className="sw-results-shell">
                    <button type="button" className="sw-retro-exit-btn is-floating" onClick={ handleLeave }>
                        ✕ Salir
                    </button>
                    <div className="sw-podium-frame" style={ { backgroundImage: `url(${ speedwayPodiumImg })` } }>
                        <div className="sw-podium-inner">
                            <div className="sw-podium-title">Resultados · { selectedTrack.name }</div>
                            <div className="sw-results-list">
                                { standings.map(st => (
                                    <div key={ st.name } className={ `sw-res-row ${ st.isHuman ? 'is-me' : '' }` }>
                                        <span className="sw-res-pos">{ st.pos }°</span>
                                        <span className="sw-res-dot" style={ { backgroundColor: st.color } } />
                                        <span className="sw-res-name">{ st.name }</span>
                                        <span className="sw-res-time">{ formatMs(st.timeMs) }</span>
                                    </div>
                                )) }
                            </div>
                            { finishData && (
                                <div className="sw-rewards-box">
                                    <b>+{ finishData.score } pts</b> · <b>+{ finishData.reward_credits } Créditos</b> · <b>+{ finishData.reward_duckets } Duckets</b>
                                </div>
                            ) }
                            { rematchError && <div className="sw-error">{ rematchError }</div> }
                            <div className="sw-rematch-bar">
                                <span>Revancha automática en <b>{ rematchCountdown }s</b></span>
                                <div className="sw-res-actions">
                                    <button type="button" className="sw-btn-secondary" onClick={ () => setStage('garage') }>Garaje</button>
                                    <button type="button" className="sw-start-btn sw-btn-compact" disabled={ rematchBusy } onClick={ startRace }>
                                        { rematchBusy ? 'Iniciando...' : 'Correr otra vez' }
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) }
        </div>
    );
};
