import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GetSessionDataManager } from '../../../api';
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
    trackColor: string;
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
    { id: 'c2',  name: 'Descapotable',    thumb: carC2Img,  bodyColor: '#2563eb', accentColor: '#e2e8f0', topSpeed: 0.99, grip: 1.06 },
    { id: 'c3',  name: 'Deportivo GT',    thumb: carC3Img,  bodyColor: '#f97316', accentColor: '#111827', topSpeed: 1.03, grip: 1.02 },
    { id: 'c10', name: 'Tractor Turbo',   thumb: carC10Img, bodyColor: '#16a34a', accentColor: '#fde047', topSpeed: 0.96, grip: 1.12 },
    { id: 'c11', name: 'OVNI Galáctico',  thumb: carC11Img, bodyColor: '#7c3aed', accentColor: '#38bdf8', topSpeed: 1.05, grip: 0.98 },
    { id: 'c12', name: 'Furgoneta Retro', thumb: carC12Img, bodyColor: '#0ea5e9', accentColor: '#ffffff', topSpeed: 0.98, grip: 1.08 },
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
        subtitle: 'Óvalo con chicana rápida sobre pradera',
        groundImg: groundGrassImg,
        groundFallback: '#3d6e29',
        trackColor: '#363b42',
        curbA: '#ef4444',
        curbB: '#ffffff',
        points: [
            { x: 0.24, y: 0.24 }, { x: 0.50, y: 0.17 }, { x: 0.78, y: 0.22 },
            { x: 0.87, y: 0.44 }, { x: 0.78, y: 0.68 }, { x: 0.60, y: 0.78 },
            { x: 0.48, y: 0.64 }, { x: 0.34, y: 0.78 }, { x: 0.16, y: 0.70 },
            { x: 0.12, y: 0.44 }
        ]
    },
    {
        id: 'desert',
        name: 'Desierto Turbo',
        subtitle: 'Curvas amplias de alta velocidad',
        groundImg: groundSandImg,
        groundFallback: '#d4a652',
        trackColor: '#403b36',
        curbA: '#f59e0b',
        curbB: '#1f2937',
        points: [
            { x: 0.20, y: 0.28 }, { x: 0.42, y: 0.16 }, { x: 0.68, y: 0.28 },
            { x: 0.84, y: 0.22 }, { x: 0.88, y: 0.50 }, { x: 0.76, y: 0.78 },
            { x: 0.46, y: 0.82 }, { x: 0.22, y: 0.74 }, { x: 0.13, y: 0.52 }
        ]
    },
    {
        id: 'arctic',
        name: 'Pista Ártica',
        subtitle: 'Curvas técnicas sobre hielo resbaladizo',
        groundImg: groundSnowImg,
        groundFallback: '#cbe5f5',
        trackColor: '#3a4b5c',
        curbA: '#38bdf8',
        curbB: '#ffffff',
        points: [
            { x: 0.22, y: 0.20 }, { x: 0.56, y: 0.16 }, { x: 0.82, y: 0.28 },
            { x: 0.72, y: 0.48 }, { x: 0.86, y: 0.68 }, { x: 0.62, y: 0.82 },
            { x: 0.32, y: 0.78 }, { x: 0.14, y: 0.60 }, { x: 0.24, y: 0.40 }
        ]
    },
    {
        id: 'city',
        name: 'Gran Premio Urbano',
        subtitle: 'Circuito técnico de 4 esquinas rápidas',
        groundImg: groundCityImg,
        groundFallback: '#9aa3ad',
        trackColor: '#2d3138',
        curbA: '#facc15',
        curbB: '#111827',
        points: [
            { x: 0.18, y: 0.22 }, { x: 0.82, y: 0.20 }, { x: 0.86, y: 0.50 },
            { x: 0.66, y: 0.52 }, { x: 0.66, y: 0.78 }, { x: 0.18, y: 0.80 },
            { x: 0.14, y: 0.48 }
        ]
    }
];

const TOTAL_LAPS = 3;
const LANE_OFFSETS = [ -18, -6, 6, 18 ];

interface SampledPoint
{
    x: number;
    y: number;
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
    isHuman: boolean;
    color: string;
    carId: string;
    lane: number;
    laneVisual: number;
    s: number; // distance along track
    speed: number; // px/sec
    lap: number;
    lapStartMs: number;
    bestLapMs: number;
    finished: boolean;
    finishMs: number;
    spinTimer: number;
    boostTimer: number;
    slowTimer: number;
    powerup: PowerupType | null;
    aiSkill: number;
    aiLaneTimer: number;
}

interface Hazard
{
    id: number;
    type: 'glue' | 'mine';
    s: number;
    lane: number;
    ownerId: string;
    life: number;
}

interface TrackPickup
{
    s: number;
    lane: number;
    type: PowerupType;
    cooldown: number;
}

function buildSpline(pts: Array<{ x: number; y: number }>, w: number, h: number): { samples: SampledPoint[]; totalLen: number }
{
    const raw: Array<{ x: number; y: number }> = [];
    const n = pts.length;
    const stepsPerSeg = 28;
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
            raw.push({ x: x * w, y: y * h });
        }
    }

    const samples: SampledPoint[] = [];
    let totalLen = 0;
    for (let i = 0; i < raw.length; i++)
    {
        const prev = raw[(i - 1 + raw.length) % raw.length];
        const curr = raw[i];
        const next = raw[(i + 1) % raw.length];
        if (i > 0) totalLen += Math.hypot(curr.x - prev.x, curr.y - prev.y);
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const tx = dx / len;
        const ty = dy / len;
        const nx = -ty;
        const ny = tx;

        const prevDx = curr.x - prev.x;
        const prevDy = curr.y - prev.y;
        const nextDx = next.x - curr.x;
        const nextDy = next.y - curr.y;
        const a1 = Math.atan2(prevDy, prevDx);
        const a2 = Math.atan2(nextDy, nextDx);
        let da = Math.abs(a2 - a1);
        if (da > Math.PI) da = Math.PI * 2 - da;

        samples.push({ x: curr.x, y: curr.y, tx, ty, nx, ny, curvature: da, dist: totalLen });
    }
    totalLen += Math.hypot(raw[0].x - raw[raw.length - 1].x, raw[0].y - raw[raw.length - 1].y);
    return { samples, totalLen };
}

function sampleAt(samples: SampledPoint[], totalLen: number, s: number): SampledPoint
{
    const wrapped = ((s % totalLen) + totalLen) % totalLen;
    const approxIdx = Math.floor((wrapped / totalLen) * samples.length) % samples.length;
    return samples[approxIdx] || samples[0];
}

function formatMs(ms: number): string
{
    if (!ms || ms <= 0) return '--:--.--';
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const hun = Math.floor((ms % 1000) / 10);
    return `${ String(mins).padStart(2, '0') }:${ String(secs).padStart(2, '0') }.${ String(hun).padStart(2, '0') }`;
}

export const SpeedwayGameView: FC<{}> = () =>
{
    const { setIsSpeedwayPlaying, setIsVisible } = useGameCenter();
    const myUsername = GetSessionDataManager()?.userName || 'Piloto';

    const [ stage, setStage ] = useState<Stage>('garage');
    const [ selectedTrackId, setSelectedTrackId ] = useState<string>('classic');
    const [ selectedCarId, setSelectedCarId ] = useState<string>('c1');
    const [ selectedPaint, setSelectedPaint ] = useState<string>('#dc2626');
    const [ countdown, setCountdown ] = useState<number>(3);
    const [ rematchCountdown, setRematchCountdown ] = useState<number>(15);
    const [ rematchBusy, setRematchBusy ] = useState<boolean>(false);
    const [ rematchError, setRematchError ] = useState<string | null>(null);
    const autoRematchFiredRef = useRef<boolean>(false);

    const [ hud, setHud ] = useState<{
        lap: number;
        pos: number;
        speedPct: number;
        powerup: PowerupType | null;
        raceTimeMs: number;
        bestLapMs: number;
        warning: boolean;
    }>({ lap: 1, pos: 1, speedPct: 0, powerup: null, raceTimeMs: 0, bestLapMs: 0, warning: false });

    const [ standings, setStandings ] = useState<Array<{ name: string; isHuman: boolean; pos: number; timeMs: number; bestLapMs: number; color: string }>>([]);
    const [ finishData, setFinishData ] = useState<{ score: number; reward_credits: number; reward_duckets: number } | null>(null);
    const [ lbTab, setLbTab ] = useState<'week' | 'all' | 'friends'>('week');
    const [ lbEntries, setLbEntries ] = useState<Array<{ username: string; score: number; wins: number; best_lap_ms: number }>>([]);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const keysRef = useRef<{ gas: boolean; left: boolean; right: boolean; usePu: boolean }>({ gas: false, left: false, right: false, usePu: false });
    const raceRef = useRef<{
        racers: Racer[];
        hazards: Hazard[];
        pickups: TrackPickup[];
        nextHazardId: number;
        startTimeMs: number;
        countdownLeft: number;
        powerupsUsed: number;
        finished: boolean;
    } | null>(null);

    const selectedTrack = useMemo(() => TRACKS.find(t => t.id === selectedTrackId) || TRACKS[0], [ selectedTrackId ]);
    const selectedCar = useMemo(() => CARS.find(c => c.id === selectedCarId) || CARS[0], [ selectedCarId ]);

    const loadLeaderboard = useCallback(async (tab: 'week' | 'all' | 'friends') =>
    {
        try
        {
            const res = await fetch(`/api/games/speedway/leaderboard?type=${ tab }`, { credentials: 'include' });
            const json = await res.json();
            if (json?.success && Array.isArray(json.entries)) setLbEntries(json.entries);
        }
        catch {}
    }, []);

    useEffect(() =>
    {
        if (stage === 'garage' || stage === 'results') loadLeaderboard(lbTab);
    }, [ stage, lbTab, loadLeaderboard ]);

    const handleLeave = useCallback(() =>
    {
        setIsSpeedwayPlaying(false);
        setIsVisible(true);
    }, [ setIsSpeedwayPlaying, setIsVisible ]);

    const startRace = useCallback(async () =>
    {
        setRematchBusy(true);
        setRematchError(null);
        try
        {
            const res = await fetch('/api/games/speedway/start', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if (!res.ok || !data.success)
            {
                setRematchError(data.error || 'No se pudo iniciar la carrera.');
                setRematchBusy(false);
                return;
            }
            const botNames = [ 'TurboMax', 'NitroVix', 'RayoPixel' ];
            const botColors = [ '#2563eb', '#16a34a', '#9333ea' ];
            const botCars = [ 'c3', 'c11', 'c13' ];
            const racers: Racer[] = [
                {
                    id: 'human',
                    name: myUsername,
                    isHuman: true,
                    color: selectedPaint,
                    carId: selectedCar.id,
                    lane: 1,
                    laneVisual: 1,
                    s: 0,
                    speed: 0,
                    lap: 1,
                    lapStartMs: 0,
                    bestLapMs: 0,
                    finished: false,
                    finishMs: 0,
                    spinTimer: 0,
                    boostTimer: 0,
                    slowTimer: 0,
                    powerup: null,
                    aiSkill: 1,
                    aiLaneTimer: 0
                },
                ...botNames.map((bname, i) => ({
                    id: `bot_${ i }`,
                    name: bname,
                    isHuman: false,
                    color: botColors[i],
                    carId: botCars[i],
                    lane: i === 0 ? 0 : (i === 1 ? 2 : 3),
                    laneVisual: i === 0 ? 0 : (i === 1 ? 2 : 3),
                    s: -12 * (i + 1),
                    speed: 0,
                    lap: 1,
                    lapStartMs: 0,
                    bestLapMs: 0,
                    finished: false,
                    finishMs: 0,
                    spinTimer: 0,
                    boostTimer: 0,
                    slowTimer: 0,
                    powerup: null,
                    aiSkill: 0.86 + i * 0.055,
                    aiLaneTimer: 1.5 + i
                }))
            ];

            const puTypes: PowerupType[] = [ 'boost', 'glue', 'mine', 'missile' ];
            const pickups: TrackPickup[] = [ 0.2, 0.45, 0.68, 0.88 ].map((frac, idx) => ({
                s: frac,
                lane: idx % 4,
                type: puTypes[idx % puTypes.length],
                cooldown: 0
            }));

            raceRef.current = {
                racers,
                hazards: [],
                pickups,
                nextHazardId: 1,
                startTimeMs: 0,
                countdownLeft: 3.0,
                powerupsUsed: 0,
                finished: false
            };
            setFinishData(null);
            setCountdown(3);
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
    }, [ myUsername, selectedPaint, selectedCar.id ]);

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

    // Keyboard controls
    useEffect(() =>
    {
        if (stage !== 'racing') return;
        const onDown = (e: KeyboardEvent) =>
        {
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')
            {
                e.preventDefault();
                keysRef.current.gas = true;
            }
            if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyQ')
            {
                e.preventDefault();
                keysRef.current.left = true;
            }
            if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'KeyE')
            {
                e.preventDefault();
                keysRef.current.right = true;
            }
            if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight')
            {
                e.preventDefault();
                keysRef.current.usePu = true;
            }
        };
        const onUp = (e: KeyboardEvent) =>
        {
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keysRef.current.gas = false;
        };
        window.addEventListener('keydown', onDown);
        window.addEventListener('keyup', onUp);
        return () =>
        {
            window.removeEventListener('keydown', onDown);
            window.removeEventListener('keyup', onUp);
            keysRef.current = { gas: false, left: false, right: false, usePu: false };
        };
    }, [ stage ]);

    // Main Canvas Race Loop
    useEffect(() =>
    {
        if (stage !== 'racing') return;
        const canvas = canvasRef.current;
        const race = raceRef.current;
        if (!canvas || !race) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const W = 900;
        const H = 560;
        canvas.width = W;
        canvas.height = H;

        const { samples, totalLen } = buildSpline(selectedTrack.points, W, H);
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

        // Decorative props positioned safely outside track centerline
        const props: Array<{ x: number; y: number; im: HTMLImageElement }> = [];
        for (let i = 0; i < 18; i++)
        {
            const px = 40 + ((i * 197) % (W - 80));
            const py = 40 + ((i * 131) % (H - 80));
            const tooClose = samples.some(sp => Math.hypot(sp.x - px, sp.y - py) < 62);
            if (!tooClose)
            {
                props.push({ x: px, y: py, im: i % 3 === 0 ? barrelIm : (selectedTrack.id === 'arctic' ? pineIm : tree1Im) });
            }
        }

        let raf = 0;
        let lastTs = performance.now();
        let hudAcc = 0;
        const maxSpeedBase = 290 * selectedCar.topSpeed;
        const gripMul = (selectedTrack.id === 'arctic' ? 0.86 : 1.0) * selectedCar.grip;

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
                timeMs: r.finished ? r.finishMs : Math.round(nowMs + (TOTAL_LAPS * totalLen - r.s) * 4),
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

        const tick = (now: number) =>
        {
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
            lastTs = now;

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
                const elapsedMs = now - race.startTimeMs;

                // Update pickups & hazards
                for (const pk of race.pickups)
                {
                    if (pk.cooldown > 0) pk.cooldown = Math.max(0, pk.cooldown - dt);
                }
                for (let i = race.hazards.length - 1; i >= 0; i--)
                {
                    race.hazards[i].life -= dt;
                    if (race.hazards[i].life <= 0) race.hazards.splice(i, 1);
                }

                for (const r of race.racers)
                {
                    if (r.finished) continue;
                    if (r.spinTimer > 0) r.spinTimer = Math.max(0, r.spinTimer - dt);
                    if (r.boostTimer > 0) r.boostTimer = Math.max(0, r.boostTimer - dt);
                    if (r.slowTimer > 0) r.slowTimer = Math.max(0, r.slowTimer - dt);

                    const pt = sampleAt(samples, totalLen, r.s);
                    const aheadPt = sampleAt(samples, totalLen, r.s + 46);
                    const curv = Math.max(pt.curvature, aheadPt.curvature * 0.85);
                    const safeSpeed = Math.max(135, (315 - curv * 950) * gripMul);

                    let gas = false;
                    if (r.isHuman)
                    {
                        gas = keysRef.current.gas;
                        if (keysRef.current.left)
                        {
                            r.lane = Math.max(0, r.lane - 1);
                            keysRef.current.left = false;
                        }
                        if (keysRef.current.right)
                        {
                            r.lane = Math.min(3, r.lane + 1);
                            keysRef.current.right = false;
                        }
                        if (keysRef.current.usePu && r.powerup)
                        {
                            keysRef.current.usePu = false;
                            const pu = r.powerup;
                            r.powerup = null;
                            race.powerupsUsed++;
                            if (pu === 'boost')
                            {
                                r.boostTimer = 2.6;
                            }
                            else if (pu === 'glue' || pu === 'mine')
                            {
                                race.hazards.push({
                                    id: race.nextHazardId++,
                                    type: pu,
                                    s: ((r.s - 24) % totalLen + totalLen) % totalLen,
                                    lane: r.lane,
                                    ownerId: r.id,
                                    life: 16
                                });
                            }
                            else if (pu === 'missile')
                            {
                                // Slows nearest rival ahead
                                const ahead = race.racers
                                    .filter(o => o.id !== r.id && !o.finished && o.s > r.s)
                                    .sort((a, b) => a.s - b.s)[0];
                                if (ahead)
                                {
                                    ahead.spinTimer = Math.max(ahead.spinTimer, 1.3);
                                    ahead.speed *= 0.35;
                                }
                            }
                        }
                    }
                    else
                    {
                        // Competitive AI throttle & lane switching
                        gas = r.speed < safeSpeed * r.aiSkill;
                        r.aiLaneTimer -= dt;
                        if (r.aiLaneTimer <= 0)
                        {
                            r.aiLaneTimer = 1.6 + Math.random() * 2.2;
                            r.lane = Math.floor(Math.random() * 4);
                        }
                        if (r.powerup === 'boost' && curv < 0.08)
                        {
                            r.powerup = null;
                            r.boostTimer = 2.0;
                        }
                    }

                    const top = maxSpeedBase * (r.isHuman ? 1 : r.aiSkill) * (r.boostTimer > 0 ? 1.32 : 1) * (r.slowTimer > 0 ? 0.52 : 1);
                    if (r.spinTimer > 0)
                    {
                        r.speed = Math.max(0, r.speed - 280 * dt);
                    }
                    else if (gas)
                    {
                        r.speed = Math.min(top, r.speed + 235 * dt);
                    }
                    else
                    {
                        r.speed = Math.max(0, r.speed - 190 * dt);
                    }

                    // Derailment / spin-out if taking sharp curve too fast without easing throttle
                    if (r.spinTimer <= 0 && r.boostTimer <= 0 && curv > 0.145 && r.speed > safeSpeed * 1.18)
                    {
                        r.spinTimer = 1.15;
                        r.speed *= 0.35;
                    }

                    const prevLapIdx = Math.floor(Math.max(0, r.s) / totalLen);
                    r.s += r.speed * dt;
                    r.laneVisual += (r.lane - r.laneVisual) * Math.min(1, dt * 10);
                    const nextLapIdx = Math.floor(Math.max(0, r.s) / totalLen);

                    if (nextLapIdx > prevLapIdx)
                    {
                        const lapMs = Math.round(now - r.lapStartMs);
                        if (lapMs > 2000 && (r.bestLapMs === 0 || lapMs < r.bestLapMs)) r.bestLapMs = lapMs;
                        r.lapStartMs = now;
                        r.lap = nextLapIdx + 1;
                        if (nextLapIdx >= TOTAL_LAPS)
                        {
                            r.finished = true;
                            r.finishMs = Math.round(elapsedMs);
                            if (r.isHuman)
                            {
                                finishRace();
                                return;
                            }
                        }
                    }

                    // Check pickup collision
                    const wrapS = ((r.s % totalLen) + totalLen) % totalLen;
                    for (const pk of race.pickups)
                    {
                        if (pk.cooldown > 0) continue;
                        const pkS = pk.s * totalLen;
                        if (Math.abs(wrapS - pkS) < 22 && Math.round(r.laneVisual) === pk.lane)
                        {
                            r.powerup = pk.type;
                            pk.cooldown = 7.5;
                        }
                    }

                    // Check hazard collision
                    for (let hi = race.hazards.length - 1; hi >= 0; hi--)
                    {
                        const hz = race.hazards[hi];
                        if (hz.ownerId === r.id) continue;
                        if (Math.abs(wrapS - hz.s) < 20 && Math.round(r.laneVisual) === hz.lane)
                        {
                            if (hz.type === 'mine')
                            {
                                r.spinTimer = 1.4;
                                r.speed *= 0.25;
                            }
                            else
                            {
                                r.slowTimer = 2.4;
                            }
                            race.hazards.splice(hi, 1);
                        }
                    }
                }

                // Sync React HUD at ~10Hz
                hudAcc += dt;
                if (hudAcc >= 0.1)
                {
                    hudAcc = 0;
                    const me = race.racers[0];
                    const ordered = [ ...race.racers ].sort((a, b) => b.s - a.s);
                    const pos = ordered.findIndex(r => r.isHuman) + 1;
                    const aheadPt = sampleAt(samples, totalLen, me.s + 52);
                    setHud({
                        lap: Math.min(TOTAL_LAPS, me.lap),
                        pos,
                        speedPct: Math.min(100, Math.round((me.speed / (maxSpeedBase * 1.25)) * 100)),
                        powerup: me.powerup,
                        raceTimeMs: Math.round(elapsedMs),
                        bestLapMs: me.bestLapMs,
                        warning: aheadPt.curvature > 0.14 && me.speed > 190
                    });
                }
            }

            // DRAW FRAME
            ctx.fillStyle = selectedTrack.groundFallback;
            ctx.fillRect(0, 0, W, H);
            if (groundIm.complete && groundIm.naturalWidth > 0)
            {
                const pat = ctx.createPattern(groundIm, 'repeat');
                if (pat)
                {
                    ctx.fillStyle = pat;
                    ctx.fillRect(0, 0, W, H);
                }
            }

            // Draw roadside props
            ctx.imageSmoothingEnabled = false;
            for (const pr of props)
            {
                if (pr.im.complete && pr.im.naturalWidth > 0)
                {
                    ctx.drawImage(pr.im, pr.x - pr.im.naturalWidth / 2, pr.y - pr.im.naturalHeight / 2);
                }
            }

            // Track outer shadow + red/white curb + asphalt + 4 slot rails
            const drawPath = () =>
            {
                ctx.beginPath();
                samples.forEach((sp, i) => (i === 0 ? ctx.moveTo(sp.x, sp.y) : ctx.lineTo(sp.x, sp.y)));
                ctx.closePath();
            };

            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            drawPath();
            ctx.strokeStyle = 'rgba(0,0,0,0.45)';
            ctx.lineWidth = 64;
            ctx.stroke();

            drawPath();
            ctx.strokeStyle = selectedTrack.curbB;
            ctx.lineWidth = 58;
            ctx.stroke();

            drawPath();
            ctx.setLineDash([ 14, 14 ]);
            ctx.strokeStyle = selectedTrack.curbA;
            ctx.lineWidth = 58;
            ctx.stroke();
            ctx.setLineDash([]);

            drawPath();
            ctx.strokeStyle = selectedTrack.trackColor;
            ctx.lineWidth = 48;
            ctx.stroke();

            // 4 slot-car metallic guide rails
            for (const off of LANE_OFFSETS)
            {
                ctx.beginPath();
                samples.forEach((sp, i) =>
                {
                    const lx = sp.x + sp.nx * off;
                    const ly = sp.y + sp.ny * off;
                    if (i === 0) ctx.moveTo(lx, ly);
                    else ctx.lineTo(lx, ly);
                });
                ctx.closePath();
                ctx.strokeStyle = 'rgba(255,255,255,0.22)';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }

            // Start / Finish checkered line
            const sf = samples[0];
            ctx.save();
            ctx.translate(sf.x, sf.y);
            ctx.rotate(Math.atan2(sf.ty, sf.tx));
            for (let row = 0; row < 2; row++)
            {
                for (let col = -4; col < 4; col++)
                {
                    ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
                    ctx.fillRect(row * 6 - 6, col * 6, 6, 6);
                }
            }
            ctx.restore();

            // Pickups
            for (const pk of race.pickups)
            {
                if (pk.cooldown > 0) continue;
                const sp = sampleAt(samples, totalLen, pk.s * totalLen);
                const off = LANE_OFFSETS[pk.lane];
                const px = sp.x + sp.nx * off;
                const py = sp.y + sp.ny * off;
                const im = puImgs[pk.type];
                if (im.complete && im.naturalWidth > 0)
                {
                    ctx.drawImage(im, px - 13, py - 13, 26, 26);
                }
            }

            // Hazards
            for (const hz of race.hazards)
            {
                const sp = sampleAt(samples, totalLen, hz.s);
                const off = LANE_OFFSETS[hz.lane];
                const px = sp.x + sp.nx * off;
                const py = sp.y + sp.ny * off;
                const im = hz.type === 'mine' ? fxMineIm : fxGlueIm;
                if (im.complete && im.naturalWidth > 0)
                {
                    ctx.drawImage(im, px - 13, py - 13, 26, 26);
                }
            }

            // Racers (crisp top-down pixel race cars with spoiler, windshield, wheels & name tag)
            for (const r of race.racers)
            {
                const sp = sampleAt(samples, totalLen, r.s);
                const off = LANE_OFFSETS[0] + (r.laneVisual / 3) * (LANE_OFFSETS[3] - LANE_OFFSETS[0]);
                const rx = sp.x + sp.nx * off;
                const ry = sp.y + sp.ny * off;
                const angle = Math.atan2(sp.ty, sp.tx) + (r.spinTimer > 0 ? r.spinTimer * 14 : 0);

                ctx.save();
                ctx.translate(rx, ry);
                ctx.rotate(angle);
                // Shadow
                ctx.fillStyle = 'rgba(0,0,0,0.45)';
                ctx.fillRect(-11, -6, 24, 15);
                // Wheels
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(-9, -8, 6, 3);
                ctx.fillRect(4, -8, 6, 3);
                ctx.fillRect(-9, 5, 6, 3);
                ctx.fillRect(4, 5, 6, 3);
                // Chassis
                ctx.fillStyle = r.color;
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(-12, -6, 24, 12, 3);
                ctx.fill();
                ctx.stroke();
                // Cockpit windshield
                ctx.fillStyle = '#bae6fd';
                ctx.fillRect(-2, -4, 7, 8);
                // Racing stripe & boost flame
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(-10, -1, 7, 2);
                if (r.boostTimer > 0)
                {
                    ctx.fillStyle = '#facc15';
                    ctx.beginPath();
                    ctx.moveTo(-12, -3);
                    ctx.lineTo(-22 - Math.random() * 8, 0);
                    ctx.lineTo(-12, 3);
                    ctx.closePath();
                    ctx.fill();
                }
                ctx.restore();

                // Name tag above car
                ctx.save();
                ctx.font = r.isHuman ? 'bold 11px Ubuntu, sans-serif' : '10px Ubuntu, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#000000';
                ctx.fillText(r.name, rx + 1, ry - 13);
                ctx.fillStyle = r.isHuman ? '#fde047' : '#ffffff';
                ctx.fillText(r.name, rx, ry - 14);
                ctx.restore();
            }

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [ stage, selectedTrack, selectedCar ]);

    return (
        <div
            className="speedway-game-root"
            style={ { backgroundImage: stage === 'garage' ? `linear-gradient(180deg, rgba(11,22,40,0.72) 0%, rgba(7,15,28,0.88) 100%), url(${ speedwayCockpitImg })` : undefined } }
        >
            <div className="sw-topbar">
                <div className="sw-brand">
                    <img src={ slotcarLogoImg } alt="Habbten Speedway" className="sw-logo-small" />
                </div>
                { stage === 'racing' && (
                    <div className="sw-live-hud">
                        <span className="sw-pill">Pos: <b>{ hud.pos }° / 4</b></span>
                        <span className="sw-pill">Vuelta: <b>{ hud.lap } / { TOTAL_LAPS }</b></span>
                        <span className="sw-pill">Tiempo: <b>{ formatMs(hud.raceTimeMs) }</b></span>
                        { hud.warning && <span className="sw-pill sw-pill-warn">¡CURVA! SUELTA GAS</span> }
                        <span className="sw-pill">
                            Poder (F): <b>{ hud.powerup ? hud.powerup.toUpperCase() : 'Ninguno' }</b>
                        </span>
                    </div>
                ) }
                <button type="button" className="sw-leave-btn" onClick={ handleLeave }>
                    ✕ Salir al Game Center
                </button>
            </div>

            { stage === 'garage' && (
                <div className="sw-garage-wrap">
                    <div className="sw-grandstand-hero" style={ { backgroundImage: `url(${ speedwayGrandstandImg })` } }>
                        <div className="sw-grandstand-scrim">
                            <img src={ slotcarLogoImg } alt="Habbten Speedway" className="sw-hero-logo" />
                            <div className="sw-hero-copy">
                                <div className="sw-hero-tag">CIRCUITO OFICIAL SLOT-CAR</div>
                                <div className="sw-hero-sub">Acelera en las rectas, dosifica en las curvas y usa los potenciadores para ganar.</div>
                            </div>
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

                            <div className="sw-panel-title mt-2">2. Tu vehículo y pintura en spray</div>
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
                                <span className="sw-paint-label">Pintura:</span>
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
                                    <b>Controles:</b> <code>Espacio</code> / <code>W</code> / <code>↑</code> Acelerar (suelta en curvas) · <code>A</code>/<code>D</code> o <code>←</code>/<code>→</code> Carril · <code>F</code>/<code>Shift</code> Poder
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
                <div className="sw-race-stage">
                    <div className="sw-canvas-wrap">
                        <canvas ref={ canvasRef } className="sw-canvas" />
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
                        <div className="sw-speedo-box">
                            <img src={ speedGaugeImg } alt="Velocímetro" className="sw-speedo-img" />
                            <div className="sw-speedo-bar">
                                <div className="sw-speedo-fill" style={ { width: `${ hud.speedPct }%` } } />
                            </div>
                            <span className="sw-speedo-text">{ Math.round(hud.speedPct * 2.4) } km/h</span>
                        </div>
                        <div className="sw-touch-controls">
                            <button type="button" onMouseDown={ () => { keysRef.current.left = true; } }>◀ Carril</button>
                            <button
                                type="button"
                                className="sw-gas-btn"
                                onMouseDown={ () => { keysRef.current.gas = true; } }
                                onMouseUp={ () => { keysRef.current.gas = false; } }
                                onMouseLeave={ () => { keysRef.current.gas = false; } }
                                onTouchStart={ () => { keysRef.current.gas = true; } }
                                onTouchEnd={ () => { keysRef.current.gas = false; } }
                            >
                                ACELERAR
                            </button>
                            <button type="button" onMouseDown={ () => { keysRef.current.right = true; } }>Carril ▶</button>
                            <button type="button" disabled={ !hud.powerup } onClick={ () => { keysRef.current.usePu = true; } }>
                                Poder
                            </button>
                        </div>
                    </div>
                </div>
            ) }

            { stage === 'results' && (
                <div className="sw-results-shell">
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
