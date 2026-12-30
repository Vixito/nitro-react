import { AvatarScaleType, AvatarSetType } from '@nitrots/nitro-renderer';
import { FC, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GetAvatarRenderManager, GetClubMemberLevel, GetConfiguration, GetSessionDataManager, onShockwaveSmallAtlasReady, renderShockwaveSmallDataUrl } from '../../../api';
import { DraggableWindow, DraggableWindowPosition } from '../../../common';
import { useGameCenter, useGamePresence } from '../../../hooks';
import { HabboHeadImg, SnowStormParkaAvatar, trimTransparentImage } from './SnowStormAvatar';
import { MobileJoystick } from '../../mobile/MobileJoystick';
import {
    canStepBetweenTiles,
    findGridPath,
    getGridStepFromKeyboardVector,
    getGridStepFromScreenVector,
    getTileStepTarget,
    gridStepToHabboDir
} from './snowstormMovement.mjs';
import { getSnowStormCountdownSprite } from './snowstormCountdownSprite';

import creditIconImg from '../../../assets/images/eras/flash2012/purse/credit_icon.png';
import ducketIconImg from '../../../assets/images/eras/flash2012/purse/ducket_icon.png';
import closeUbuntuImg from '../../../assets/images/eras/flash2012/skins/close_ubuntu_normal.png';
import closeUbuntuHoverImg from '../../../assets/images/eras/flash2012/skins/close_ubuntu_hover.png';
import closeUbuntuPressedImg from '../../../assets/images/eras/flash2012/skins/close_ubuntu_pressed.png';
import snowStormLobbyImg from '../../../assets/images/gamecenter/snowstorm_lobby.png';
import room1Img from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_1.png';
import room2Img from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_2.png';
import room3Img from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_3.png';
import room4Img from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_4.png';
import room5Img from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_5.png';
import roomArcticImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_arctic.png';
import roomDragonTopImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_dragontop.png';
import roomForbiddenImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_forbidden.png';
import roomRiverbankImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_riverbank_hd.png';
import roomSkullFallsImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_skullfalls_hd.png';
import roomAlgidImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_algid_hd.png';
import roomGlacialImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_glacial_hd.png';
import roomFrostyImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_frosty_hd.png';
import roomPolarImg from '../../../assets/images/gamecenter/snowstorm/Room_snowstorm_polar_hd.png';
import snstBallpileImg from '../../../assets/images/gamecenter/snowstorm/sprite_snst_ballpile.png';
import snstBlock1Img from '../../../assets/images/gamecenter/snowstorm/sprite_snst_block1.png';
import snstIceblockImg from '../../../assets/images/gamecenter/snowstorm/sprite_snst_iceblock.png';
import snstDeadTreeSheetImg from '../../../assets/images/gamecenter/snowstorm/sprite_snst_dead_tree_sheet.png';
import snstFenceImg from '../../../assets/images/gamecenter/snowstorm/sprite_snst_fence_0.png';
import snstTree1Img from '../../../assets/images/gamecenter/snowstorm/sprite_snst_tree1.png';
import bridge0Img from '../../../assets/images/gamecenter/snowstorm/sprite_bridge_0.png';
import bridge2Img from '../../../assets/images/gamecenter/snowstorm/sprite_bridge_2.png';
import icerugPureImg from '../../../assets/images/gamecenter/snowstorm/sprite_icerug_pure.png';
import icerugSnowImg from '../../../assets/images/gamecenter/snowstorm/sprite_icerug_snow.png';
import pillarMarbleImg from '../../../assets/images/gamecenter/snowstorm/sprite_pillar_marble.png';
import greekGateImg from '../../../assets/images/gamecenter/snowstorm/sprite_greek_gate.png';
import dragonBlueImg from '../../../assets/images/gamecenter/snowstorm/sprite_dragon_blue.png';
import dragonRedImg from '../../../assets/images/gamecenter/snowstorm/sprite_dragon_red.png';
import dragonSilverImg from '../../../assets/images/gamecenter/snowstorm/sprite_dragon_silver.png';
import icefallImg from '../../../assets/images/gamecenter/snowstorm/sprite_icefall.png';
import snowrockImg from '../../../assets/images/gamecenter/snowstorm/sprite_snowrock.png';
import chatBubbleBlueImg from '../../../assets/images/gamecenter/snowstorm/chat_bubble_blue.png';
import chatBubbleRedImg from '../../../assets/images/gamecenter/snowstorm/chat_bubble_red.png';
import posesGridImg from '../../../assets/images/gamecenter/snowstorm/Snowstorm_poses_grid.png';
import hudBtnLeaveImg from '../../../assets/images/gamecenter/snowstorm/hud_btn_leave.png';
import hudBtnReloadImg from '../../../assets/images/gamecenter/snowstorm/hud_btn_reload.png';
import hudMittenBlueImg from '../../../assets/images/gamecenter/snowstorm/hud_mitten_blue.png';
import hudMittenRedImg from '../../../assets/images/gamecenter/snowstorm/hud_mitten_red.png';
import berryTreeImg from '../../../assets/images/gamecenter/snowstorm/sprite_berry_tree.png';
import fenceImg from '../../../assets/images/gamecenter/snowstorm/sprite_fence.png';
import pineTreeImg from '../../../assets/images/gamecenter/snowstorm/sprite_pine_tree.png';
import ssHorizonBgImg from '../../../assets/images/gamecenter/snowstorm/ss_horizon_bg.png';
import snowballSmallImg from '../../../assets/images/gamecenter/snowstorm/thumbnails_Extra_ss_snowball.png';
import iceCubeBigImg from '../../../assets/images/gamecenter/snowstorm/thumbnails_Icecube_big.png';
import machineImg from '../../../assets/images/gamecenter/snowstorm/thumbnails_S_snowball_machine_name.png';
import snowstormLogoImg from '../../../assets/images/gamecenter/snowstorm/thumbnails_Snowstorm_Logo.png';
import snowDuckImg from '../../../assets/images/gamecenter/snowstorm/sprite_snow_duck.png';

import './SnowStormGameView.scss';

type Stage = 'matchmaking' | 'lobby' | 'playing' | 'results';
type Team = 'blue' | 'red';
type ArenaTheme = 'arctic' | 'dragontop' | 'classic';
type TileType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
// 0 = snow walkable, 1 = ice water (impassable), 2 = wooden bridge (walkable),
// 3 = snow pine tree (solid), 4 = snow cube bunker h=1 (solid, low cover - lob flies over),
// 5 = wooden fence (solid, low cover - lob flies over), 6 = Snowball Machine,
// 7 = stacked snow bunker h=2 ('B'), 8 = Snow Duck statue ('D'),
// 9 = dead winter pine ('X', snst_tree1_d), 10 = walkable ice rink floor ('S'),
// 11 = stone column ('P'), 12 = Blue Dragon Arch ('A'), 13 = Red Dragon Arch ('R'),
// 14 = Frozen Waterfall ('K'), 15 = impassable MPU boundary ('#')

interface MpuConfig
{
    imageKey: 'mpuArctic' | 'mpuDragonTop' | 'mpuForbidden' | 'mpuSkullFalls' | 'mpuRiverbank' | 'mpuAlgid' | 'mpuGlacial' | 'mpuFrosty' | 'mpuPolar';
    imgW: number;
    imgH: number;
    originX: number;
    originY: number;
    tileW: number;
    tileH: number;
    viewX: number;
    viewY: number;
    viewW: number;
    viewH: number;
    bgTop: string;
    bgBottom: string;
    avatarScale: number;
    drawObstacles?: boolean;
    coverScreen?: boolean;
    anchorTop?: boolean;
}

interface ArenaDef
{
    id: number;
    name: string;
    theme: ArenaTheme;
    preview: string;
    grid: TileType[][];
    mpu?: MpuConfig;
    blueSpawns?: Array<{ x: number; y: number }>;
    redSpawns?: Array<{ x: number; y: number }>;
}

interface RosterBot
{
    id: string;
    name: string;
    figure: string;
    team: Team;
    stars: number;
    isHuman?: boolean;
}

interface Fighter
{
    id: string;
    name: string;
    figure: string;
    team: Team;
    isHuman: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    targetX: number | null;
    targetY: number | null;
    stepFrom: { x: number; y: number } | null;
    stepTo: { x: number; y: number } | null;
    stepProgress: number;
    movePath: Array<{ x: number; y: number }>;
    facingX: number; // 1 = right, -1 = left
    facingY: number; // 1 = down, -1 = up
    dir: number;     // 0..7 true Habbo isometric direction (0=NE,1=E,2=SE,3=S,4=SW,5=W,6=NW,7=N)
    hp: number; // 0..5 (each hit = 1)
    snowballs: number; // 0..5
    reloading: boolean;
    reloadTimer: number;
    koTimer: number;
    invulnTimer: number;
    throwAnimTimer: number;
    hitAnimTimer: number;
    throwCooldown: number;
    walkPhase: number;
    hits: number;
    kos: number;
    throws: number;
    score: number;
    aiThinkTimer: number;
    aiGoalX: number;
    aiGoalY: number;
}

interface SnowballProj
{
    id: number;
    ownerId: string;
    team: Team;
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    progress: number;
    duration: number;
    isLob: boolean;
    arcHeight: number;
}

interface SnowPile
{
    x: number;
    y: number;
    balls: number;
}

interface Particle
{
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
    size: number;
    color: string;
}

interface FloatingPopup
{
    x: number;
    y: number;
    text: string;
    color: string;
    life: number;
    maxLife: number;
}

interface ChatBubble
{
    id: number;
    fighterId: string;
    name: string;
    figure: string;
    team: Team;
    text: string;
    life: number;
}

interface MatchFinishResponse
{
    success: boolean;
    my_score?: number;
    rewards?: { credits: number; duckets: number; score: number };
    unlocked_achievements?: Array<{ achievement: string; title: string; level: number; badge: string }>;
    games_left?: number;
    has_unlimited?: boolean;
}

interface HudSnapshot
{
    timeLeft: number;
    blueScore: number;
    redScore: number;
    myHp: number;
    mySnowballs: number;
    myScore: number;
    myReloading: boolean;
    myKo: boolean;
}

const GRID_SIZE = 16;
const MATCH_DURATION = 120;
const TILE_W = 54;
const TILE_H = 27;

// Measured exact rects from Snowstorm_poses.png (416x101, transparent background)
const POSE_RECTS = {
    blue: {
        idle: { x: 76, y: 8, w: 21, h: 32 },
        back: { x: 10, y: 7, w: 21, h: 32 },
        walk: { x: 42, y: 5, w: 23, h: 36 },
        crouch: { x: 102, y: 9, w: 25, h: 31 },
        ko: { x: 140, y: 9, w: 53, h: 30 },
        throw: { x: 200, y: 6, w: 32, h: 33 },
        hit: { x: 292, y: 10, w: 37, h: 37 }
    },
    red: {
        idle: { x: 83, y: 55, w: 21, h: 32 },
        back: { x: 274, y: 57, w: 23, h: 38 },
        walk: { x: 181, y: 55, w: 27, h: 36 },
        crouch: { x: 378, y: 62, w: 25, h: 31 },
        ko: { x: 213, y: 58, w: 54, h: 30 },
        throw: { x: 44, y: 52, w: 32, h: 33 },
        hit: { x: 8, y: 48, w: 27, h: 36 }
    }
} as const;

const BOT_POOL_BLUE: Omit<RosterBot, 'team'>[] = [
    { id: 'bot-b1', name: 'VentiscaAzul', figure: 'hr-115-45.hd-180-1.ch-255-66.lg-280-110.sh-305-62', stars: 8 },
    { id: 'bot-b2', name: 'NieveAzul', figure: 'hr-515-33.hd-600-2.ch-635-70.lg-715-66.sh-730-62', stars: 7 },
    { id: 'bot-b3', name: 'PinguinoPro', figure: 'hr-828-61.hd-190-2.ch-215-64.lg-275-110.sh-290-62', stars: 6 },
    { id: 'bot-b4', name: 'CopoFrio', figure: 'hr-165-34.hd-185-2.ch-210-66.lg-270-110.sh-300-62', stars: 7 }
];

const BOT_POOL_RED: Omit<RosterBot, 'team'>[] = [
    { id: 'bot-r1', name: 'Llamarada', figure: 'hr-893-61.hd-180-3.ch-255-64.lg-280-110.sh-305-64', stars: 9 },
    { id: 'bot-r2', name: 'Sohaldinho', figure: 'hr-155-42.hd-205-2.ch-210-66.lg-270-82.sh-290-64', stars: 8 },
    { id: 'bot-r3', name: 'VentiRojo', figure: 'hr-540-31.hd-620-1.ch-665-92.lg-700-110.sh-725-64', stars: 7 },
    { id: 'bot-r4', name: 'GlaciarMax', figure: 'hr-100-45.hd-195-1.ch-225-62.lg-285-64.sh-300-64', stars: 6 },
    { id: 'bot-r5', name: 'AvalanchaX', figure: 'hr-545-42.hd-605-2.ch-630-64.lg-705-110.sh-725-64', stars: 7 }
];

const BOT_CHAT_LINES = [
    '¡Al centro por bolas!',
    '¡Toma eso!',
    '¡Cuidado con el lanzamiento alto!',
    '¡Buen disparo!',
    '¡Recargando nieve!',
    '¡Defiendan la máquina!',
    '¡K.O. limpio!',
    '¡Jajaja qué puntería!'
];

function isoVecToHabboDir(isoDx: number, isoDy: number): number
{
    // Convert screen-space isometric vector (+x right, +y down) into Habbo 8-way direction:
    // 0=NE, 1=E, 2=SE, 3=S (front), 4=SW, 5=W, 6=NW, 7=N (back)
    const deg = (Math.atan2(isoDy, isoDx) * 180) / Math.PI;
    if (deg >= -112.5 && deg < -67.5) return 7;
    if (deg >= -67.5 && deg < -22.5) return 0;
    if (deg >= -22.5 && deg < 22.5) return 1;
    if (deg >= 22.5 && deg < 67.5) return 2;
    if (deg >= 67.5 && deg < 112.5) return 3;
    if (deg >= 112.5 && deg < 157.5) return 4;
    if (deg >= -157.5 && deg < -112.5) return 6;
    return 5;
}

function parseMap(rows: string[]): TileType[][]
{
    const mapChar: Record<string, TileType> = {
        '.': 0, '~': 1, '=': 2, 'T': 3, 'I': 4, 'F': 5, 'M': 6, 'B': 7, 'D': 8,
        'X': 9, 'S': 10, 'P': 11, 'A': 12, 'R': 13, 'K': 14, '#': 15
    };
    return rows.map(r => r.split('').map(ch => mapChar[ch] ?? 0));
}

// Arenas de SnowStorm en español
const ARENAS: ArenaDef[] = [
    {
        id: 1,
        name: 'Isla Ártica',
        theme: 'arctic',
        preview: roomArcticImg,
        mpu: {
            imageKey: 'mpuArctic',
            imgW: 1800,
            imgH: 1100,
            originX: 888.3,
            originY: 341.2,
            tileW: 57.6,
            tileH: 28.8,
            viewX: 260,
            viewY: 140,
            viewW: 1280,
            viewH: 740,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 57.6 / 54,
            drawObstacles: true,
            coverScreen: true
        },
        blueSpawns: [
            { x: 2.5, y: 1.5 }, { x: 3.5, y: 1.5 }, { x: 4.5, y: 1.5 }, { x: 5.5, y: 1.5 }, { x: 6.5, y: 1.5 }
        ],
        redSpawns: [
            { x: 13.5, y: 11.5 }, { x: 12.5, y: 12.5 }, { x: 13.5, y: 12.5 }, { x: 11.5, y: 12.5 }, { x: 12.5, y: 11.5 }
        ],
        grid: parseMap([
            '#..T........######',
            '.............#####',
            '..FFFFF.......####',
            '..T..........T.###',
            'BB..............##',
            '.....~~=~~~~...BB#',
            '.....~~...~~...B..',
            '.....~~.M.==...B..',
            'T....==...~~......',
            '.....~~~~=~~......',
            '.....~~~~=~~......',
            '#.................',
            '##.T..............',
            '###...............',
            '####...FT.....BBI#',
            '#####..F........##',
            '######.F.......###'
        ])
    },
    {
        id: 2,
        name: 'Cima del Dragón',
        theme: 'dragontop',
        preview: roomDragonTopImg,
        mpu: {
            imageKey: 'mpuDragonTop',
            imgW: 1800,
            imgH: 1100,
            originX: 892.8,
            originY: 282.7,
            tileW: 57.6,
            tileH: 28.8,
            viewX: 110,
            viewY: 48,
            viewW: 1580,
            viewH: 910,
            bgTop: '#278fff',
            bgBottom: '#ffffff',
            avatarScale: 57.6 / 54,
            drawObstacles: true,
            coverScreen: true
        },
        blueSpawns: [
            { x: 1.5, y: 5.5 }, { x: 1.5, y: 6.5 }, { x: 1.5, y: 7.5 }, { x: 1.5, y: 8.5 }, { x: 1.5, y: 9.5 }
        ],
        redSpawns: [
            { x: 16.5, y: 6.5 }, { x: 16.5, y: 7.5 }, { x: 16.5, y: 8.5 }, { x: 16.5, y: 9.5 }, { x: 16.5, y: 10.5 }
        ],
        grid: parseMap([
            '####........########',
            '###..........#######',
            '##............######',
            '#..............#####',
            '...I............####',
            '...............I.###',
            '...I..............##',
            '.........I.....I...#',
            '...I................',
            '.......I.I.I...I....',
            '...I................',
            '#........I.....I....',
            '##.I...............#',
            '###............I..##',
            '####..............##',
            '#####............###',
            '######...........###',
            '#######.........####',
            '#########......#####',
            '##########...#######'
        ])
    },
    {
        id: 8,
        name: 'Bosque Prohibido',
        theme: 'classic',
        preview: roomForbiddenImg,
        mpu: {
            imageKey: 'mpuForbidden',
            imgW: 1800,
            imgH: 1100,
            originX: 899,
            originY: 263,
            tileW: 64,
            tileH: 32,
            viewX: 110,
            viewY: 0,
            viewW: 1580,
            viewH: 890,
            bgTop: '#050810',
            bgBottom: '#000000',
            avatarScale: 64 / 54,
            drawObstacles: true,
            coverScreen: true,
            anchorTop: true
        },
        blueSpawns: [
            { x: 6.5, y: 4.5 }, { x: 7.5, y: 4.5 }, { x: 6.5, y: 5.5 }, { x: 7.5, y: 5.5 }, { x: 8.5, y: 4.5 }
        ],
        redSpawns: [
            { x: 13.5, y: 13.5 }, { x: 14.5, y: 13.5 }, { x: 13.5, y: 14.5 }, { x: 14.5, y: 14.5 }, { x: 12.5, y: 14.5 }
        ],
        grid: parseMap([
            '#######.....##########',
            '#####........#########',
            '####....T.T.T.########',
            '###...TT......T#######',
            '##..T.......X...######',
            '#.............T.T#####',
            '#..T.T.........X..####',
            '........T..X.......###',
            '..T.T......T.......T##',
            '......X.......X......#',
            '.........T...........#',
            '#..T........X......T.#',
            '##.....X.............#',
            '###TT.............T..#',
            '####..T....T........##',
            '#####.............T###',
            '######.T.........T####',
            '#######......T....####',
            '########T.......T#####',
            '#########.T..T.T######',
            '##########..T.########',
            '######################'
        ])
    },
    {
        id: 3,
        name: 'Asalto a Cataratas Calavera',
        theme: 'arctic',
        preview: roomSkullFallsImg,
        mpu: {
            imageKey: 'mpuSkullFalls',
            imgW: 2880,
            imgH: 1413,
            originX: 1826.5,
            originY: 193,
            tileW: 96,
            tileH: 48,
            viewX: 120,
            viewY: 40,
            viewW: 2500,
            viewH: 1340,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 96 / 54,
            coverScreen: true
        },
        blueSpawns: [
            { x: 5.5, y: 7.5 }, { x: 6.5, y: 7.5 }, { x: 7.5, y: 7.5 }, { x: 6.5, y: 8.5 }, { x: 7.5, y: 8.5 }
        ],
        redSpawns: [
            { x: 16.5, y: 15.5 }, { x: 17.5, y: 15.5 }, { x: 16.5, y: 16.5 }, { x: 17.5, y: 16.5 }, { x: 18.5, y: 16.5 }
        ],
        grid: parseMap([
            '##.#########################',
            '##..########################',
            '##...#######################',
            '##....###.##################',
            '##.....#...#################',
            '##...........###############',
            '##...........###############',
            '##...........###############',
            '##...........###############',
            '##...........###############',
            '###..........###.###########',
            '#####........###..##########',
            '#######......###...#########',
            '########....=====..#########',
            '##########..#####..#########',
            '###########..###...##.######',
            '############.###...##...####',
            '########.###.###........####',
            '##..####..#..###..####.#####',
            '##...####....###..####.#####',
            '#.....###....###..###......#',
            '..........=..###..###.###...',
            '......####=#####..###.###..#',
            '......####=#####...##.##..##',
            '......####=#####...##....###',
            '......###.=#......##....####',
            '......###...####..###..#####',
            '......###...####...##.######',
            '......###....###..##########',
            '#########....###..##########',
            '#########.....##...#########',
            '#########...####..##########',
            '#########...####.###########',
            '#########...################',
            '#########...################',
            '#########.....##############',
            '#########....###############',
            '#########...################',
            '#########..#################',
            '#########.##################'
        ])
    },
    {
        id: 9,
        name: 'Asedio en la Orilla',
        theme: 'arctic',
        preview: roomRiverbankImg,
        mpu: {
            imageKey: 'mpuRiverbank',
            imgW: 2880,
            imgH: 1413,
            originX: 1106.5,
            originY: -71,
            tileW: 96,
            tileH: 48,
            viewX: 80,
            viewY: 40,
            viewW: 2600,
            viewH: 1340,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 96 / 54,
            coverScreen: true
        },
        blueSpawns: [
            { x: 14.5, y: 13.5 }, { x: 15.5, y: 13.5 }, { x: 14.5, y: 14.5 }, { x: 15.5, y: 14.5 }, { x: 16.5, y: 13.5 }
        ],
        redSpawns: [
            { x: 26.5, y: 14.5 }, { x: 27.5, y: 14.5 }, { x: 26.5, y: 15.5 }, { x: 27.5, y: 15.5 }, { x: 28.5, y: 14.5 }
        ],
        grid: parseMap([
            '###############.#####.###################',
            '###.###########..####..##################',
            '###.###########...###...#################',
            '###.###########...###.....###############',
            '.......####.###...###.....###############',
            '.###...####.###...###......##############',
            '.###........###...###..###..#############',
            '.###....###..##...###..##################',
            '.##########..##...###..####M#.###########',
            '############......###..######..##########',
            '############......###...##.#....#########',
            '.......####.......###...##.......########',
            '..................###.............#######',
            '........###.......###..............######',
            '.......####.......###................####',
            '...########.......===................####',
            '##.##########.....===.................###',
            '##.##########.....===........###.......##',
            '.......####.......===........#####......#',
            '.......####.......===........####M#......',
            '..................===........######.....#',
            '........###.......###.........##.#.....##',
            '#...#######.......###.........##......###',
            '############......###................####',
            '############......###...............#####',
            '####...####.......###..............######',
            '#####.......###...###..###........#######',
            '######..###.###...###..#####.....########',
            '#######.###.###...###..####M#...#########',
            '###########.###...###..######..##########',
            '###############.#.###...##.#..###########',
            '###############..####...##...############',
            '#####################.......#############',
            '#####################......##############',
            '#######################...###############',
            '########################.################'
        ])
    },
    {
        id: 4,
        name: 'Río Helado',
        theme: 'arctic',
        preview: roomAlgidImg,
        mpu: {
            imageKey: 'mpuAlgid',
            imgW: 2880,
            imgH: 1413,
            originX: 1010.5,
            originY: -407.0,
            tileW: 96,
            tileH: 48,
            viewX: 80,
            viewY: 40,
            viewW: 2600,
            viewH: 1340,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 96 / 54,
            coverScreen: true
        },
        blueSpawns: [
            { x: 7.5, y: 20.5 }, { x: 6.5, y: 20.5 }, { x: 7.5, y: 19.5 }, { x: 7.5, y: 21.5 }, { x: 8.5, y: 20.5 }
        ],
        redSpawns: [
            { x: 42.5, y: 25.5 }, { x: 41.5, y: 25.5 }, { x: 42.5, y: 24.5 }, { x: 42.5, y: 26.5 }, { x: 43.5, y: 25.5 }
        ],
        grid: parseMap([
            '##################..#########################',
            '#################....########################',
            '################......#######################',
            '#################......######################',
            '##############.####.....#####################',
            '#############...####....#####################',
            '############.....###.....####################',
            '###########.......#.......####.##############',
            '##########................####..#############',
            '#########.................###.....###########',
            '########..................##.....############',
            '#######...................##......###########',
            '######....................##.......##########',
            '#####.....................##.......##########',
            '####......................##........#########',
            '####.......................#.........########',
            '################......................#######',
            '#################.##........=..........#.####',
            '..#####...........##########=#######......###',
            '...###............##########=#######...#...##',
            '#..###............##########=#######....##...',
            '##..###.........#########...=#...####....##..',
            '###..####........####.####.......######..####',
            '####..####........###..####......#######..###',
            '#####..###.......####...#M#......###.###...##',
            '######..#........====....#.......###..#.....#',
            '#######...........######.......#####.......=.',
            '########..........######.......############=#',
            '#########.........###.#........############=#',
            '##########........###.....####.##.#########=#',
            '###########.##....############.....#.......=#',
            '###############...#########.........##.....##',
            '################..#########.........###...###',
            '##################=.....###..........###.####',
            '###################.....###...........#######',
            '###################.....###............######',
            '##################......###...........#######',
            '##################......###..........########',
            '###################.....###.........#########',
            '####################....###........##########',
            '#####################...###.......###########',
            '######################..###......############',
            '#######################.###.....#############',
            '###########################....##############',
            '###########################...###############',
            '###########################..################',
            '###########################.#################'
        ])
    },
    {
        id: 5,
        name: 'Fuerte Glacial',
        theme: 'classic',
        preview: roomGlacialImg,
        mpu: {
            imageKey: 'mpuGlacial',
            imgW: 2880,
            imgH: 1413,
            originX: 1154.5,
            originY: -335.0,
            tileW: 96,
            tileH: 48,
            viewX: 80,
            viewY: 40,
            viewW: 2600,
            viewH: 1340,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 96 / 54,
            coverScreen: true
        },
        blueSpawns: [
            { x: 3.5, y: 17.5 }, { x: 2.5, y: 17.5 }, { x: 3.5, y: 16.5 }, { x: 3.5, y: 18.5 }, { x: 4.5, y: 17.5 }
        ],
        redSpawns: [
            { x: 35.5, y: 16.5 }, { x: 34.5, y: 16.5 }, { x: 35.5, y: 15.5 }, { x: 35.5, y: 17.5 }, { x: 36.5, y: 16.5 }
        ],
        grid: parseMap([
            '###############.######################',
            '##############...#.###################',
            '#############........#################',
            '############..##......#.##############',
            '#############.###........#############',
            '#############.###......###############',
            '############..###......###############',
            '############..###......###############',
            '#######..####.####...#################',
            '######....###.######.#####.###########',
            '#####......#...#####.#####..##########',
            '####..............##.##......#..######',
            '###..............................#####',
            '##................................####',
            '#.....###................##........###',
            '......###.................##........##',
            '......###..................##........#',
            '##...####..................####.......',
            '###..####...................####..####',
            '####.######..................####.####',
            '####.######...................###.####',
            '#.#...#####........######......#..####',
            '#....######........######.........####',
            '##....###..........######.........####',
            '###...###..........######..........###',
            '###...####.........######.........####',
            '####..######.......######.........####',
            '#####..######.....................####',
            '######.##.###.....................####',
            '#######....#......................####',
            '########..........................####',
            '#########..........................###',
            '##########.........................###',
            '#############.......................##',
            '##############..............#........#',
            '###############..............##.....##',
            '#################..########...##...###'
        ])
    },
    {
        id: 6,
        name: 'Bosque Helado',
        theme: 'classic',
        preview: roomFrostyImg,
        mpu: {
            imageKey: 'mpuFrosty',
            imgW: 2880,
            imgH: 1413,
            originX: 962.5,
            originY: -143.0,
            tileW: 96,
            tileH: 48,
            viewX: 80,
            viewY: 40,
            viewW: 2600,
            viewH: 1340,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 96 / 54,
            coverScreen: true
        },
        blueSpawns: [
            { x: 2.5, y: 16.5 }, { x: 1.5, y: 16.5 }, { x: 2.5, y: 15.5 }, { x: 2.5, y: 17.5 }, { x: 3.5, y: 16.5 }
        ],
        redSpawns: [
            { x: 39.5, y: 18.5 }, { x: 38.5, y: 18.5 }, { x: 39.5, y: 17.5 }, { x: 39.5, y: 19.5 }, { x: 40.5, y: 18.5 }
        ],
        grid: parseMap([
            '##################..########################',
            '############.######..#..####################',
            '############..#..###.....#.#################',
            '###########.......####......################',
            '############..##...####.....################',
            '#############..##...###......###############',
            '##############.###...#.#......##############',
            '##############..####....##.....#############',
            '#############....####....##.....############',
            '############......###....####....###########',
            '#####..######......#......####..############',
            '######..###.##.............####..###########',
            '#######..#..####............###..###########',
            '###.###......####............#....##########',
            '###..#........####.................#########',
            '.#.............###..................########',
            '........#.......#....................#.#####',
            '##.......##................#............####',
            '###......###................##...........#.#',
            '###.......###................##.............',
            '##.........####..............####..........#',
            '###.........####..............####........##',
            '#####........###...............####......###',
            '#######.......#.................###.....####',
            '########..........##.............#.....#####',
            '###########........##.................######',
            '#############......###...............#######',
            '##############......####............########',
            '###############......####..........#########',
            '#################.....###.........##########',
            '##################.....#.........###########',
            '##################..............############',
            '#################..............#############',
            '################..............##############',
            '##################..#........###############',
            '###################..##.....################',
            '####################..##...#################',
            '####################..######################',
            '####################...#####################',
            '######################..####################'
        ])
    },
    {
        id: 7,
        name: 'Laberinto Polar',
        theme: 'classic',
        preview: roomPolarImg,
        mpu: {
            imageKey: 'mpuPolar',
            imgW: 2880,
            imgH: 1413,
            originX: 962.5,
            originY: -383.0,
            tileW: 96,
            tileH: 48,
            viewX: 80,
            viewY: 40,
            viewW: 2600,
            viewH: 1340,
            bgTop: '#dff4ff',
            bgBottom: '#ffffff',
            avatarScale: 96 / 54,
            coverScreen: true
        },
        blueSpawns: [
            { x: 4.5, y: 18.5 }, { x: 3.5, y: 18.5 }, { x: 4.5, y: 17.5 }, { x: 4.5, y: 19.5 }, { x: 5.5, y: 18.5 }
        ],
        redSpawns: [
            { x: 44.5, y: 22.5 }, { x: 43.5, y: 22.5 }, { x: 44.5, y: 21.5 }, { x: 44.5, y: 23.5 }, { x: 45.5, y: 22.5 }
        ],
        grid: parseMap([
            '####################..##########################',
            '###################....#########################',
            '####################....#..#####################',
            '###################.........####################',
            '###################........#####################',
            '###################........#####################',
            '###################.#####......#################',
            '###################.#####.#####.################',
            '###################.#####.#####..###############',
            '##########..........#####.#####..###############',
            '##########.#####.##.#####.#####..###############',
            '##########.#####.##.......#####..###############',
            '##########.##....##.##.##........###############',
            '####.#####.##.#####.##.##.######.###############',
            '####..####.##.#####.##.##.######.###############',
            '#####.####..........##.##.##............########',
            '#.###.####.##.#####.#####.#######.#####.########',
            '...#.......##.#####.#####.#######.#####.########',
            '#.....####.##.##.##............##.##....##.#####',
            '###...####.##....##............##.##.#####..####',
            '####....##.##.#####............##.##.#####..####',
            '####..####.##.#####............##.##.#####...###',
            '####..####....................................##',
            '#####......##.#####............#####.#######...#',
            '##########.##.#####............#####.#######....',
            '##########.##....##............##...............',
            '##########.##.##.##............#####.#######...#',
            '##########.##.##.##............#####.#######..##',
            '##########.##.##.##..........................###',
            '################.##.######.########.#######.####',
            '################.##.######.########.############',
            '#############....##.######.##.......############',
            '###################.######.##.#####.############',
            '###################.######.##.#####.....########',
            '################....######.##.#####.############',
            '###################.................############',
            '###################.######.#####.###############',
            '###################.######.#####.###############',
            '##########################.#####...#############',
            '##########################.#####.###############',
            '######################.....#####.###############',
            '#######################....#####################',
            '########################...#####################',
            '#########################.....##################',
            '##########################...###################',
            '###########################.####################'
        ])
    }
];

function isTileWalkable(grid: TileType[][], gx: number, gy: number): boolean
{
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const gh = grid.length;
    const gw = grid[0]?.length || 0;
    if (ix < 0 || iy < 0 || ix >= gw || iy >= gh) return false;
    const t = grid[iy][ix];
    return t === 0 || t === 2 || t === 10;
}

function isWalkable(grid: TileType[][], gx: number, gy: number, _radius = 0): boolean
{
    return isTileWalkable(grid, gx, gy);
}

function findSafeSpawn(grid: TileType[][], team: Team): { x: number; y: number }
{
    const gh = grid.length;
    const gw = grid[0]?.length || GRID_SIZE;
    for (let attempt = 0; attempt < 50; attempt++)
    {
        const bx = team === 'blue'
            ? Math.floor(Math.random() * Math.min(6, gw)) + 0.5
            : Math.max(0, gw - 6) + Math.floor(Math.random() * Math.min(6, gw)) + 0.5;
        const by = team === 'blue'
            ? Math.floor(Math.random() * Math.min(6, gh)) + 0.5
            : Math.max(0, gh - 6) + Math.floor(Math.random() * Math.min(6, gh)) + 0.5;
        if (isWalkable(grid, bx, by, 0.38)) return { x: bx, y: by };
    }
    for (let y = 0; y < gh; y++)
    {
        for (let x = 0; x < gw; x++)
        {
            const tx = team === 'blue' ? x : gw - 1 - x;
            const ty = team === 'blue' ? y : gh - 1 - y;
            if (isWalkable(grid, tx + 0.5, ty + 0.5, 0.36)) return { x: tx + 0.5, y: ty + 0.5 };
        }
    }
    return team === 'blue' ? { x: 0.5, y: 0.5 } : { x: gw - 0.5, y: gh - 0.5 };
}

function blocksDirectShot(grid: TileType[][], gx: number, gy: number): boolean
{
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const gh = grid.length;
    const gw = grid[0]?.length || 0;
    if (ix < 0 || iy < 0 || ix >= gw || iy >= gh) return true;
    const t = grid[iy][ix];
    if (t === 0 || t === 1 || t === 2 || t === 10 || t === 15) return false;
    // Tight inner core so players peeking beside a tree/bunker can still be hit fairly!
    const fx = gx - ix;
    const fy = gy - iy;
    return fx >= 0.18 && fx <= 0.82 && fy >= 0.18 && fy <= 0.82;
}

function findMachineTiles(grid: TileType[][]): Array<{ x: number; y: number }>
{
    const list: Array<{ x: number; y: number }> = [];
    const gh = grid.length;
    const gw = grid[0]?.length || 0;
    for (let y = 0; y < gh; y++)
    {
        for (let x = 0; x < gw; x++)
        {
            if (grid[y][x] === 6) list.push({ x: x + 0.5, y: y + 0.5 });
        }
    }
    return list;
}

function findMachineTile(grid: TileType[][]): { x: number; y: number } | null
{
    const list = findMachineTiles(grid);
    return list.length > 0 ? list[0] : null;
}

class SnowStormAudio
{
    private ctx: AudioContext | null = null;
    public muted = false;

    public setMuted(muted: boolean)
    {
        this.muted = muted;
        if (!this.ctx) return;
        if (muted)
        {
            if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
        }
        else if (this.ctx.state === 'suspended')
        {
            this.ctx.resume().catch(() => {});
        }
    }

    private ensure(): AudioContext | null
    {
        if (this.muted) return null;
        if (!this.ctx)
        {
            const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended')
        {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    public playThrow(isLob = false)
    {
        const ctx = this.ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isLob ? 420 : 580, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(isLob ? 210 : 180, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.14);
    }

    public playHit()
    {
        const ctx = this.ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(75, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
    }

    public playKo()
    {
        const ctx = this.ensure();
        if (!ctx) return;
        [ 523, 659, 784 ].forEach((freq, i) =>
        {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            const t = ctx.currentTime + i * 0.06;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.06, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(gain).connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.15);
        });
    }

    public playReload()
    {
        const ctx = this.ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(360, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    }

    public playCountdownTick()
    {
        const ctx = this.ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(760, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
    }

    public playWhistle()
    {
        const ctx = this.ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1650, ctx.currentTime);
        osc.frequency.setValueAtTime(1920, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.07, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.34);
    }
}

export const SnowStormGameView: FC = () =>
{
    const { setIsSnowStormPlaying, setIsSnowStormLobbyVisible } = useGameCenter();
    const { setMyGamePresence } = useGamePresence();
    const isHcMember = GetClubMemberLevel() > 0;

    const session = GetSessionDataManager();
    const myUsername = session?.userName || 'Jugador';
    const myFigure = session?.figure || 'hr-115-42.hd-195-19.ch-3030-82.lg-275-1408.sh-295-1321';

    const [ stage, setStage ] = useState<Stage>('matchmaking');
    const [ selectedArenaId, setSelectedArenaId ] = useState<number>(() => ARENAS[Math.floor(Math.random() * ARENAS.length)].id);
    const [ matchmakingCountdown, setMatchmakingCountdown ] = useState<number>(6);
    const [ lobbyCountdown, setLobbyCountdown ] = useState<number>(5);
    const [ showLeaveModal, setShowLeaveModal ] = useState<boolean>(false);
    const [ muted, setMuted ] = useState<boolean>(false);
    const [ chatOpen, setChatOpen ] = useState<boolean>(false);
    const [ chatText, setChatText ] = useState<string>('');
    const [ rematchCountdown, setRematchCountdown ] = useState<number>(20);
    const [ rematchBusy, setRematchBusy ] = useState<boolean>(false);
    const [ rematchError, setRematchError ] = useState<string | null>(null);
    const autoRematchFiredRef = useRef<boolean>(false);
    const [ finishData, setFinishData ] = useState<MatchFinishResponse | null>(null);
    const [ finalFighters, setFinalFighters ] = useState<Fighter[]>([]);
    const [ finalBlueScore, setFinalBlueScore ] = useState<number>(0);
    const [ finalRedScore, setFinalRedScore ] = useState<number>(0);

    const [ hud, setHud ] = useState<HudSnapshot>({
        timeLeft: MATCH_DURATION,
        blueScore: 0,
        redScore: 0,
        myHp: 5,
        mySnowballs: 5,
        myScore: 0,
        myReloading: false,
        myKo: false
    });

    const selectedArena = useMemo(() => ARENAS.find(a => a.id === selectedArenaId) || ARENAS[0], [ selectedArenaId ]);

    const rosterBlue: RosterBot[] = useMemo(() => ([
        { id: 'human', name: myUsername, figure: myFigure, team: 'blue', stars: 10, isHuman: true },
        ...BOT_POOL_BLUE.map(b => ({ ...b, team: 'blue' as Team }))
    ]), [ myUsername, myFigure ]);

    const rosterRed: RosterBot[] = useMemo(() => (
        BOT_POOL_RED.map(b => ({ ...b, team: 'red' as Team }))
    ), []);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const audioRef = useRef<SnowStormAudio>(new SnowStormAudio());
    const keysRef = useRef<Set<string>>(new Set());
    const joyVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
    const joySessionRef = useRef<{ startedAt: number; moved: boolean; startVx: number; startVy: number }>({
        startedAt: 0,
        moved: false,
        startVx: 0,
        startVy: 0
    });
    const chatInputRef = useRef<HTMLInputElement | null>(null);

    // Loaded sprite images (official Habbo .nitro furni renders)
    const spritesRef = useRef<{
        poses?: HTMLImageElement;
        machine?: HTMLImageElement;
        iceCube?: HTMLImageElement;
        snowball?: HTMLImageElement;
        pineTree?: HTMLImageElement;
        berryTree?: HTMLImageElement;
        fence?: HTMLImageElement;
        snowDuck?: HTMLImageElement;
        ballpile?: HTMLImageElement;
        deadTreeSheet?: HTMLImageElement;
        snstBlock1?: HTMLImageElement;
        snstIceblock?: HTMLImageElement;
        snstFence?: HTMLImageElement;
        snstTree1?: HTMLImageElement;
        bridge0?: HTMLImageElement;
        bridge2?: HTMLImageElement;
        icerugPure?: HTMLImageElement;
        icerugSnow?: HTMLImageElement;
        pillarMarble?: HTMLImageElement;
        greekGate?: HTMLImageElement;
        dragonBlue?: HTMLImageElement;
        dragonRed?: HTMLImageElement;
        dragonSilver?: HTMLImageElement;
        icefall?: HTMLImageElement;
        snowrock?: HTMLImageElement;
        mpuArctic?: HTMLImageElement;
        mpuDragonTop?: HTMLImageElement;
        mpuForbidden?: HTMLImageElement;
        mpuSkullFalls?: HTMLImageElement;
        mpuRiverbank?: HTMLImageElement;
        mpuAlgid?: HTMLImageElement;
        mpuGlacial?: HTMLImageElement;
        mpuFrosty?: HTMLImageElement;
        mpuPolar?: HTMLImageElement;
        chatBubbleBlue?: HTMLImageElement;
        chatBubbleRed?: HTMLImageElement;
    }>({});

    // Cached real Habbo heads rendered in ALL 8 isometric directions (0..7)
    const headCacheRef = useRef<Map<string, Record<number, HTMLImageElement>>>(new Map());

    // Mutable match engine state
    const engineRef = useRef<{
        running: boolean;
        finished: boolean;
        arena: ArenaDef;
        startCountdown: number;
        lastCountdownInt: number;
        timeLeft: number;
        fighters: Fighter[];
        projectiles: SnowballProj[];
        piles: SnowPile[];
        particles: Particle[];
        popups: FloatingPopup[];
        chats: ChatBubble[];
        nextProjId: number;
        nextChatId: number;
        pileTimer: number;
        cameraOriginX: number;
        cameraOriginY: number;
        scale: number;
        mpuDrawX: number;
        mpuDrawY: number;
        mpuScale: number;
    } | null>(null);

    // Register real game presence ("está jugando un juego SNOW STORM") on mount
    // and blur any active hotel room chat input so keystrokes never leak into the room!
    useEffect(() =>
    {
        if (document.activeElement instanceof HTMLElement)
        {
            document.activeElement.blur();
        }
        setMyGamePresence('snowstorm', 'SNOW STORM');
        return () =>
        {
            setMyGamePresence(null);
        };
    }, [ setMyGamePresence ]);

    // Preload PNG sprites
    useEffect(() =>
    {
        const load = (src: string, key: keyof typeof spritesRef.current) =>
        {
            const img = new Image();
            img.src = src;
            img.onload = () => { spritesRef.current[key] = img; };
        };
        load(posesGridImg, 'poses');
        load(machineImg, 'machine');
        load(iceCubeBigImg, 'iceCube');
        load(snowballSmallImg, 'snowball');
        load(pineTreeImg, 'pineTree');
        load(berryTreeImg, 'berryTree');
        load(fenceImg, 'fence');
        load(snowDuckImg, 'snowDuck');
        load(snstBallpileImg, 'ballpile');
        load(snstDeadTreeSheetImg, 'deadTreeSheet');
        load(snstBlock1Img, 'snstBlock1');
        load(snstIceblockImg, 'snstIceblock');
        load(snstFenceImg, 'snstFence');
        load(snstTree1Img, 'snstTree1');
        load(bridge0Img, 'bridge0');
        load(bridge2Img, 'bridge2');
        load(icerugPureImg, 'icerugPure');
        load(icerugSnowImg, 'icerugSnow');
        load(pillarMarbleImg, 'pillarMarble');
        load(greekGateImg, 'greekGate');
        load(dragonBlueImg, 'dragonBlue');
        load(dragonRedImg, 'dragonRed');
        load(dragonSilverImg, 'dragonSilver');
        load(icefallImg, 'icefall');
        load(snowrockImg, 'snowrock');
        load(roomArcticImg, 'mpuArctic');
        load(roomDragonTopImg, 'mpuDragonTop');
        load(roomForbiddenImg, 'mpuForbidden');
        load(roomSkullFallsImg, 'mpuSkullFalls');
        load(roomRiverbankImg, 'mpuRiverbank');
        load(roomAlgidImg, 'mpuAlgid');
        load(roomGlacialImg, 'mpuGlacial');
        load(roomFrostyImg, 'mpuFrosty');
        load(roomPolarImg, 'mpuPolar');
        load(chatBubbleBlueImg, 'chatBubbleBlue');
        load(chatBubbleRedImg, 'chatBubbleRed');
    }, []);

    // Pre-render authentic Shockwave SMALL (sh_) Habbo heads in ALL 8 directions (0..7)
    useEffect(() =>
    {
        let alive = true;
        const allFigures = Array.from(new Set([ ...rosterBlue, ...rosterRed ].map(r => r.figure)));

        const renderAllSmall = () =>
        {
            if (!alive) return;
            allFigures.forEach(figure =>
            {
                const entry = headCacheRef.current.get(figure) || {};
                headCacheRef.current.set(figure, entry);

                for (let d = 0; d < 8; d++)
                {
                    const dirUrl = renderShockwaveSmallDataUrl(figure, { direction: d, headDirection: d, headOnly: true });
                    if (dirUrl)
                    {
                        const dirIdx = d;
                        trimTransparentImage(dirUrl, (_u, trimmedImg) => { if (alive) entry[dirIdx] = trimmedImg; });
                    }
                }
            });
        };

        const unsub = onShockwaveSmallAtlasReady(renderAllSmall);
        return () =>
        {
            alive = false;
            unsub();
        };
    }, [ rosterBlue, rosterRed ]);

    const toggleMute = useCallback(() =>
    {
        const next = !audioRef.current.muted;
        audioRef.current.setMuted(next);
        setMuted(next);
    }, []);

    useEffect(() =>
    {
        audioRef.current.setMuted(muted);
    }, [ muted ]);

    useEffect(() => () =>
    {
        audioRef.current.setMuted(true);
    }, []);

    const exitToLobby = useCallback(async (applyPenalty: boolean) =>
    {
        try
        {
            await fetch('/api/games/snowstorm/leave', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ inMatch: applyPenalty })
            });
        }
        catch
        {
            // Ignore
        }
        setMyGamePresence(null);
        setIsSnowStormPlaying(false);
        setIsSnowStormLobbyVisible(true);
    }, [ setIsSnowStormPlaying, setIsSnowStormLobbyVisible, setMyGamePresence ]);

    const spawnMatch = useCallback((arena: ArenaDef) =>
    {
        const blueSpawns = arena.blueSpawns || [
            { x: 1.5, y: 1.5 }, { x: 2.5, y: 1.5 }, { x: 1.5, y: 2.5 }, { x: 3.5, y: 1.5 }, { x: 1.5, y: 3.5 }
        ];
        const redSpawns = arena.redSpawns || [
            { x: 14.5, y: 14.5 }, { x: 13.5, y: 14.5 }, { x: 14.5, y: 13.5 }, { x: 12.5, y: 14.5 }, { x: 14.5, y: 12.5 }
        ];

        const usedTiles = new Set<string>();
        const claimSpawn = (rawSp: { x: number; y: number }, team: Team): { x: number; y: number } =>
        {
            const sx = Math.floor(rawSp.x);
            const sy = Math.floor(rawSp.y);
            if (isTileWalkable(arena.grid, sx, sy) && !usedTiles.has(`${ sx },${ sy }`))
            {
                usedTiles.add(`${ sx },${ sy }`);
                return { x: sx + 0.5, y: sy + 0.5 };
            }
            for (let attempt = 0; attempt < 60; attempt++)
            {
                const sp = findSafeSpawn(arena.grid, team);
                const k = `${ Math.floor(sp.x) },${ Math.floor(sp.y) }`;
                if (!usedTiles.has(k))
                {
                    usedTiles.add(k);
                    return sp;
                }
            }
            return findSafeSpawn(arena.grid, team);
        };

        const makeFighter = (bot: RosterBot, rawSp: { x: number; y: number }): Fighter =>
        {
            const sp = claimSpawn(rawSp, bot.team);
            return ({
                id: bot.id,
                name: bot.name,
                figure: bot.figure,
                team: bot.team,
                isHuman: !!bot.isHuman,
                x: sp.x,
                y: sp.y,
                vx: 0,
                vy: 0,
                targetX: null,
                targetY: null,
                stepFrom: null,
                stepTo: null,
                stepProgress: 0,
                movePath: [],
                facingX: bot.team === 'blue' ? 1 : -1,
                facingY: bot.team === 'blue' ? 1 : -1,
                dir: bot.team === 'blue' ? 3 : 7,
                hp: 5,
                snowballs: 5,
                reloading: false,
                reloadTimer: 0,
                koTimer: 0,
                invulnTimer: 1.5,
                throwAnimTimer: 0,
                hitAnimTimer: 0,
                throwCooldown: 0,
                walkPhase: 0,
                hits: 0,
                kos: 0,
                throws: 0,
                score: 0,
                aiThinkTimer: 0.4 + Math.random() * 0.6,
                aiGoalX: sp.x,
                aiGoalY: sp.y
            });
        };

        const fighters: Fighter[] = [
            ...rosterBlue.map((b, i) => makeFighter(b, blueSpawns[i] || blueSpawns[0])),
            ...rosterRed.map((b, i) => makeFighter(b, redSpawns[i] || redSpawns[0]))
        ];

        const machines = findMachineTiles(arena.grid);
        const machine = machines[0] || null;
        const piles: SnowPile[] = [];
        if (machines.length > 0)
        {
            const offsets = [
                [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ],
                [ 1, 1 ], [ -1, 1 ], [ 1, -1 ], [ -1, -1 ],
                [ 0, 2 ], [ 2, 0 ], [ -2, 0 ], [ 0, -2 ],
                [ 1, 2 ], [ 2, 1 ], [ -1, 2 ], [ 2, -1 ]
            ];
            for (const m of machines)
            {
                let addedForM = 0;
                for (const [ ox, oy ] of offsets)
                {
                    const px = Math.floor(m.x) + ox;
                    const py = Math.floor(m.y) + oy;
                    if (isTileWalkable(arena.grid, px, py) && !piles.some(p => Math.hypot(p.x - (px + 0.5), p.y - (py + 0.5)) < 0.8))
                    {
                        piles.push({ x: px + 0.5, y: py + 0.5, balls: 3 });
                        addedForM++;
                        if (addedForM >= (machines.length > 1 ? 1 : 2)) break;
                    }
                }
            }
        }
        else
        {
            // Spawn 3-4 authentic SnowStorm snowball piles across open tiles (Forbidden Forest, Dragon Top, etc.)
            const preferred = [
                [ 6, 5 ], [ 9, 10 ], [ 5, 10 ], [ 10, 5 ], [ 7, 7 ], [ 8, 8 ]
            ];
            for (const [ px, py ] of preferred)
            {
                if (isTileWalkable(arena.grid, px, py) && !piles.some(p => Math.hypot(p.x - (px + 0.5), p.y - (py + 0.5)) < 2.0))
                {
                    piles.push({ x: px + 0.5, y: py + 0.5, balls: 3 });
                    if (piles.length >= 4) break;
                }
            }
        }

        engineRef.current = {
            running: true,
            finished: false,
            arena,
            startCountdown: 3.0,
            lastCountdownInt: 3,
            timeLeft: MATCH_DURATION,
            fighters,
            projectiles: [],
            piles,
            particles: [],
            popups: [],
            chats: [
                {
                    id: 1,
                    fighterId: 'bot-b1',
                    name: rosterBlue[1].name,
                    figure: rosterBlue[1].figure,
                    team: 'blue',
                    text: machine
                        ? '¡Vamos Equipo Azul! ¡A la máquina de nieve!'
                        : '¡Vamos Equipo Azul! ¡A cubrirse y recoger nieve!',
                    life: 4.5
                }
            ],
            nextProjId: 1,
            nextChatId: 2,
            pileTimer: 5,
            cameraOriginX: 0,
            cameraOriginY: 0,
            scale: 1,
            mpuDrawX: 0,
            mpuDrawY: 0,
            mpuScale: 1
        };

        setShowLeaveModal(false);
        setFinishData(null);
        setRematchError(null);
        setRematchCountdown(20);
        setHud({
            timeLeft: MATCH_DURATION,
            blueScore: 0,
            redScore: 0,
            myHp: 5,
            mySnowballs: 5,
            myScore: 0,
            myReloading: false,
            myKo: false
        });
        setStage('playing');
        audioRef.current.playCountdownTick();
    }, [ rosterBlue, rosterRed ]);

    // Stage 0: Classic Habbo Matchmaking Lobby (6s countdown -> Team & Map Assignment)
    useEffect(() =>
    {
        if (stage !== 'matchmaking') return;
        if (matchmakingCountdown <= 0)
        {
            setLobbyCountdown(5);
            setStage('lobby');
            return;
        }
        const t = setTimeout(() => setMatchmakingCountdown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [ stage, matchmakingCountdown ]);

    // Stage A: Lobby countdown -> automatically launches match
    useEffect(() =>
    {
        if (stage !== 'lobby') return;
        if (lobbyCountdown <= 0)
        {
            spawnMatch(selectedArena);
            return;
        }
        const t = setTimeout(() => setLobbyCountdown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [ stage, lobbyCountdown, selectedArena, spawnMatch ]);

    const handleFinishMatch = useCallback(async (eng: NonNullable<typeof engineRef.current>) =>
    {
        if (eng.finished) return;
        eng.finished = true;
        eng.running = false;
        audioRef.current.playWhistle();

        const fightersCopy = eng.fighters.map(f => ({ ...f }));
        const blueScore = fightersCopy.filter(f => f.team === 'blue').reduce((s, f) => s + f.score, 0);
        const redScore = fightersCopy.filter(f => f.team === 'red').reduce((s, f) => s + f.score, 0);

        const me = fightersCopy.find(f => f.isHuman);
        const sortedKo = [ ...fightersCopy ].sort((a, b) => b.kos - a.kos || b.score - a.score);
        const sortedHits = [ ...fightersCopy ].sort((a, b) => b.hits - a.hits || b.score - a.score);
        const isMvpKo = !!(me && sortedKo[0]?.id === me.id && me.kos > 0);
        const isMvpHits = !!(me && sortedHits[0]?.id === me.id && me.hits > 0);

        const didWin = blueScore > redScore;
        const isDraw = blueScore === redScore;
        const isHc = GetClubMemberLevel() > 0;
        const instantScore = (me?.hits || 0) + ((me?.kos || 0) * 5);
        const instantCredits = didWin ? 5 : (isDraw ? 2 : 0);
        const instantDuckets = ((didWin ? 15 : (isDraw ? 10 : 5)) + ((isMvpKo || isMvpHits) ? 5 : 0)) * (isHc ? 2 : 1);

        setFinalFighters(fightersCopy);
        setFinalBlueScore(blueScore);
        setFinalRedScore(redScore);
        setFinishData({
            success: true,
            my_score: instantScore,
            rewards: { credits: instantCredits, duckets: instantDuckets, score: instantScore },
            unlocked_achievements: []
        });
        autoRematchFiredRef.current = false;
        setRematchError(null);
        setRematchCountdown(20);
        setStage('results');

        try
        {
            const res = await fetch('/api/games/snowstorm/finish', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mapId: eng.arena.id,
                    mapName: eng.arena.name,
                    myTeam: 'blue',
                    hits: me?.hits || 0,
                    kos: me?.kos || 0,
                    throws: me?.throws || 0,
                    blueScore,
                    redScore,
                    isMvpKo,
                    isMvpHits,
                    durationSec: Math.max(10, Math.round(MATCH_DURATION - eng.timeLeft))
                })
            });
            const data: MatchFinishResponse = await res.json();
            if (data && data.success)
            {
                setFinishData(data);
                if (Array.isArray(data.unlocked_achievements) && data.unlocked_achievements.length > 0)
                {
                    data.unlocked_achievements.forEach((ach, idx) =>
                    {
                        if (!ach?.badge) return;
                        window.setTimeout(() =>
                        {
                            window.dispatchEvent(new CustomEvent('habbten-badge-unlocked', { detail: { badgeCode: ach.badge, title: ach.title } }));
                        }, 350 + (idx * 120));
                    });
                }
            }
        }
        catch
        {
            // Keep results visible even if network fails
        }
    }, []);

    const handleRematch = useCallback(async () =>
    {
        setRematchBusy(true);
        setRematchError(null);
        try
        {
            const res = await fetch('/api/games/snowstorm/start', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if (!res.ok || !data.success)
            {
                setRematchError(data.error || 'No se pudo iniciar la revancha.');
                setRematchBusy(false);
                return;
            }
            // Rematch keeps the exact same teams and goes directly to the team/map briefing countdown
            const otherArenas = ARENAS.filter(a => a.id !== selectedArenaId);
            const randomArena = otherArenas[Math.floor(Math.random() * otherArenas.length)] || ARENAS[0];
            setSelectedArenaId(randomArena.id);
            setLobbyCountdown(5);
            setStage('lobby');
        }
        catch
        {
            setRematchError('Error de conexión con el servidor.');
        }
        finally
        {
            setRematchBusy(false);
        }
    }, [ selectedArenaId ]);

    // Stage C: Rematch 20s countdown -> automatically triggers rematch at 0
    useEffect(() =>
    {
        if (stage !== 'results') return;
        if (rematchCountdown <= 0)
        {
            if (!autoRematchFiredRef.current && !rematchBusy)
            {
                autoRematchFiredRef.current = true;
                handleRematch();
            }
            return;
        }
        const t = setTimeout(() => setRematchCountdown(c => Math.max(0, c - 1)), 1000);
        return () => clearTimeout(t);
    }, [ stage, rematchCountdown, rematchBusy, handleRematch ]);

    const handleQuickBuy10 = useCallback(async () =>
    {
        if (isHcMember || finishData?.has_unlimited) return;

        try
        {
            const res = await fetch('/api/games/snowstorm/buy-pack', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pack: 10 })
            });
            const data = await res.json();
            if (data?.has_unlimited)
            {
                setFinishData(prev => prev ? { ...prev, has_unlimited: true } : prev);
                setRematchError(null);
            }
            else if (res.ok && data?.success)
            {
                setFinishData(prev => prev ? { ...prev, games_left: data.games_left } : prev);
                setRematchError('¡Compraste +10 partidas por 5 créditos!');
            }
            else
            {
                setRematchError(data.error || 'Créditos insuficientes.');
            }
        }
        catch
        {
            setRematchError('Error de conexión.');
        }
    }, [ finishData?.has_unlimited, isHcMember ]);

    const triggerHumanReload = useCallback(() =>
    {
        const eng = engineRef.current;
        if (!eng || !eng.running) return;
        const me = eng.fighters.find(f => f.isHuman);
        if (!me || me.koTimer > 0 || me.snowballs >= 5) return;
        me.reloading = true;
        me.targetX = null;
        me.targetY = null;
        me.reloadTimer = 0.45;
    }, []);

    const handleChatSubmit = useCallback((e: FormEvent) =>
    {
        e.preventDefault();
        const eng = engineRef.current;
        const text = chatText.trim().slice(0, 64);
        if (eng && text.length > 0)
        {
            eng.chats.push({
                id: eng.nextChatId++,
                fighterId: 'human',
                name: myUsername,
                figure: myFigure,
                team: 'blue',
                text,
                life: 4.5
            });
            if (eng.chats.length > 6) eng.chats.shift();
        }
        setChatText('');
        setChatOpen(false);
    }, [ chatText, myUsername, myFigure ]);

    // =========================================================================
    // MAIN 60 FPS GAME ENGINE & ISOMETRIC RENDERER (Stage B: playing)
    // =========================================================================
    useEffect(() =>
    {
        if (stage !== 'playing') return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const throwBall = (
            eng: NonNullable<typeof engineRef.current>,
            shooter: Fighter,
            tx: number,
            ty: number,
            isLob: boolean
        ) =>
        {
            if (shooter.koTimer > 0 || shooter.snowballs <= 0 || shooter.throwCooldown > 0) return;
            const dx = tx - shooter.x;
            const dy = ty - shooter.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.25) return;

            const maxRange = isLob ? 7.8 : 6.8;
            const clampedDist = Math.min(dist, maxRange);
            const finalTx = shooter.x + (dx / dist) * clampedDist;
            const finalTy = shooter.y + (dy / dist) * clampedDist;

            shooter.snowballs -= 1;
            shooter.throws += 1;
            shooter.reloading = false;
            shooter.throwAnimTimer = 0.28;
            shooter.throwCooldown = isLob ? 0.55 : 0.34;

            // Update 8-way facing in isometric space
            const isoDx = (finalTx - shooter.x) - (finalTy - shooter.y);
            const isoDy = (finalTx - shooter.x) + (finalTy - shooter.y);
            shooter.facingX = isoDx >= 0 ? 1 : -1;
            shooter.facingY = isoDy >= 0 ? 1 : -1;
            shooter.dir = isoVecToHabboDir(isoDx, isoDy);

            const speed = isLob ? 5.6 : 11.2;
            const duration = Math.max(0.14, clampedDist / speed);

            eng.projectiles.push({
                id: eng.nextProjId++,
                ownerId: shooter.id,
                team: shooter.team,
                sx: shooter.x,
                sy: shooter.y,
                tx: finalTx,
                ty: finalTy,
                progress: 0,
                duration,
                isLob,
                arcHeight: isLob ? 68 : 16
            });

            if (shooter.isHuman) audioRef.current.playThrow(isLob);
        };

        const spawnSplash = (eng: NonNullable<typeof engineRef.current>, gx: number, gy: number, count: number, color = '#ffffff') =>
        {
            for (let i = 0; i < count; i++)
            {
                const ang = Math.random() * Math.PI * 2;
                const spd = 1.2 + Math.random() * 2.6;
                eng.particles.push({
                    x: gx,
                    y: gy,
                    z: 10 + Math.random() * 8,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd,
                    vz: 24 + Math.random() * 44,
                    life: 0.45 + Math.random() * 0.3,
                    maxLife: 0.75,
                    size: 2.5 + Math.random() * 3,
                    color
                });
            }
        };

        const isoToScreen = (gx: number, gy: number, eng: NonNullable<typeof engineRef.current>) =>
        {
            const mpu = eng.arena.mpu;
            if (mpu)
            {
                const sx = eng.mpuDrawX + (mpu.originX + (gx - gy) * (mpu.tileW / 2)) * eng.mpuScale;
                const sy = eng.mpuDrawY + (mpu.originY + (gx + gy) * (mpu.tileH / 2)) * eng.mpuScale;
                return { sx, sy };
            }
            const sx = eng.cameraOriginX + (gx - gy) * (TILE_W / 2) * eng.scale;
            const sy = eng.cameraOriginY + (gx + gy) * (TILE_H / 2) * eng.scale;
            return { sx, sy };
        };

        const screenToIso = (sx: number, sy: number, eng: NonNullable<typeof engineRef.current>) =>
        {
            const mpu = eng.arena.mpu;
            if (mpu)
            {
                const imgX = (sx - eng.mpuDrawX) / eng.mpuScale;
                const imgY = (sy - eng.mpuDrawY) / eng.mpuScale;
                const rx = (imgX - mpu.originX) / (mpu.tileW / 2);
                const ry = (imgY - mpu.originY) / (mpu.tileH / 2);
                return { gx: (rx + ry) / 2, gy: (ry - rx) / 2 };
            }
            const rx = (sx - eng.cameraOriginX) / ((TILE_W / 2) * eng.scale);
            const ry = (sy - eng.cameraOriginY) / ((TILE_H / 2) * eng.scale);
            const gx = (rx + ry) / 2;
            const gy = (ry - rx) / 2;
            return { gx, gy };
        };

        const handlePointerDown = (e: MouseEvent) =>
        {
            if (showLeaveModal) return;
            const eng = engineRef.current;
            if (!eng || !eng.running || eng.startCountdown > 0) return;
            const me = eng.fighters.find(f => f.isHuman);
            if (!me || me.koTimer > 0) return;

            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            const { gx, gy } = screenToIso(mx, my, eng);

            const isRightClick = e.button === 2;
            const isLob = isRightClick || e.ctrlKey || e.metaKey;
            const isForceThrow = e.shiftKey || isLob;

            // Check if clicked directly on an enemy fighter
            let clickedEnemy: Fighter | null = null;
            let bestDist = 42 * eng.scale;
            for (const f of eng.fighters)
            {
                if (f.team === me.team || f.koTimer > 0) continue;
                const pos = isoToScreen(f.x, f.y, eng);
                const d = Math.hypot(mx - pos.sx, my - (pos.sy - 20 * eng.scale));
                if (d < bestDist)
                {
                    bestDist = d;
                    clickedEnemy = f;
                }
            }

            if (clickedEnemy)
            {
                // Slight predictive lead on moving targets
                throwBall(eng, me, clickedEnemy.x + clickedEnemy.vx * 0.14, clickedEnemy.y + clickedEnemy.vy * 0.14, isLob);
                return;
            }

            if (isForceThrow)
            {
                throwBall(eng, me, gx, gy, isLob);
                return;
            }

            // Otherwise walk strictly tile-by-tile to clicked tile (or beside a clicked Snowball Machine)
            const tileX = Math.floor(gx);
            const tileY = Math.floor(gy);
            const gridH = eng.arena.grid.length;
            const gridW = eng.arena.grid[0]?.length || GRID_SIZE;
            if (tileX >= 0 && tileX < gridW && tileY >= 0 && tileY < gridH)
            {
                let destination = { x: tileX + 0.5, y: tileY + 0.5 };
                const canWalkToTile = (x: number, y: number) => isTileWalkable(eng.arena.grid, x, y);
                if (!canWalkToTile(destination.x, destination.y))
                {
                    const isHiResGrid = !!(eng.arena.mpu && eng.arena.mpu.tileW >= 90);
                    const clickReach = isHiResGrid ? 2.5 : 1.25;
                    const refillReach = isHiResGrid ? 2.95 : 1.75;
                    const clickedMachine = findMachineTiles(eng.arena.grid).find(
                        m => Math.hypot(m.x - destination.x, m.y - destination.y) <= clickReach
                    );
                    if (!clickedMachine) return;

                    let bestSpot: { x: number; y: number } | null = null;
                    let bestDist = Infinity;
                    const mx = Math.floor(clickedMachine.x);
                    const my = Math.floor(clickedMachine.y);
                    for (let oy = -3; oy <= 3; oy++)
                    {
                        for (let ox = -3; ox <= 3; ox++)
                        {
                            const cx = mx + ox + 0.5;
                            const cy = my + oy + 0.5;
                            if (!canWalkToTile(cx, cy)) continue;
                            if (Math.hypot(cx - clickedMachine.x, cy - clickedMachine.y) > refillReach) continue;
                            const d = Math.hypot(cx - me.x, cy - me.y);
                            if (d < bestDist)
                            {
                                bestDist = d;
                                bestSpot = { x: cx, y: cy };
                            }
                        }
                    }
                    if (!bestSpot) return;
                    destination = bestSpot;
                }

                // Always plan from the tile the avatar is currently finishing (NEVER reverse mid-tile!)
                const planFrom = me.stepTo
                    ? { x: me.stepTo.x, y: me.stepTo.y }
                    : { x: Math.floor(me.x) + 0.5, y: Math.floor(me.y) + 0.5 };

                me.reloading = false;
                if (Math.floor(planFrom.x) === Math.floor(destination.x) && Math.floor(planFrom.y) === Math.floor(destination.y))
                {
                    me.movePath = [];
                    me.targetX = destination.x;
                    me.targetY = destination.y;
                    return;
                }

                const path = findGridPath(planFrom, destination, canWalkToTile, gridW, gridH);
                if (!path.length) return;

                me.movePath = path;
                me.targetX = destination.x;
                me.targetY = destination.y;
            }
        };

        const handleContextMenu = (e: MouseEvent) => e.preventDefault();

        const handleKeyDown = (e: KeyboardEvent) =>
        {
            if (document.activeElement === chatInputRef.current)
            {
                if (e.key === 'Escape') setChatOpen(false);
                return;
            }
            if (e.key === 'Enter')
            {
                e.preventDefault();
                setChatOpen(true);
                setTimeout(() => chatInputRef.current?.focus(), 20);
                return;
            }
            if (e.key === 'Escape')
            {
                setShowLeaveModal(prev => !prev);
                return;
            }
            if (e.code === 'Space')
            {
                e.preventDefault();
                triggerHumanReload();
                return;
            }
            keysRef.current.add(e.key.toLowerCase());
        };

        const handleKeyUp = (e: KeyboardEvent) =>
        {
            keysRef.current.delete(e.key.toLowerCase());
        };

        canvas.addEventListener('mousedown', handlePointerDown);
        canvas.addEventListener('contextmenu', handleContextMenu);
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        let rafId = 0;
        let lastTime = performance.now();
        let hudSyncAcc = 0;

        const beginTileStep = (f: Fighter, nextTile: { x: number; y: number }, grid: TileType[][]): boolean =>
        {
            const fromIx = Math.floor(f.x);
            const fromIy = Math.floor(f.y);
            const toIx = Math.floor(nextTile.x);
            const toIy = Math.floor(nextTile.y);

            const gridH = grid.length;
            const gridW = grid[0]?.length || GRID_SIZE;
            if (!canStepBetweenTiles(fromIx, fromIy, toIx, toIy, (x, y) => isTileWalkable(grid, x, y), gridW, gridH))
            {
                return false;
            }

            const stepDx = toIx - fromIx;
            const stepDy = toIy - fromIy;
            f.stepFrom = { x: fromIx + 0.5, y: fromIy + 0.5 };
            f.stepTo = { x: toIx + 0.5, y: toIy + 0.5 };
            f.stepProgress = 0;
            f.x = f.stepFrom.x;
            f.y = f.stepFrom.y;

            const isoDx = stepDx - stepDy;
            const isoDy = stepDx + stepDy;
            f.facingX = isoDx >= 0 ? 1 : -1;
            f.facingY = isoDy >= 0 ? 1 : -1;
            f.dir = gridStepToHabboDir(stepDx, stepDy, f.dir);
            return true;
        };

        const advanceFighterTileStep = (
            f: Fighter,
            dt: number,
            speed: number,
            grid: TileType[][],
            nextDirectionalStep?: { x: number; y: number } | null
        ) =>
        {
            let remainingDt = dt;
            let guard = 0;

            while (remainingDt > 0.0001 && guard++ < 4)
            {
                // If idle at tile center, start next tile step from movePath or live directional input
                if (!f.stepTo || !f.stepFrom)
                {
                    if (nextDirectionalStep)
                    {
                        const candidate = getTileStepTarget(f.x, f.y, nextDirectionalStep.x, nextDirectionalStep.y);
                        if (beginTileStep(f, candidate, grid))
                        {
                            f.targetX = candidate.x;
                            f.targetY = candidate.y;
                        }
                        else
                        {
                            // Face blocked direction cleanly without moving off tile center
                            const stepDx = Math.sign(nextDirectionalStep.x);
                            const stepDy = Math.sign(nextDirectionalStep.y);
                            f.dir = gridStepToHabboDir(stepDx, stepDy, f.dir);
                            f.vx = 0;
                            f.vy = 0;
                            break;
                        }
                    }
                    else if (f.movePath.length > 0)
                    {
                        const nextTile = f.movePath.shift()!;
                        if (!beginTileStep(f, nextTile, grid))
                        {
                            f.movePath = [];
                            f.targetX = null;
                            f.targetY = null;
                            f.vx = 0;
                            f.vy = 0;
                            break;
                        }
                    }
                    else
                    {
                        f.targetX = null;
                        f.targetY = null;
                        f.vx = 0;
                        f.vy = 0;
                        break;
                    }
                }

                if (!f.stepTo || !f.stepFrom) break;

                const segDx = f.stepTo.x - f.stepFrom.x;
                const segDy = f.stepTo.y - f.stepFrom.y;
                const segLen = Math.hypot(segDx, segDy);
                if (segLen < 0.001)
                {
                    f.x = f.stepTo.x;
                    f.y = f.stepTo.y;
                    f.stepFrom = null;
                    f.stepTo = null;
                    f.stepProgress = 0;
                    continue;
                }

                const timeNeeded = ((1 - f.stepProgress) * segLen) / speed;
                const usedDt = Math.min(remainingDt, timeNeeded);
                f.stepProgress += (speed * usedDt) / segLen;
                f.walkPhase += usedDt * 6.5;

                const invLen = 1 / segLen;
                f.vx = segDx * invLen * speed;
                f.vy = segDy * invLen * speed;

                // Keep facing locked strictly to this tile step's integer direction (never spins mid-tile!)
                f.dir = gridStepToHabboDir(segDx, segDy, f.dir);

                if (f.stepProgress >= 0.9999)
                {
                    f.x = f.stepTo.x;
                    f.y = f.stepTo.y;
                    f.stepFrom = null;
                    f.stepTo = null;
                    f.stepProgress = 0;
                    remainingDt -= usedDt;
                    if (!nextDirectionalStep && f.movePath.length === 0)
                    {
                        f.targetX = null;
                        f.targetY = null;
                        f.vx = 0;
                        f.vy = 0;
                        break;
                    }
                }
                else
                {
                    f.x = f.stepFrom.x + segDx * f.stepProgress;
                    f.y = f.stepFrom.y + segDy * f.stepProgress;
                    remainingDt = 0;
                }
            }
        };

        const update = (dt: number) =>
        {
            const eng = engineRef.current;
            if (!eng || !eng.running) return;

            // 3-second isometric golden countdown before battle begins
            if (eng.startCountdown > 0)
            {
                eng.startCountdown = Math.max(0, eng.startCountdown - dt);
                const curInt = Math.ceil(eng.startCountdown);
                if (curInt > 0 && curInt < eng.lastCountdownInt)
                {
                    eng.lastCountdownInt = curInt;
                    audioRef.current.playCountdownTick();
                }
                else if (eng.startCountdown <= 0 && eng.lastCountdownInt > 0)
                {
                    eng.lastCountdownInt = 0;
                    audioRef.current.playWhistle();
                }
                // Still decay intro chat bubbles during countdown
                for (let i = eng.chats.length - 1; i >= 0; i--)
                {
                    eng.chats[i].life -= dt;
                    if (eng.chats[i].life <= 0) eng.chats.splice(i, 1);
                }
                return;
            }

            eng.timeLeft = Math.max(0, eng.timeLeft - dt);
            if (eng.timeLeft <= 0)
            {
                handleFinishMatch(eng);
                return;
            }

            const grid = eng.arena.grid;
            const machines = findMachineTiles(grid);
            const machine = machines[0] || null;

            // Spawn snow piles around Snowball Machine(s) (or across open snow tiles on machine-less arenas)
            eng.pileTimer -= dt;
            if (eng.pileTimer <= 0)
            {
                if (machines.length > 0 && eng.piles.length < Math.max(4, machines.length * 2))
                {
                    eng.pileTimer = 5.5;
                    const pickMachine = machines[Math.floor(Math.random() * machines.length)];
                    const candidates = [
                        [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ],
                        [ 1, 1 ], [ -1, -1 ], [ 1, -1 ], [ -1, 1 ],
                        [ 0, 2 ], [ 2, 0 ], [ -2, 0 ], [ 0, -2 ],
                        [ 1, 2 ], [ 2, 1 ], [ -1, 2 ], [ 2, -1 ]
                    ];
                    for (const [ ox, oy ] of candidates)
                    {
                        const px = Math.floor(pickMachine.x) + ox + 0.5;
                        const py = Math.floor(pickMachine.y) + oy + 0.5;
                        if (isTileWalkable(grid, px, py) && !eng.piles.some(p => Math.hypot(p.x - px, p.y - py) < 0.6))
                        {
                            eng.piles.push({ x: px, y: py, balls: 3 });
                            break;
                        }
                    }
                }
                else if (!machine && eng.piles.length < 4)
                {
                    eng.pileTimer = 7.5;
                    const gh = grid.length;
                    const gw = grid[0]?.length || GRID_SIZE;
                    for (let attempt = 0; attempt < 24; attempt++)
                    {
                        const rx = 2 + Math.floor(Math.random() * Math.max(1, gw - 4)) + 0.5;
                        const ry = 2 + Math.floor(Math.random() * Math.max(1, gh - 4)) + 0.5;
                        if (isTileWalkable(grid, rx, ry) && !eng.piles.some(p => Math.hypot(p.x - rx, p.y - ry) < 2.2))
                        {
                            eng.piles.push({ x: rx, y: ry, balls: 3 });
                            break;
                        }
                    }
                }
                else
                {
                    eng.pileTimer = 4.0;
                }
            }

            // Update fighters
            for (const f of eng.fighters)
            {
                if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
                if (f.throwAnimTimer > 0) f.throwAnimTimer = Math.max(0, f.throwAnimTimer - dt);
                if (f.hitAnimTimer > 0) f.hitAnimTimer = Math.max(0, f.hitAnimTimer - dt);
                if (f.throwCooldown > 0) f.throwCooldown = Math.max(0, f.throwCooldown - dt);

                if (f.koTimer > 0)
                {
                    f.koTimer = Math.max(0, f.koTimer - dt);
                    f.vx = 0;
                    f.vy = 0;
                    f.stepFrom = null;
                    f.stepTo = null;
                    f.stepProgress = 0;
                    f.movePath = [];
                    if (f.koTimer === 0)
                    {
                        f.hp = 5;
                        f.snowballs = 5;
                        f.invulnTimer = 2.0;
                        f.reloading = false;
                        const safe = findSafeSpawn(grid, f.team);
                        f.x = safe.x;
                        f.y = safe.y;
                    }
                    continue;
                }

                // Instant refill when stepping onto snow pile or next to Snowball Machine
                if (f.snowballs < 5)
                {
                    const pileIdx = eng.piles.findIndex(p => Math.hypot(p.x - f.x, p.y - f.y) < 0.72);
                    if (pileIdx >= 0)
                    {
                        const pile = eng.piles[pileIdx];
                        const take = Math.min(5 - f.snowballs, pile.balls);
                        f.snowballs += take;
                        pile.balls -= take;
                        f.reloading = false;
                        if (pile.balls <= 0) eng.piles.splice(pileIdx, 1);
                        if (f.isHuman) audioRef.current.playReload();
                        eng.popups.push({ x: f.x, y: f.y, text: `❄ +${ take } Bolas`, color: '#1b82c9', life: 1.0, maxLife: 1.0 });
                    }
                    else if (machines.some(m => Math.hypot(m.x - f.x, m.y - f.y) <= (eng.arena.mpu && eng.arena.mpu.tileW >= 90 ? 2.95 : 1.75)))
                    {
                        const added = 5 - f.snowballs;
                        f.snowballs = 5;
                        f.reloading = false;
                        if (f.isHuman) audioRef.current.playReload();
                        eng.popups.push({ x: f.x, y: f.y, text: `❄ +${ added } Bolas`, color: '#1b82c9', life: 1.0, maxLife: 1.0 });
                    }
                }

                // Crouch reload
                if (f.reloading)
                {
                    f.vx = 0;
                    f.vy = 0;
                    f.reloadTimer -= dt;
                    if (f.reloadTimer <= 0)
                    {
                        f.snowballs = Math.min(5, f.snowballs + 1);
                        if (f.isHuman) audioRef.current.playReload();
                        if (f.snowballs >= 5) f.reloading = false;
                        else f.reloadTimer = 0.52;
                    }
                    continue;
                }

                if (f.isHuman)
                {
                    // WASD / Arrow keys follow orthogonal Habbo isometric tile axes (identical to Battle Ball),
                    // with two-key combos or Q/E/Z/C for corner-to-corner diagonals
                    let keyboardDx = 0;
                    let keyboardDy = 0;
                    const keys = keysRef.current;
                    if (keys.has('w') || keys.has('arrowup')) keyboardDy -= 1;
                    if (keys.has('s') || keys.has('arrowdown')) keyboardDy += 1;
                    if (keys.has('a') || keys.has('arrowleft')) keyboardDx -= 1;
                    if (keys.has('d') || keys.has('arrowright')) keyboardDx += 1;
                    if (keyboardDx === 0 && keyboardDy === 0)
                    {
                        if (keys.has('q')) { keyboardDx = -1; keyboardDy = -1; }
                        else if (keys.has('e')) { keyboardDx = 1; keyboardDy = -1; }
                        else if (keys.has('z')) { keyboardDx = -1; keyboardDy = 1; }
                        else if (keys.has('c')) { keyboardDx = 1; keyboardDy = 1; }
                    }

                    const direction = getGridStepFromKeyboardVector(keyboardDx, keyboardDy)
                        || getGridStepFromScreenVector(joyVecRef.current.x, joyVecRef.current.y);

                    if (direction)
                    {
                        f.movePath = [];
                        f.reloading = false;
                    }

                    advanceFighterTileStep(f, dt, 3.6, grid, direction);
                }
                else
                {
                    // Smart, lively Bot AI using the EXACT SAME tile-by-tile A* movement engine!
                    f.aiThinkTimer -= dt;
                    const enemies = eng.fighters.filter(o => o.team !== f.team && o.koTimer <= 0);
                    let nearestEnemy: Fighter | null = null;
                    let nearestDist = 999;
                    for (const e of enemies)
                    {
                        const d = Math.hypot(e.x - f.x, e.y - f.y);
                        if (d < nearestDist) { nearestDist = d; nearestEnemy = e; }
                    }

                    if (f.snowballs <= 0 && !f.stepTo)
                    {
                        f.reloading = true;
                        f.movePath = [];
                        f.reloadTimer = 0.6;
                        continue;
                    }

                    if (f.aiThinkTimer <= 0 || (!f.stepTo && f.movePath.length === 0))
                    {
                        f.aiThinkTimer = 1.0 + Math.random() * 1.1;
                        if (Math.random() < 0.035 && eng.chats.length < 4)
                        {
                            const allowedLines = machine
                                ? BOT_CHAT_LINES
                                : BOT_CHAT_LINES.filter(l => !l.toLowerCase().includes('máquina'));
                            eng.chats.push({
                                id: eng.nextChatId++,
                                fighterId: f.id,
                                name: f.name,
                                figure: f.figure,
                                team: f.team,
                                text: allowedLines[Math.floor(Math.random() * allowedLines.length)],
                                life: 3.4
                            });
                        }

                        const planFrom = f.stepTo
                            ? { x: f.stepTo.x, y: f.stepTo.y }
                            : { x: Math.floor(f.x) + 0.5, y: Math.floor(f.y) + 0.5 };

                        let goalTile: { x: number; y: number } | null = null;
                        const gh = grid.length;
                        const gw = grid[0]?.length || GRID_SIZE;
                        if (f.snowballs <= 1 && eng.piles.length > 0)
                        {
                            goalTile = { x: Math.floor(eng.piles[0].x) + 0.5, y: Math.floor(eng.piles[0].y) + 0.5 };
                        }
                        else if (nearestEnemy)
                        {
                            for (let tries = 0; tries < 8; tries++)
                            {
                                const ang = Math.atan2(f.y - nearestEnemy.y, f.x - nearestEnemy.x) + (Math.random() - 0.5) * 1.5;
                                const desiredR = 3.5 + Math.random() * 2.2;
                                const tx = Math.max(1, Math.min(gw - 2, Math.floor(nearestEnemy.x + Math.cos(ang) * desiredR)));
                                const ty = Math.max(1, Math.min(gh - 2, Math.floor(nearestEnemy.y + Math.sin(ang) * desiredR)));
                                if (isTileWalkable(grid, tx, ty))
                                {
                                    goalTile = { x: tx + 0.5, y: ty + 0.5 };
                                    break;
                                }
                            }
                        }
                        if (!goalTile)
                        {
                            for (let tries = 0; tries < 10; tries++)
                            {
                                const tx = 2 + Math.floor(Math.random() * Math.max(1, gw - 4));
                                const ty = 2 + Math.floor(Math.random() * Math.max(1, gh - 4));
                                if (isTileWalkable(grid, tx, ty))
                                {
                                    goalTile = { x: tx + 0.5, y: ty + 0.5 };
                                    break;
                                }
                            }
                        }

                        if (goalTile)
                        {
                            const botPath = findGridPath(planFrom, goalTile, (x, y) => isTileWalkable(grid, x, y), gw, gh);
                            if (botPath.length > 0)
                            {
                                f.movePath = botPath;
                                f.aiGoalX = goalTile.x;
                                f.aiGoalY = goalTile.y;
                            }
                        }
                    }

                    advanceFighterTileStep(f, dt, 2.75, grid);

                    if (nearestEnemy && nearestDist < 6.4 && f.throwCooldown <= 0 && Math.random() < dt * 2.1)
                    {
                        const useLob = nearestDist > 4.2 && Math.random() < 0.35;
                        const aimJitter = (Math.random() - 0.5) * 0.65;
                        throwBall(eng, f, nearestEnemy.x + aimJitter, nearestEnemy.y + aimJitter, useLob);
                    }
                }
            }

            // Update projectiles & collisions
            for (let i = eng.projectiles.length - 1; i >= 0; i--)
            {
                const p = eng.projectiles[i];
                p.progress += dt / p.duration;
                const t = Math.min(1, p.progress);
                const cx = p.sx + (p.tx - p.sx) * t;
                const cy = p.sy + (p.ty - p.sy) * t;

                let remove = false;

                // 1. Check fighter hit FIRST (so enemies peeking beside trees/bunkers take hits fairly!)
                if (!p.isLob || t >= 0.85)
                {
                    const hitRadius = p.isLob ? 0.90 : 0.68;
                    for (const target of eng.fighters)
                    {
                        if (target.team === p.team || target.koTimer > 0 || target.invulnTimer > 0) continue;
                        if (Math.hypot(target.x - cx, target.y - cy) < hitRadius)
                        {
                            target.hp = Math.max(0, target.hp - 1);
                            target.hitAnimTimer = 0.25;
                            target.reloading = false;
                            spawnSplash(eng, target.x, target.y, 14, '#ffffff');

                            const shooter = eng.fighters.find(f => f.id === p.ownerId);
                            if (shooter)
                            {
                                shooter.hits += 1;
                                shooter.score = shooter.hits + shooter.kos * 5;
                            }

                            if (target.hp <= 0)
                            {
                                target.koTimer = 3.5;
                                if (shooter)
                                {
                                    shooter.kos += 1;
                                    shooter.score = shooter.hits + shooter.kos * 5;
                                }
                                spawnSplash(eng, target.x, target.y, 24, '#e6f8ff');
                                eng.popups.push({
                                    x: target.x,
                                    y: target.y,
                                    text: '¡K.O.! +5',
                                    color: p.team === 'blue' ? '#1277d6' : '#d62824',
                                    life: 1.35,
                                    maxLife: 1.35
                                });
                                if (shooter?.isHuman || target.isHuman) audioRef.current.playKo();
                            }
                            else
                            {
                                eng.popups.push({
                                    x: target.x,
                                    y: target.y,
                                    text: '+1',
                                    color: p.team === 'blue' ? '#1277d6' : '#d62824',
                                    life: 0.9,
                                    maxLife: 0.9
                                });
                                if (shooter?.isHuman || target.isHuman) audioRef.current.playHit();
                            }

                            remove = true;
                            break;
                        }
                    }
                }

                // 2. Direct shots stop on solid obstacle cores (high-arc lobs fly right over!)
                if (!remove && !p.isLob && t > 0.08 && t < 0.96 && blocksDirectShot(grid, cx, cy))
                {
                    spawnSplash(eng, cx, cy, 8, '#dff5ff');
                    remove = true;
                }

                if (p.progress >= 1 && !remove)
                {
                    spawnSplash(eng, p.tx, p.ty, p.isLob ? 14 : 7, '#e8f8ff');
                    remove = true;
                }

                if (remove) eng.projectiles.splice(i, 1);
            }

            // Particles
            for (let i = eng.particles.length - 1; i >= 0; i--)
            {
                const pt = eng.particles[i];
                pt.life -= dt;
                if (pt.life <= 0) { eng.particles.splice(i, 1); continue; }
                pt.x += pt.vx * dt;
                pt.y += pt.vy * dt;
                pt.z = Math.max(0, pt.z + pt.vz * dt);
                pt.vz -= 160 * dt;
            }

            // Floating popups
            for (let i = eng.popups.length - 1; i >= 0; i--)
            {
                eng.popups[i].life -= dt;
                if (eng.popups[i].life <= 0) eng.popups.splice(i, 1);
            }

            // Chat bubbles
            for (let i = eng.chats.length - 1; i >= 0; i--)
            {
                eng.chats[i].life -= dt;
                if (eng.chats[i].life <= 0) eng.chats.splice(i, 1);
            }

            // Throttled React HUD sync (~8 Hz)
            hudSyncAcc += dt;
            if (hudSyncAcc >= 0.12)
            {
                hudSyncAcc = 0;
                const me = eng.fighters.find(f => f.isHuman);
                const blueScore = eng.fighters.filter(f => f.team === 'blue').reduce((s, f) => s + f.score, 0);
                const redScore = eng.fighters.filter(f => f.team === 'red').reduce((s, f) => s + f.score, 0);
                setHud({
                    timeLeft: Math.ceil(eng.timeLeft),
                    blueScore,
                    redScore,
                    myHp: me?.hp ?? 0,
                    mySnowballs: me?.snowballs ?? 0,
                    myScore: me?.score ?? 0,
                    myReloading: !!me?.reloading,
                    myKo: (me?.koTimer ?? 0) > 0
                });
            }
        };

        const drawPineTree = (sx: number, sy: number, sc: number, useBerry = false) =>
        {
            const sprite = useBerry
                ? (spritesRef.current.berryTree || spritesRef.current.snstTree1)
                : (spritesRef.current.snstTree1 || spritesRef.current.pineTree);
            if (sprite && sprite.complete && sprite.naturalWidth > 0)
            {
                const targetH = (useBerry ? 88 : 90) * sc;
                const targetW = (sprite.naturalWidth / sprite.naturalHeight) * targetH;
                ctx.drawImage(sprite, sx - targetW / 2, sy - targetH + 10 * sc, targetW, targetH);
            }
        };

        const drawFence = (sx: number, sy: number, sc: number, flipX = false) =>
        {
            const sprite = spritesRef.current.snstFence || spritesRef.current.fence;
            if (sprite && sprite.complete && sprite.naturalWidth > 0)
            {
                const targetW = 42 * sc;
                const targetH = (sprite.naturalHeight / sprite.naturalWidth) * targetW;
                ctx.save();
                ctx.translate(sx, sy + 10 * sc);
                if (flipX) ctx.scale(-1, 1);
                ctx.drawImage(sprite, -targetW / 2, -targetH, targetW, targetH);
                ctx.restore();
            }
        };

        const render = () =>
        {
            const eng = engineRef.current;
            if (!eng) return;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const cssW = canvas.clientWidth || window.innerWidth;
            const cssH = canvas.clientHeight || window.innerHeight;
            if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr))
            {
                canvas.width = Math.round(cssW * dpr);
                canvas.height = Math.round(cssH * dpr);
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.imageSmoothingEnabled = false;

            const grid = eng.arena.grid;
            const gridH = grid.length;
            const gridW = grid[0]?.length || GRID_SIZE;
            const mpu = eng.arena.mpu;

            let sc = 1;
            if (mpu)
            {
                // Unified camera distance across ALL maps: target ~48px isometric tile width on desktop
                const maxTileW = 48;
                const baseScale = Math.min(cssW / mpu.viewW, cssH / mpu.viewH, maxTileW / mpu.tileW);
                const coverScale = mpu.coverScreen ? Math.max(cssW / mpu.imgW, cssH / mpu.imgH) : 0;
                const mpuScale = Math.max(baseScale, coverScale);
                eng.mpuScale = mpuScale;
                let drawX = Math.round((cssW - mpu.viewW * mpuScale) / 2 - mpu.viewX * mpuScale);
                let drawY = Math.round((cssH - mpu.viewH * mpuScale) / 2 - mpu.viewY * mpuScale);
                if (mpu.coverScreen)
                {
                    drawX = Math.min(0, Math.max(Math.round(cssW - mpu.imgW * mpuScale), drawX));
                    drawY = mpu.anchorTop ? 0 : Math.min(0, Math.max(Math.round(cssH - mpu.imgH * mpuScale), drawY));
                }
                eng.mpuDrawX = drawX;
                eng.mpuDrawY = drawY;
                sc = mpuScale * (mpu.tileW / TILE_W);
                eng.scale = sc;

                // Clean matching sky/snow backdrop behind MPU
                const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
                bgGrad.addColorStop(0, mpu.bgTop);
                bgGrad.addColorStop(1, mpu.bgBottom);
                ctx.fillStyle = bgGrad;
                ctx.fillRect(0, 0, cssW, cssH);

                const mpuImg = spritesRef.current[mpu.imageKey];
                if (mpuImg && mpuImg.complete && mpuImg.naturalWidth > 0)
                {
                    ctx.save();
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(mpuImg, eng.mpuDrawX, eng.mpuDrawY, mpu.imgW * mpuScale, mpu.imgH * mpuScale);
                    ctx.restore();
                }
            }
            else
            {
                // Classic tile-based arenas: exact same ~48px target tile width as MPU arenas
                const mapPixelW = gridW * TILE_W;
                const mapPixelH = gridH * TILE_H;
                const scale = Math.min((cssW - 180) / mapPixelW, (cssH - 160) / mapPixelH, 48 / TILE_W);
                eng.scale = Math.max(0.62, scale);
                eng.cameraOriginX = cssW / 2;
                eng.cameraOriginY = (cssH - mapPixelH * eng.scale) / 2 + 24 * eng.scale;
                sc = eng.scale;

                // Bright snowy hills backdrop
                const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
                bgGrad.addColorStop(0, '#dff3fe');
                bgGrad.addColorStop(0.14, '#f3fbff');
                bgGrad.addColorStop(0.32, '#fbfdff');
                bgGrad.addColorStop(1, '#ffffff');
                ctx.fillStyle = bgGrad;
                ctx.fillRect(0, 0, cssW, cssH);

                ctx.strokeStyle = '#d3eaf7';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(0, cssH * 0.13);
                ctx.quadraticCurveTo(cssW * 0.24, cssH * 0.05, cssW * 0.52, cssH * 0.12);
                ctx.quadraticCurveTo(cssW * 0.78, cssH * 0.17, cssW, cssH * 0.08);
                ctx.stroke();

                const pineSpr = spritesRef.current.snstTree1 || spritesRef.current.pineTree;
                if (pineSpr && pineSpr.complete && pineSpr.naturalWidth > 0)
                {
                    const bgTrees = [
                        { rx: 0.12, ry: 0.11, s: 0.52 },
                        { rx: 0.20, ry: 0.16, s: 0.62 },
                        { rx: 0.27, ry: 0.12, s: 0.50 },
                        { rx: 0.39, ry: 0.18, s: 0.55 },
                        { rx: 0.44, ry: 0.15, s: 0.58 },
                        { rx: 0.58, ry: 0.11, s: 0.54 },
                        { rx: 0.72, ry: 0.14, s: 0.60 },
                        { rx: 0.79, ry: 0.16, s: 0.52 },
                        { rx: 0.87, ry: 0.12, s: 0.48 }
                    ];
                    ctx.save();
                    ctx.globalAlpha = 0.72;
                    for (const bt of bgTrees)
                    {
                        const th = 72 * bt.s * sc;
                        const tw = (pineSpr.naturalWidth / pineSpr.naturalHeight) * th;
                        ctx.drawImage(pineSpr, cssW * bt.rx - tw / 2, cssH * bt.ry - th / 2, tw, th);
                    }
                    ctx.restore();
                }

                ctx.fillStyle = '#f2f9fd';
                ctx.beginPath();
                ctx.moveTo(0, cssH * 0.84);
                ctx.quadraticCurveTo(cssW * 0.22, cssH * 0.88, cssW * 0.46, cssH);
                ctx.lineTo(0, cssH);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#c8e3f2';
                ctx.lineWidth = 1.5;
                ctx.stroke();

                ctx.fillStyle = '#f2f9fd';
                ctx.beginPath();
                ctx.moveTo(cssW, cssH * 0.78);
                ctx.quadraticCurveTo(cssW * 0.84, cssH * 0.86, cssW * 0.68, cssH);
                ctx.lineTo(cssW, cssH);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // 2. Floor tiles (only on non-MPU arenas; MPU arenas already have the official pixel-art floor)
                for (let y = 0; y < gridH; y++)
                {
                    for (let x = 0; x < gridW; x++)
                    {
                        const t = grid[y][x];
                        const p = isoToScreen(x, y, eng);
                        const hw = (TILE_W / 2) * sc;
                        const hh = (TILE_H / 2) * sc;

                        if (t === 1 || t === 14)
                        {
                            const drop = 4 * sc;
                            const iceSpr = ((x * 7 + y * 3) % 5 === 0 && spritesRef.current.icerugSnow)
                                ? spritesRef.current.icerugSnow
                                : spritesRef.current.icerugPure;
                            if (iceSpr && iceSpr.complete && iceSpr.naturalWidth > 0)
                            {
                                const dw = TILE_W * sc;
                                const dh = (iceSpr.naturalHeight / iceSpr.naturalWidth) * dw;
                                ctx.drawImage(iceSpr, p.sx - dw / 2, p.sy + drop, dw, dh);
                            }
                        }
                        else if (t === 2)
                        {
                            const waterLeftRight = (x > 0 && (grid[y][x - 1] === 1 || grid[y][x - 1] === 14))
                                || (x < gridW - 1 && (grid[y][x + 1] === 1 || grid[y][x + 1] === 14));
                            const bridgeSpr = waterLeftRight
                                ? (spritesRef.current.bridge2 || spritesRef.current.bridge0)
                                : (spritesRef.current.bridge0 || spritesRef.current.bridge2);
                            if (bridgeSpr && bridgeSpr.complete && bridgeSpr.naturalWidth > 0)
                            {
                                const dw = TILE_W * 1.06 * sc;
                                const dh = (bridgeSpr.naturalHeight / bridgeSpr.naturalWidth) * dw;
                                ctx.drawImage(bridgeSpr, p.sx - dw / 2, p.sy + hh - dh / 2 - 1 * sc, dw, dh);
                            }
                        }
                        else if (t === 10)
                        {
                            const iceSpr = spritesRef.current.icerugPure;
                            if (iceSpr && iceSpr.complete && iceSpr.naturalWidth > 0)
                            {
                                const dw = TILE_W * sc;
                                const dh = (iceSpr.naturalHeight / iceSpr.naturalWidth) * dw;
                                ctx.drawImage(iceSpr, p.sx - dw / 2, p.sy, dw, dh);
                            }
                        }
                        else
                        {
                            ctx.beginPath();
                            ctx.moveTo(p.sx, p.sy);
                            ctx.lineTo(p.sx + hw, p.sy + hh);
                            ctx.lineTo(p.sx, p.sy + hh * 2);
                            ctx.lineTo(p.sx - hw, p.sy + hh);
                            ctx.closePath();
                            ctx.fillStyle = (x + y) % 2 === 0 ? 'rgba(246, 252, 255, 0.55)' : 'rgba(235, 247, 254, 0.45)';
                            ctx.fill();
                            ctx.strokeStyle = 'rgba(182, 218, 238, 0.18)';
                            ctx.lineWidth = 0.6;
                            ctx.stroke();
                        }
                    }
                }
            }

            // Click walk marker for human (authentic Habbo isometric square tile highlight)
            const me = eng.fighters.find(f => f.isHuman);
            if (me && me.targetX !== null && me.targetY !== null)
            {
                const tx = Math.floor(me.targetX);
                const ty = Math.floor(me.targetY);
                const tp = isoToScreen(tx, ty, eng);
                const hw = mpu ? (mpu.tileW / 2) * eng.mpuScale : (TILE_W / 2) * sc;
                const hh = mpu ? (mpu.tileH / 2) * eng.mpuScale : (TILE_H / 2) * sc;
                ctx.beginPath();
                ctx.moveTo(tp.sx, tp.sy);
                ctx.lineTo(tp.sx + hw, tp.sy + hh);
                ctx.lineTo(tp.sx, tp.sy + hh * 2);
                ctx.lineTo(tp.sx - hw, tp.sy + hh);
                ctx.closePath();
                ctx.fillStyle = 'rgba(26, 134, 214, 0.22)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(26, 134, 214, 0.9)';
                ctx.lineWidth = Math.max(1.4, 2 * sc);
                ctx.stroke();
            }

            // 3. Depth-sorted draw queue (obstacles on classic maps + snow piles + fighters)
            const drawables: Array<{ depth: number; draw: () => void }> = [];

            // Static obstacles & Snowball Machine (drawn on classic maps and official backdrop arenas with dynamic furni like Dragon Top)
            if (!mpu || mpu.drawObstacles)
            {
                for (let y = 0; y < gridH; y++)
                {
                    for (let x = 0; x < gridW; x++)
                    {
                        const t = grid[y][x];
                        if (t < 3 || t === 10 || t === 15) continue;
                        const p = isoToScreen(x + 0.5, y + 0.5, eng);
                        const depth = x + y + 0.5;

                        if (t === 3)
                        {
                            const useBerry = mpu?.imageKey === 'mpuForbidden' ? false : (x + y) % 5 === 0;
                            drawables.push({ depth, draw: () => drawPineTree(p.sx, p.sy, sc, useBerry) });
                        }
                        else if (t === 4)
                        {
                            drawables.push({
                                depth,
                                draw: () =>
                                {
                                    const useCrystal = mpu?.imageKey === 'mpuDragonTop' && spritesRef.current.snstIceblock;
                                    const blk = useCrystal
                                        ? spritesRef.current.snstIceblock
                                        : (spritesRef.current.snstBlock1 || spritesRef.current.iceCube);
                                    if (blk && blk.complete && blk.naturalWidth > 0)
                                    {
                                        const w = (useCrystal ? 34 : (mpu?.imageKey === 'mpuArctic' ? 40 : 54)) * sc;
                                        const h = (blk.naturalHeight / blk.naturalWidth) * w;
                                        ctx.imageSmoothingEnabled = false;
                                        ctx.drawImage(blk, p.sx - w / 2, p.sy - h + (useCrystal ? 10 : 13) * sc, w, h);
                                    }
                                }
                            });
                        }
                        else if (t === 5)
                        {
                            const fenceAlongX = (x > 0 && grid[y][x - 1] === 5) || (x < gridW - 1 && grid[y][x + 1] === 5);
                            drawables.push({ depth, draw: () => drawFence(p.sx, p.sy, sc, fenceAlongX) });
                        }
                        else if (t === 6)
                        {
                            drawables.push({
                                depth: depth + 0.1,
                                draw: () =>
                                {
                                    const mach = spritesRef.current.machine;
                                    if (mach)
                                    {
                                        const w = 58 * sc;
                                        const h = 62 * sc;
                                        ctx.drawImage(mach, p.sx - w / 2, p.sy - h + 14 * sc, w, h);
                                    }
                                }
                            });
                        }
                        else if (t === 7)
                        {
                            drawables.push({
                                depth: depth + 0.05,
                                draw: () =>
                                {
                                    const blk = spritesRef.current.snstBlock1 || spritesRef.current.iceCube;
                                    if (blk && blk.complete && blk.naturalWidth > 0)
                                    {
                                        const w = (mpu?.imageKey === 'mpuArctic' ? 40 : 54) * sc;
                                        const h = (blk.naturalHeight / blk.naturalWidth) * w;
                                        const stackOff = (mpu?.imageKey === 'mpuArctic' ? 7 : 10) * sc;
                                        ctx.imageSmoothingEnabled = false;
                                        ctx.drawImage(blk, p.sx - w / 2, p.sy - h + 13 * sc, w, h);
                                        ctx.drawImage(blk, p.sx - w / 2, p.sy - h - stackOff, w, h);
                                    }
                                }
                            });
                        }
                        else if (t === 8)
                        {
                            drawables.push({
                                depth: depth + 0.08,
                                draw: () =>
                                {
                                    const duck = spritesRef.current.snowDuck;
                                    if (duck && duck.complete && duck.naturalWidth > 0)
                                    {
                                        const w = 38 * sc;
                                        const h = (duck.naturalHeight / duck.naturalWidth) * w;
                                        ctx.drawImage(duck, p.sx - w / 2, p.sy - h + 8 * sc, w, h);
                                    }
                                }
                            });
                        }
                        else if (t === 9)
                        {
                            drawables.push({
                                depth,
                                draw: () =>
                                {
                                    const sheet = spritesRef.current.deadTreeSheet;
                                    if (sheet && sheet.complete && sheet.naturalWidth > 0)
                                    {
                                        const targetH = 88 * sc;
                                        const targetW = (90 / 196) * targetH;
                                        ctx.drawImage(sheet, 96, 0, 90, 196, p.sx - targetW / 2, p.sy - targetH + 10 * sc, targetW, targetH);
                                    }
                                    else
                                    {
                                        drawPineTree(p.sx, p.sy, sc, false);
                                    }
                                }
                            });
                        }
                    }
                }
            }

            // Collectible snow piles — OFFICIAL Habbo snst_ballpile.nitro pixel-art furni!
            for (const pile of eng.piles)
            {
                const p = isoToScreen(pile.x, pile.y, eng);
                drawables.push({
                    depth: pile.x + pile.y - 0.1,
                    draw: () =>
                    {
                        const bp = spritesRef.current.ballpile;
                        if (bp && bp.complete && bp.naturalWidth > 0)
                        {
                            // Official frames inside sprite_snst_ballpile.png (20x42):
                            // >=4 balls: (0,0,20,16), 3 balls: (0,16,20,11), 2 balls: (0,27,13,8), 1 ball: (0,35,7,7)
                            const frame = pile.balls >= 4
                                ? { sx: 0, sy: 0, sw: 20, sh: 16 }
                                : pile.balls === 3
                                    ? { sx: 0, sy: 16, sw: 20, sh: 11 }
                                    : pile.balls === 2
                                        ? { sx: 0, sy: 27, sw: 13, sh: 8 }
                                        : { sx: 0, sy: 35, sw: 7, sh: 7 };
                            const dw = frame.sw * 1.85 * sc;
                            const dh = frame.sh * 1.85 * sc;
                            ctx.imageSmoothingEnabled = false;
                            ctx.drawImage(bp, frame.sx, frame.sy, frame.sw, frame.sh, p.sx - dw / 2, p.sy - dh + 6 * sc, dw, dh);
                        }
                    }
                });
            }

            // Fighters (official Snowstorm_poses.png parka + real local Habbo head!)
            for (const f of eng.fighters)
            {
                const p = isoToScreen(f.x, f.y, eng);
                drawables.push({
                    depth: f.x + f.y + 0.15,
                    draw: () =>
                    {
                        ctx.save();

                        // Spawn shield shimmer
                        if (f.invulnTimer > 0 && Math.floor(f.invulnTimer * 12) % 2 === 0)
                        {
                            ctx.globalAlpha = 0.65;
                        }

                        // Shadow
                        ctx.fillStyle = 'rgba(20, 62, 92, 0.25)';
                        ctx.beginPath();
                        ctx.ellipse(p.sx, p.sy + 2 * sc, (f.koTimer > 0 ? 22 : 13) * sc, (f.koTimer > 0 ? 9 : 6) * sc, 0, 0, Math.PI * 2);
                        ctx.fill();

                        // Smooth grounded Habbo 8-direction parka + Shockwave heads (ZERO vertical hopping!)
                        const poses = spritesRef.current.poses;
                        const isMoving = Math.hypot(f.vx, f.vy) > 0.18;
                        const walkFrames = [ 1, 0 ];
                        const isBack = (f.dir === 0 || f.dir === 6 || f.dir === 7);
                        const isLeftDir = (f.dir === 4 || f.dir === 5 || f.dir === 6);

                        let colIdx = 0; // 0 = 3/4 standing idle
                        let flipBody = isLeftDir;

                        if (f.koTimer > 0)
                        {
                            colIdx = 6;
                            flipBody = false;
                        }
                        else if (f.hitAnimTimer > 0)
                        {
                            colIdx = 5;
                        }
                        else if (f.throwAnimTimer > 0)
                        {
                            colIdx = 4;
                            if (f.dir === 7) flipBody = f.facingX < 0;
                        }
                        else if (f.reloading)
                        {
                            colIdx = 3;
                        }
                        else if (isBack)
                        {
                            // Back & back-diagonal views: keep torso & head completely steady (NO vertical bounce!)
                            // On back-diagonals (0=NE, 6=NW) alternate smoothly between back stride (col 2) and steady back (col 7)
                            if (f.dir === 0 || f.dir === 6)
                            {
                                colIdx = isMoving ? (Math.floor(f.walkPhase) % 2 === 0 ? 2 : 7) : 7;
                                flipBody = (f.dir === 6);
                            }
                            else
                            {
                                colIdx = 7;
                                flipBody = false;
                            }
                        }
                        else if (isMoving)
                        {
                            colIdx = walkFrames[Math.floor(f.walkPhase) % 2];
                        }

                        const cellW = 60;
                        const cellH = 44;
                        const rowY = f.team === 'blue' ? 0 : 44;
                        const spriteScale = 1.2 * sc;
                        const dw = cellW * spriteScale;
                        const dh = cellH * spriteScale;

                        if (poses)
                        {
                            ctx.save();
                            ctx.translate(p.sx, p.sy + 3 * sc);
                            if (flipBody) ctx.scale(-1, 1);
                            ctx.drawImage(
                                poses,
                                colIdx * cellW, rowY, cellW, cellH,
                                -dw / 2, -dh, dw, dh
                            );
                            ctx.restore();
                        }

                        // Tightly-trimmed real Habbo head in TRUE 8-way direction (0..7 — front, diagonals & back!)
                        // Do NOT flip canvas because renderShockwaveSmallDataUrl already renders exact direction 0..7!
                        const headEntry = headCacheRef.current.get(f.figure);
                        const headImg = headEntry?.[f.dir] || headEntry?.[2];
                        if (headImg && headImg.complete && headImg.naturalWidth > 0 && f.koTimer <= 0)
                        {
                            const hScale = 1.18 * spriteScale;
                            const hw = headImg.naturalWidth * hScale;
                            const hh = headImg.naturalHeight * hScale;
                            const chinFromFeet = f.reloading ? 17.5 : (isBack ? 20.2 : 20.5);
                            let headOffsetX = 0;
                            if (f.reloading) headOffsetX = flipBody ? -3 : 3;
                            else if (f.dir === 1 || f.dir === 2) headOffsetX = 1;
                            else if (f.dir === 4 || f.dir === 5) headOffsetX = -1;
                            else if (f.dir === 0) headOffsetX = 0.5;
                            else if (f.dir === 6) headOffsetX = -0.5;

                            ctx.imageSmoothingEnabled = false;
                            const headAnchorY = -chinFromFeet * spriteScale - hh;
                            ctx.save();
                            ctx.translate(p.sx, p.sy + 3 * sc);
                            ctx.drawImage(headImg, -hw / 2 + headOffsetX * spriteScale, headAnchorY, hw, hh);
                            ctx.restore();
                        }

                        // Dizzy stars when K.O.'d
                        if (f.koTimer > 0)
                        {
                            const tNow = performance.now() * 0.005;
                            for (let s = 0; s < 3; s++)
                            {
                                const a = tNow + s * (Math.PI * 2 / 3);
                                const sx = p.sx + Math.cos(a) * 14 * sc;
                                const sy = p.sy - 26 * sc + Math.sin(a) * 5 * sc;
                                ctx.fillStyle = '#ffd52e';
                                ctx.strokeStyle = '#996000';
                                ctx.lineWidth = 1;
                                ctx.beginPath();
                                ctx.arc(sx, sy, 3.2 * sc, 0, Math.PI * 2);
                                ctx.fill();
                                ctx.stroke();
                            }
                        }

                        // Overhead compact name & HP bar
                        const topY = p.sy - (f.koTimer > 0 ? 36 : 64) * sc;
                        if (f.koTimer <= 0 && f.hp < 5)
                        {
                            const bw = 28 * sc;
                            const bh = 4.5 * sc;
                            ctx.fillStyle = 'rgba(0,0,0,0.55)';
                            ctx.fillRect(p.sx - bw / 2, topY - 7 * sc, bw, bh);
                            ctx.fillStyle = f.hp <= 2 ? '#ef4444' : '#65d624';
                            ctx.fillRect(p.sx - bw / 2 + 1, topY - 7 * sc + 1, (bw - 2) * (f.hp / 5), bh - 2);
                        }

                        ctx.font = `bold ${ Math.max(10, Math.round(11 * sc)) }px Ubuntu, Verdana, sans-serif`;
                        ctx.textAlign = 'center';
                        ctx.fillStyle = 'rgba(255,255,255,0.82)';
                        const tag = f.isHuman ? `${ f.name } ★` : f.name;
                        const tw = ctx.measureText(tag).width + 8;
                        ctx.fillRect(p.sx - tw / 2, topY - 20 * sc, tw, 13 * sc);
                        ctx.fillStyle = f.team === 'blue' ? '#125a94' : '#a8221e';
                        ctx.fillText(tag, p.sx, topY - 10 * sc);

                        ctx.restore();
                    }
                });
            }

            drawables.sort((a, b) => a.depth - b.depth);
            for (const d of drawables) d.draw();

            // 4. Flying snowballs (with ground shadow + parabolic arc)
            for (const pr of eng.projectiles)
            {
                const t = Math.min(1, pr.progress);
                const cx = pr.sx + (pr.tx - pr.sx) * t;
                const cy = pr.sy + (pr.ty - pr.sy) * t;
                const pos = isoToScreen(cx, cy, eng);
                const arc = Math.sin(t * Math.PI) * pr.arcHeight * sc;

                // Shadow
                ctx.fillStyle = 'rgba(20, 62, 92, 0.25)';
                ctx.beginPath();
                ctx.ellipse(pos.sx, pos.sy, 6 * sc, 3 * sc, 0, 0, Math.PI * 2);
                ctx.fill();

                // Snowball sprite
                const sb = spritesRef.current.snowball;
                const sz = (pr.isLob ? 16 : 12) * sc;
                if (sb)
                {
                    ctx.drawImage(sb, pos.sx - sz / 2, pos.sy - 14 * sc - arc - sz / 2, sz, sz);
                }
                else
                {
                    ctx.fillStyle = '#ffffff';
                    ctx.strokeStyle = '#5a94ba';
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.arc(pos.sx, pos.sy - 14 * sc - arc, sz / 2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                }
            }

            // 5. Snow splash particles
            for (const pt of eng.particles)
            {
                const pos = isoToScreen(pt.x, pt.y, eng);
                ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
                ctx.fillStyle = pt.color;
                ctx.beginPath();
                ctx.arc(pos.sx, pos.sy - pt.z * sc, pt.size * sc, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // 6. Floating combat score popups (+1 / ¡K.O.! +5)
            for (const pop of eng.popups)
            {
                const pos = isoToScreen(pop.x, pop.y, eng);
                const lift = (1 - pop.life / pop.maxLife) * 38 * sc;
                ctx.save();
                ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
                ctx.font = `900 ${ Math.round(15 * sc) }px Ubuntu, Verdana, sans-serif`;
                ctx.textAlign = 'center';
                ctx.lineWidth = 3;
                ctx.strokeStyle = '#ffffff';
                ctx.strokeText(pop.text, pos.sx, pos.sy - 56 * sc - lift);
                ctx.fillStyle = pop.color;
                ctx.fillText(pop.text, pos.sx, pos.sy - 56 * sc - lift);
                ctx.restore();
            }

            // 7. Official Habbo SnowStorm 3-slice team speech bubbles with vertical collision stacking (newest below, older pushed up)
            const leftCapW = 34;
            const rightCapW = 10;
            const bh = 35;
            const placedBubbles: Array<{
                ch: typeof eng.chats[number];
                namePart: string;
                msgPart: string;
                nameW: number;
                midW: number;
                bx: number;
                by: number;
                bw: number;
            }> = [];

            for (let i = eng.chats.length - 1; i >= 0; i--)
            {
                const ch = eng.chats[i];
                const speaker = eng.fighters.find(f => f.id === ch.fighterId);
                if (!speaker) continue;
                const pos = isoToScreen(speaker.x, speaker.y, eng);
                const namePart = `${ ch.name }: `;
                const msgPart = ch.text;

                ctx.font = 'bold 12px Ubuntu, Verdana, sans-serif';
                const nameW = ctx.measureText(namePart).width;
                ctx.font = '12px Ubuntu, Verdana, sans-serif';
                const msgW = ctx.measureText(msgPart).width;
                const textTotalW = Math.max(24, Math.ceil(nameW + msgW));
                const midW = textTotalW + 8;
                const bw = leftCapW + midW + rightCapW;
                const bx = Math.round(Math.max(66, Math.min(cssW - bw - 14, pos.sx - bw / 2)));
                let by = Math.round(Math.max(48, pos.sy - 104 * sc));

                // Push older bubbles upward whenever they collide horizontally/vertically with any newer bubble
                let moved = true;
                let guard = 0;
                while (moved && guard < 16)
                {
                    moved = false;
                    guard++;
                    for (const newer of placedBubbles)
                    {
                        const horizOverlap = bx < (newer.bx + newer.bw + 6) && (bx + bw + 6) > newer.bx;
                        const vertOverlap = by < (newer.by + bh + 4) && (by + bh + 4) > newer.by;
                        if (horizOverlap && vertOverlap)
                        {
                            by = newer.by - bh - 4;
                            moved = true;
                        }
                    }
                }

                if (by + bh < 6) continue;
                placedBubbles.push({ ch, namePart, msgPart, nameW, midW, bx, by, bw });
            }

            // Draw oldest first so newer bubbles stay crisply in front if ever near edges
            for (let i = placedBubbles.length - 1; i >= 0; i--)
            {
                const { ch, namePart, msgPart, nameW, midW, bx, by, bw } = placedBubbles[i];
                ctx.save();
                const bubSpr = ch.team === 'blue' ? spritesRef.current.chatBubbleBlue : spritesRef.current.chatBubbleRed;

                ctx.imageSmoothingEnabled = false;
                if (bubSpr && bubSpr.complete && bubSpr.naturalWidth >= 53)
                {
                    // 3-slice official pixel-art SnowStorm beanie bubble (53x35)
                    ctx.drawImage(bubSpr, 0, 0, leftCapW, bh, bx, by, leftCapW, bh);
                    ctx.drawImage(bubSpr, 35, 0, 6, bh, bx + leftCapW, by, midW, bh);
                    ctx.drawImage(bubSpr, 43, 0, rightCapW, bh, bx + leftCapW + midW, by, rightCapW, bh);
                }
                else
                {
                    ctx.fillStyle = ch.team === 'blue' ? '#6cc5ff' : '#f7a6a6';
                    ctx.strokeStyle = '#000000';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.roundRect(bx, by + 9, bw, 24, 6);
                    ctx.fill();
                    ctx.stroke();
                }

                // Crisp avatar head centered vertically inside the dark left compartment (y=12..33)
                const chHead = headCacheRef.current.get(ch.figure)?.[2];
                if (chHead && chHead.complete && chHead.naturalWidth > 0)
                {
                    const mh = 19;
                    const mw = (chHead.naturalWidth / chHead.naturalHeight) * mh;
                    ctx.drawImage(chHead, bx + 11, by + 13, mw, mh);
                }

                // Message pill interior is y=12..33 -> exact vertical center is by + 23
                ctx.fillStyle = '#0b1620';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.font = 'bold 12px Ubuntu, Verdana, sans-serif';
                ctx.fillText(namePart, bx + leftCapW + 3, by + 23);
                ctx.font = '12px Ubuntu, Verdana, sans-serif';
                ctx.fillText(msgPart, bx + leftCapW + 3 + nameW, by + 23);
                ctx.restore();
            }

            // 8. Authentic 3-2-1 isometric golden 3D countdown before battle begins (Image 7)
            if (eng.startCountdown > 0)
            {
                const digit = Math.min(3, Math.max(1, Math.ceil(eng.startCountdown))) as 1 | 2 | 3;
                const frac = eng.startCountdown - Math.floor(eng.startCountdown);
                const popScale = 1.0 + Math.pow(Math.max(0, frac - 0.72) / 0.28, 2) * 0.28;
                const numCanvas = getSnowStormCountdownSprite(digit);
                if (numCanvas)
                {
                    const centerPt = isoToScreen(gridW / 2, gridH / 2, eng);
                    const drawScale = 1.55 * sc * popScale;
                    const nw = numCanvas.width * drawScale;
                    const nh = numCanvas.height * drawScale;
                    ctx.save();
                    ctx.imageSmoothingEnabled = false;
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
                    ctx.shadowBlur = 8;
                    ctx.shadowOffsetY = 5;
                    ctx.drawImage(numCanvas, centerPt.sx - nw / 2, centerPt.sy - nh / 2 - 22 * sc, nw, nh);
                    ctx.restore();
                }
            }
        };

        // Render first frame synchronously to avoid blank/partial GPU tile on mount
        render();

        const loop = (now: number) =>
        {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            if (!showLeaveModal) update(dt);
            render();
            rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);

        return () =>
        {
            cancelAnimationFrame(rafId);
            canvas.removeEventListener('mousedown', handlePointerDown);
            canvas.removeEventListener('contextmenu', handleContextMenu);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            keysRef.current.clear();
        };
    }, [ stage, showLeaveModal, handleFinishMatch, triggerHumanReload ]);

    const formatTime = (sec: number) =>
    {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${ String(m).padStart(2, '0') }:${ String(s).padStart(2, '0') }`;
    };

    const renderStars = (count: number) =>
    {
        const stars = [];
        for (let i = 0; i < 10; i++)
        {
            stars.push(<span key={ i } className={ i < count ? '' : 'star-empty' }>★</span>);
        }
        return <div className="ss-stars-row">{ stars }</div>;
    };

    // Derived post-match MVPs
    const mvpKo = useMemo(() =>
    {
        if (!finalFighters.length) return null;
        return [ ...finalFighters ].sort((a, b) => b.kos - a.kos || b.score - a.score)[0];
    }, [ finalFighters ]);

    const mvpHits = useMemo(() =>
    {
        if (!finalFighters.length) return null;
        return [ ...finalFighters ].sort((a, b) => b.hits - a.hits || b.score - a.score)[0];
    }, [ finalFighters ]);

    const topBlue = useMemo(() =>
        finalFighters.filter(f => f.team === 'blue').sort((a, b) => b.score - a.score)[0],
    [ finalFighters ]);
    const topRed = useMemo(() =>
        finalFighters.filter(f => f.team === 'red').sort((a, b) => b.score - a.score)[0],
    [ finalFighters ]);

    const matchmakingSlots = useMemo(() =>
    {
        const allPlayers = [ ...rosterBlue, ...rosterRed ].slice(0, 10);
        // Progressively fill the 10 matchmaking slots during the 6-second countdown (matching official Habbo lobby!)
        const joinedCount = Math.min(10, Math.max(3, 10 - Math.max(0, matchmakingCountdown - 1)));
        return Array.from({ length: 10 }, (_, idx) => (idx < joinedCount ? allPlayers[idx] : null));
    }, [ rosterBlue, rosterRed, matchmakingCountdown ]);

    // Stage 0: Matchmaking floats directly over the room as a standalone draggable window (no fullscreen backdrop!)
    if (stage === 'matchmaking')
    {
        return (
            <DraggableWindow
                uniqueKey="snowstorm-lobby"
                handleSelector=".drag-handler"
                windowPosition={ DraggableWindowPosition.CENTER }
            >
                <div className="ss-matchmaking-win">
                    {/* Exact top 140px of snowstorm_lobby.png: ¡Juegos! header, pine skyline & SNOW STORM logo */}
                    <div
                        className="ss-mm-top-slice"
                        style={{ backgroundImage: `url(${ snowStormLobbyImg })` }}
                    >
                        <div className="drag-handler ss-mm-drag-bar" />
                        <div
                            className="ss-mm-close-ubuntu"
                            title="Cancelar"
                            onClick={ () => exitToLobby(false) }
                            style={{ backgroundImage: `url(${ closeUbuntuImg })` }}
                            onMouseEnter={ e => (e.currentTarget.style.backgroundImage = `url(${ closeUbuntuHoverImg })`) }
                            onMouseLeave={ e => (e.currentTarget.style.backgroundImage = `url(${ closeUbuntuImg })`) }
                            onMouseDown={ e => (e.currentTarget.style.backgroundImage = `url(${ closeUbuntuPressedImg })`) }
                            onMouseUp={ e => (e.currentTarget.style.backgroundImage = `url(${ closeUbuntuHoverImg })`) }
                        />
                    </div>

                    {/* Middle snowy field matching snowstorm_lobby.png borders & #ebf7fd canvas */}
                    <div className="ss-mm-middle">
                        <div className="ss-mm-countdown">
                            ¡{ matchmakingCountdown } { matchmakingCountdown === 1 ? 'segundo' : 'segundos' } para la tormenta!
                        </div>
                        <div className="ss-mm-grid">
                            { matchmakingSlots.map((player, idx) => (
                                <div key={ idx } className={ `ss-mm-slot ${ player?.isHuman ? 'is-me' : '' }` } title={ player?.name || 'Buscando jugador...' }>
                                    { player ? (
                                        <HabboHeadImg figure={ player.figure } direction={ 2 } fixedScale={ 1 } shockwaveSmall={ false } />
                                    ) : (
                                        <div className="ss-mm-spinner" aria-label="Esperando jugador">
                                            <span /><span /><span /><span /><span /><span /><span /><span />
                                        </div>
                                    ) }
                                </div>
                            )) }
                        </div>
                    </div>

                    {/* Exact snowy wave divider slice from snowstorm_lobby.png */}
                    <div
                        className="ss-mm-divider-slice"
                        style={{ backgroundImage: `url(${ snowStormLobbyImg })` }}
                    />

                    {/* Exact bottom beige-grey Habbo Flash footer panel */}
                    <div className="ss-mm-footer">
                        <button type="button" className="ss-mm-cancel-link" onClick={ () => exitToLobby(false) }>
                            Cancelar
                        </button>
                    </div>
                </div>
            </DraggableWindow>
        );
    }

    return (
        <div className="snowstorm-game-root">
            {/* ============================================================
                STAGE A: TEAM ROSTER & ARENA SELECTOR (Snowstom_second_lobby)
               ============================================================ */}
            { stage === 'lobby' && (
                <div
                    className="ss-horizon-screen"
                    style={{ backgroundImage: `url(${ ssHorizonBgImg })` }}
                >
                    <div className="ss-horizon-content">
                        <div className="ss-banner-header">
                            <div className="ss-mitten-badge">
                                <img src={ hudMittenBlueImg } alt="Equipo Azul" />
                            </div>
                            <img src={ snowstormLogoImg } alt="SNOW STORM" className="ss-logo-img" />
                            <div className="ss-mitten-badge is-red">
                                <img src={ hudMittenRedImg } alt="Equipo Rojo" />
                            </div>
                        </div>

                        <div className="ss-countdown-headline">
                            ¡{ lobbyCountdown } segundos para la tormenta!
                        </div>

                        <div className="ss-teams-grid">
                            {/* Blue Team */}
                            <div className="ss-team-column">
                                { rosterBlue.map(p => (
                                    <div key={ p.id } className="ss-roster-card">
                                        <div className={ `ss-avatar-box is-blue ${ p.isHuman ? 'is-me' : '' }` }>
                                            <SnowStormParkaAvatar figure={ p.figure } team="blue" scale={ 0.92 } />
                                        </div>
                                        <div className={ `ss-player-plate is-blue ${ p.isHuman ? 'is-me' : '' }` }>
                                            <div className="ss-plate-name">
                                                <span>{ p.name }</span>
                                                { p.isHuman && <span className="ss-me-tag">TÚ</span> }
                                            </div>
                                            <div className="ss-plate-body">{ renderStars(p.stars) }</div>
                                        </div>
                                        <div className="ss-snowball-slot" />
                                    </div>
                                )) }
                            </div>

                            {/* Center Random Arena Preview (authentic Snowstom_second_lobby.png) */}
                            <div className="ss-arena-picker">
                                <div className="ss-arena-preview">
                                    <img src={ selectedArena.preview } alt={ selectedArena.name } />
                                </div>
                                <div className="ss-arena-name">{ selectedArena.name }</div>
                            </div>

                            {/* Red Team */}
                            <div className="ss-team-column">
                                { rosterRed.map(p => (
                                    <div key={ p.id } className="ss-roster-card is-red">
                                        <div className="ss-avatar-box is-red">
                                            <SnowStormParkaAvatar figure={ p.figure } team="red" facing="left" scale={ 0.92 } />
                                        </div>
                                        <div className="ss-player-plate is-red">
                                            <div className="ss-plate-name">
                                                <span>{ p.name }</span>
                                            </div>
                                            <div className="ss-plate-body">{ renderStars(p.stars) }</div>
                                        </div>
                                        <div className="ss-snowball-slot is-red" />
                                    </div>
                                )) }
                            </div>
                        </div>

                        <div className="ss-controls-tip">
                            <b>Controles:</b> Clic en el suelo o <b>WASD</b> para moverte • <b>Clic en un rival</b> para lanzar • <b>SHIFT + Clic</b> tiro predictivo • <b>Clic derecho / CTRL + Clic</b> lanzamiento alto sobre obstáculos • <b>Espacio</b> o guante verde para recargar • <b>Enter</b> para chatear.
                        </div>

                        <button type="button" className="ss-text-link" onClick={ () => exitToLobby(false) }>
                            ◄ ¿Salir del juego?
                        </button>
                    </div>
                </div>
            ) }

            {/* ============================================================
                STAGE B: ISOMETRIC SNOWSTORM BATTLE ARENA (Snowstorm_fight)
               ============================================================ */}
            { stage === 'playing' && (
                <div className="ss-arena-wrapper">
                    <canvas ref={ canvasRef } className="ss-arena-canvas" />

                    {/* Top-Left Official Orange White-Flag Leave Button + Crisp SVG Sound Toggle */}
                    <div className="ss-hud-top-left">
                        <button
                            type="button"
                            className="ss-flag-img-btn"
                            title="Abandonar partida"
                            onClick={ () => setShowLeaveModal(true) }
                        >
                            <img src={ hudBtnLeaveImg } alt="Abandonar partida" />
                        </button>
                        <button
                            type="button"
                            className="ss-audio-btn"
                            title={ muted ? 'Activar sonido' : 'Silenciar' }
                            onClick={ toggleMute }
                        >
                            { muted ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                                    <line x1="23" y1="9" x2="17" y2="15" />
                                    <line x1="17" y1="9" x2="23" y2="15" />
                                </svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                                </svg>
                            ) }
                        </button>
                    </div>

                    {/* Top-Right Official Blue/Red Mittens Holding Snowballs + 02:00 Timer */}
                    <div className="ss-hud-top-right">
                        <div className="ss-hud-mittens">
                            <div className="ss-hud-mitten">
                                <img src={ hudMittenBlueImg } alt="Azul" />
                                <span>{ hud.blueScore }</span>
                            </div>
                            <div className="ss-hud-mitten is-red">
                                <img src={ hudMittenRedImg } alt="Rojo" />
                                <span>{ hud.redScore }</span>
                            </div>
                        </div>
                        <div className={ `ss-hud-timer ${ hud.timeLeft <= 15 ? 'is-urgent' : '' }` }>
                            { formatTime(hud.timeLeft) }
                        </div>
                    </div>

                    {/* Left Vertical 5-Snowball Rack + Official Green Mitten Reload */}
                    <div className="ss-hud-snowballs">
                        <div className="ss-snowball-rack" title="Bolas de nieve (máx. 5)">
                            { [ 4, 3, 2, 1, 0 ].map(slot => (
                                <div key={ slot } className="ss-rack-slot">
                                    { hud.mySnowballs > slot && (
                                        <div className="ss-rack-ball" />
                                    ) }
                                </div>
                            )) }
                        </div>
                        <button
                            type="button"
                            className={ `ss-reload-img-btn ${ hud.myReloading ? 'is-reloading' : '' }` }
                            title="Hacer bolas de nieve (Espacio)"
                            onClick={ triggerHumanReload }
                        >
                            <img src={ hudBtnReloadImg } alt="Recargar bolas de nieve" />
                        </button>
                    </div>

                    {/* Bottom-Left Player Head + Green HP Bar + Score Circle */}
                    <MobileJoystick
                        className="is-snowstorm"
                        onVectorChange={ (vx, vy, phase) =>
                        {
                            const eng = engineRef.current;
                            const me = eng?.fighters.find(f => f.isHuman);

                            if (phase === 'start')
                            {
                                joySessionRef.current = {
                                    startedAt: Date.now(),
                                    moved: false,
                                    startVx: vx,
                                    startVy: vy
                                };
                                joyVecRef.current = { x: vx, y: vy };
                                if (me) me.movePath = [];
                                return;
                            }

                            if (phase === 'move')
                            {
                                joySessionRef.current.moved = true;
                                joyVecRef.current = { x: vx, y: vy };
                                return;
                            }

                            // phase === 'end'
                            joyVecRef.current = { x: 0, y: 0 };
                            const sess = joySessionRef.current;
                            const elapsed = Date.now() - sess.startedAt;
                            const isQuickTap = !sess.moved && elapsed < 210 && Math.hypot(sess.startVx, sess.startVy) > 0.18;

                            if (me && eng && eng.running && eng.startCountdown <= 0 && me.koTimer <= 0)
                            {
                                if (isQuickTap && !me.stepTo)
                                {
                                    // Quick tap on an arrow -> walk cleanly 1 tile in that direction and stop
                                    const direction = getGridStepFromScreenVector(sess.startVx, sess.startVy);
                                    if (direction)
                                    {
                                        const target = getTileStepTarget(me.x, me.y, direction.x, direction.y);
                                        const gH = eng.arena.grid.length;
                                        const gW = eng.arena.grid[0]?.length || GRID_SIZE;
                                        if (canStepBetweenTiles(Math.floor(me.x), Math.floor(me.y), Math.floor(target.x), Math.floor(target.y), (x, y) => isTileWalkable(eng.arena.grid, x, y), gW, gH))
                                        {
                                            me.reloading = false;
                                            me.movePath = [ target ];
                                            me.targetX = target.x;
                                            me.targetY = target.y;
                                        }
                                    }
                                }
                            }
                        } }
                    />
                    <div className="ss-hud-bottom-left">
                        <div className="ss-hud-my-head">
                            <HabboHeadImg figure={ myFigure } direction={ 2 } size={ 38 } shockwaveSmall={ true } />
                        </div>
                        <div className="ss-hud-hp-bar" title={ `Salud: ${ hud.myHp * 20 }%` }>
                            <div
                                className={ `ss-hud-hp-fill ${ hud.myHp <= 2 ? 'low' : '' }` }
                                style={{ height: `${ (hud.myHp / 5) * 100 }%` }}
                            />
                        </div>
                        <div className="ss-hud-score-circle" title="Tu puntuación">
                            { hud.myScore }
                        </div>
                    </div>

                    {/* Bottom-Center Quick Chat & Controls Hint */}
                    <div className="ss-hud-bottom-center">
                        { chatOpen && (
                            <form className="ss-chat-form" onSubmit={ handleChatSubmit }>
                                <div className="ss-chat-input-box">
                                    <input
                                        ref={ chatInputRef }
                                        type="text"
                                        maxLength={ 64 }
                                        placeholder="Escribe un mensaje en la arena..."
                                        value={ chatText }
                                        onKeyDown={ e => e.stopPropagation() }
                                        onChange={ e => setChatText(e.target.value) }
                                    />
                                </div>
                                <button type="submit" className="ss-chat-say-btn" title="Decir">
                                    <span className="ss-chat-say-label">Decir</span>
                                </button>
                            </form>
                        ) }
                        <div className="ss-controls-bar">
                            { hud.myKo
                                ? '❄ ¡K.O.! Volverás a la batalla en un momento...'
                                : hud.myReloading
                                    ? 'Fabricando bolas de nieve...'
                                    : 'Clic / WASD: Mover • Clic rival: Tirar • Clic der./CTRL: Tiro alto • Espacio: Recargar • Enter: Chat' }
                        </div>
                    </div>

                    {/* Authentic Habbo Flash 2012 Leave Match Confirmation Dialog */}
                    { showLeaveModal && (
                        <div className="ss-modal-backdrop">
                            <div className="ss-leave-modal">
                                <div className="ss-leave-header">
                                    <span className="ss-leave-lines" />
                                    <span className="ss-leave-title">¿Salir de la partida?</span>
                                    <span className="ss-leave-lines" />
                                    <button
                                        type="button"
                                        className="ss-leave-close"
                                        title="Cerrar"
                                        onClick={ () => setShowLeaveModal(false) }
                                    >
                                        
                                    </button>
                                </div>
                                <div className="ss-leave-body">
                                    <img src={ hudBtnLeaveImg } alt="" className="ss-leave-flag-icon" />
                                    <div>
                                        Si abandonas la partida de <b>SnowStorm</b> ahora, perderás los puntos acumulados y tendrás una penalización de <b>2 minutos</b> antes de poder entrar en otra batalla.
                                    </div>
                                </div>
                                <div className="ss-leave-actions">
                                    <button
                                        type="button"
                                        className="ss-btn-secondary"
                                        onClick={ () => setShowLeaveModal(false) }
                                    >
                                        Seguir jugando
                                    </button>
                                    <button
                                        type="button"
                                        className="ss-btn-danger"
                                        onClick={ () => exitToLobby(true) }
                                    >
                                        Abandonar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) }
                </div>
            ) }

            {/* ============================================================
                STAGE C: POST-MATCH SCOREBOARD & REAL REWARDS
               ============================================================ */}
            { stage === 'results' && (
                <div
                    className="ss-horizon-screen"
                    style={{ backgroundImage: `url(${ ssHorizonBgImg })` }}
                >
                    <div className="ss-horizon-content">
                        <div className="ss-banner-header">
                            <div className="ss-mitten-badge">
                                <img src={ hudMittenBlueImg } alt="Azul" />
                                <span className="ss-mitten-score">{ finalBlueScore }</span>
                            </div>
                            <img src={ snowstormLogoImg } alt="SNOW STORM" className="ss-logo-img" />
                            <div className="ss-mitten-badge is-red">
                                <img src={ hudMittenRedImg } alt="Rojo" />
                                <span className="ss-mitten-score">{ finalRedScore }</span>
                            </div>
                        </div>

                        <div className={ `ss-countdown-headline ${ finalBlueScore > finalRedScore ? 'win-blue' : finalRedScore > finalBlueScore ? 'win-red' : 'win-draw' }` }>
                            { finalBlueScore > finalRedScore
                                ? '¡El Equipo Azul gana!'
                                : finalRedScore > finalBlueScore
                                    ? '¡El Equipo Rojo gana!'
                                    : '¡Empate en la tormenta!' }
                        </div>

                        <div className="ss-teams-grid">
                            {/* Blue Team Final Cards */}
                            <div className="ss-team-column">
                                { finalFighters
                                    .filter(f => f.team === 'blue')
                                    .sort((a, b) => b.score - a.score)
                                    .map(p => (
                                        <div key={ p.id } className="ss-roster-card">
                                            <div className={ `ss-avatar-box is-blue ${ p.isHuman ? 'is-me' : '' }` }>
                                                <SnowStormParkaAvatar figure={ p.figure } team="blue" scale={ 0.92 } />
                                            </div>
                                            <div className={ `ss-player-plate is-blue ${ p.isHuman ? 'is-me' : '' }` }>
                                                <div className="ss-plate-name">
                                                    <span>{ p.name }</span>
                                                    { p.isHuman && <span className="ss-me-tag">TÚ</span> }
                                                </div>
                                                <div className="ss-plate-body">
                                                    <div className="ss-score-stat-line"><span>IMPACTOS:</span><span>{ p.hits }</span></div>
                                                    <div className="ss-score-stat-line"><span>K.O.s:</span><span>{ p.kos }</span></div>
                                                </div>
                                            </div>
                                            <div className={ `ss-snowball-slot ${ topBlue?.id === p.id && p.score > 0 ? 'is-mvp' : '' }` }>
                                                { p.score }
                                            </div>
                                        </div>
                                    )) }
                            </div>

                            {/* Center MVPs (Most K.O.'s & Most Hits) */}
                            <div className="ss-mvp-center">
                                <div className="ss-mvp-row">
                                    { mvpKo && (
                                        <div className="ss-mvp-box">
                                            <div className="ss-mvp-label">Más K.O.s</div>
                                            <div className={ `ss-mvp-avatar ${ mvpKo.team === 'blue' ? 'is-blue' : '' }` }>
                                                <SnowStormParkaAvatar figure={ mvpKo.figure } team={ mvpKo.team } facing="right" scale={ 1.04 } />
                                            </div>
                                            <div className={ `ss-mvp-user ${ mvpKo.team === 'blue' ? 'is-blue' : '' }` }>
                                                { mvpKo.name } ({ mvpKo.kos })
                                            </div>
                                        </div>
                                    ) }
                                    { mvpHits && (
                                        <div className="ss-mvp-box">
                                            <div className="ss-mvp-label">Más Impactos</div>
                                            <div className={ `ss-mvp-avatar ${ mvpHits.team === 'blue' ? 'is-blue' : '' }` }>
                                                <SnowStormParkaAvatar figure={ mvpHits.figure } team={ mvpHits.team } facing="left" scale={ 1.04 } />
                                            </div>
                                            <div className={ `ss-mvp-user ${ mvpHits.team === 'blue' ? 'is-blue' : '' }` }>
                                                { mvpHits.name } ({ mvpHits.hits })
                                            </div>
                                        </div>
                                    ) }
                                </div>
                            </div>

                            {/* Red Team Final Cards */}
                            <div className="ss-team-column">
                                { finalFighters
                                    .filter(f => f.team === 'red')
                                    .sort((a, b) => b.score - a.score)
                                    .map(p => (
                                        <div key={ p.id } className="ss-roster-card is-red">
                                            <div className="ss-avatar-box is-red">
                                                <SnowStormParkaAvatar figure={ p.figure } team="red" facing="left" scale={ 0.92 } />
                                            </div>
                                            <div className="ss-player-plate is-red">
                                                <div className="ss-plate-name">
                                                    <span>{ p.name }</span>
                                                </div>
                                                <div className="ss-plate-body">
                                                    <div className="ss-score-stat-line"><span>IMPACTOS:</span><span>{ p.hits }</span></div>
                                                    <div className="ss-score-stat-line"><span>K.O.s:</span><span>{ p.kos }</span></div>
                                                </div>
                                            </div>
                                            <div className={ `ss-snowball-slot is-red ${ topRed?.id === p.id && p.score > 0 ? 'is-mvp' : '' }` }>
                                                { p.score }
                                            </div>
                                        </div>
                                    )) }
                            </div>
                        </div>

                        {/* Authentic Habbo Inline Rewards & Real Pixel-Art Badges */}
                        { finishData?.rewards ? (
                            <div className="ss-rewards-strip">
                                <div className="ss-rewards-currencies">
                                    <span className="ss-reward-stat">
                                        <img src={ snowballSmallImg } alt="Puntos" className="ss-reward-icon" />
                                        <span className="ss-reward-val">+{ finishData.rewards.score }</span>
                                        <span>pts</span>
                                    </span>
                                    <span className="ss-reward-stat is-duckets">
                                        <img src={ ducketIconImg } alt="Duckets" className="ss-reward-icon" />
                                        <span className="ss-reward-val">+{ finishData.rewards.duckets }</span>
                                        <span>Duckets</span>
                                    </span>
                                    { finishData.rewards.credits > 0 && (
                                        <span className="ss-reward-stat is-credits">
                                            <img src={ creditIconImg } alt="Créditos" className="ss-reward-icon" />
                                            <span className="ss-reward-val">+{ finishData.rewards.credits }</span>
                                            <span>Créditos</span>
                                        </span>
                                    ) }
                                </div>
                                { (finishData.unlocked_achievements && finishData.unlocked_achievements.length > 0) && (
                                    <div className="ss-badges-unlocked">
                                        { finishData.unlocked_achievements.map(a =>
                                        {
                                            const badgeTemplate = GetConfiguration<string>('badge.asset.url', '/game/swf/c_images/album1584/%badgename%.gif');
                                            const badgeSrc = badgeTemplate.replace('%badgename%', a.badge);
                                            return (
                                                <div key={ a.badge } className="ss-badge-unlock-item" title={ a.title }>
                                                    <div className="ss-badge-icon-frame">
                                                        <img src={ badgeSrc } alt={ a.title } />
                                                    </div>
                                                    <div className="ss-badge-info">
                                                        <span className="ss-badge-kicker">¡Placa desbloqueada!</span>
                                                        <span className="ss-badge-name">{ a.title }</span>
                                                    </div>
                                                </div>
                                            );
                                        }) }
                                    </div>
                                ) }
                            </div>
                        ) : (
                            <div style={{ fontSize: '12px', color: '#456a82', fontWeight: 700 }}>Registrando resultados...</div>
                        ) }

                        <div className="ss-games-left-row">
                            <span>Partidas restantes hoy:</span>
                            <span className="ss-games-num">
                                { finishData?.has_unlimited ? '∞ HC' : (finishData?.games_left ?? '—') }
                            </span>
                        </div>

                        { !finishData?.has_unlimited && !isHcMember && (
                            <button type="button" className="ss-text-link" onClick={ handleQuickBuy10 }>
                                Comprar 10 partidas (5 créditos)
                            </button>
                        ) }

                        { rematchError && (
                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#a8221e' }}>{ rematchError }</div>
                        ) }

                        <button type="button" className="ss-text-link" onClick={ () => exitToLobby(false) }>
                            ◄ Salir del juego
                        </button>

                        <button
                            type="button"
                            className="ss-green-cta"
                            disabled={ rematchBusy }
                            onClick={ handleRematch }
                        >
                            { rematchBusy ? 'Preparando...' : `Revancha (${ rematchCountdown })` }
                        </button>
                    </div>
                </div>
            ) }
        </div>
    );
};

