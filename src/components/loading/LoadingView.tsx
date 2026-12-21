import { FC, useEffect, useRef } from 'react';
import habbten2006Logo from '@/assets/images/loading/habbten_2006_loader_logo.png';
import habbtenWinterLogo from '@/assets/images/loading/habbten-winter-logo.gif';
import { Base, Column, LayoutProgressBar, Text } from '../../common';
import { useEraTheme } from '../../hooks/era/useEraTheme';
import { isRoleplayMode } from '../roleplay/RoleplayService';

const WinterPixelSnowCanvas: FC = () =>
{
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() =>
    {
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        const PIXEL_SCALE = 2;
        let width = 0;
        let height = 0;
        let rafId = 0;
        let lastTime = performance.now();

        type Flake = {
            x: number;
            y: number;
            kind: 0 | 1 | 2; // 0: 1x1, 1: 2x2, 2: 3x3 cross
            speed: number;
            drift: number;
            phase: number;
            color: string;
        };

        const COLORS = [ '#ffffff', '#e2f5ff', '#bde6ff' ];
        let flakes: Flake[] = [];

        const resize = () =>
        {
            width = Math.max(1, Math.floor(window.innerWidth / PIXEL_SCALE));
            height = Math.max(1, Math.floor(window.innerHeight / PIXEL_SCALE));
            canvas.width = width;
            canvas.height = height;
            ctx.imageSmoothingEnabled = false;

            const targetCount = Math.max(45, Math.min(140, Math.floor((width * height) / 3600)));
            flakes = Array.from({ length: targetCount }, (_, i) =>
            {
                const r = Math.random();
                const kind: 0 | 1 | 2 = r < 0.58 ? 0 : (r < 0.86 ? 1 : 2);
                const speed = kind === 0 ? (10 + Math.random() * 10) : (kind === 1 ? (16 + Math.random() * 12) : (22 + Math.random() * 14));
                return {
                    x: Math.random() * width,
                    y: Math.random() * height,
                    kind,
                    speed,
                    drift: 3 + Math.random() * 6,
                    phase: (i * 1.37) + Math.random() * Math.PI * 2,
                    color: COLORS[kind === 2 ? 0 : Math.floor(Math.random() * COLORS.length)]
                };
            });
        };

        resize();
        window.addEventListener('resize', resize);

        const render = (now: number) =>
        {
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
            lastTime = now;

            ctx.clearRect(0, 0, width, height);

            for(let i = 0; i < flakes.length; i++)
            {
                const fl = flakes[i];
                fl.y += fl.speed * dt;
                fl.phase += dt * 0.9;
                const drawX = Math.floor(fl.x + Math.sin(fl.phase) * fl.drift);
                const drawY = Math.floor(fl.y);

                if(fl.y > height + 4)
                {
                    fl.y = -4;
                    fl.x = Math.random() * width;
                }

                ctx.fillStyle = fl.color;
                if(fl.kind === 0)
                {
                    ctx.fillRect(drawX, drawY, 1, 1);
                }
                else if(fl.kind === 1)
                {
                    ctx.fillRect(drawX, drawY, 2, 2);
                }
                else
                {
                    ctx.fillRect(drawX + 1, drawY, 1, 3);
                    ctx.fillRect(drawX, drawY + 1, 3, 1);
                }
            }

            rafId = window.requestAnimationFrame(render);
        };

        rafId = window.requestAnimationFrame(render);

        return () =>
        {
            window.removeEventListener('resize', resize);
            if(rafId) window.cancelAnimationFrame(rafId);
        };
    }, []);

    return <canvas ref={ canvasRef } className="winter-snow-canvas" aria-hidden="true" />;
};

interface LoadingViewProps
{
    isError: boolean;
    message: string;
    percent: number;
}

export const LoadingView: FC<LoadingViewProps> = props =>
{
    const { isError = false, message = '', percent = 0 } = props;
    const { currentEra } = useEraTheme();
    const isRpClient = isRoleplayMode();
    const isNativeApp = typeof window !== 'undefined' && (typeof (window as any).HabbtenNative !== 'undefined' || /HabbtenMobileApp/i.test(navigator.userAgent || ''));
    const isShockwave2006 = !isError && !isRpClient && currentEra === 'shockwave2006';
    const now = new Date();
    const calMonth = now.getMonth() + 1;
    const calDay = now.getDate();
    const isWinterSeason = !isError && !isShockwave2006 && (calMonth === 12 || (calMonth === 1 && calDay <= 7));
    const clampedPercent = Math.max(0, Math.min(100, percent));
    const secondaryPercent = Math.max(12, Math.min(100, Math.round(clampedPercent * 0.72 + 28)));

    const goBackHome = () =>
    {
        try
        {
            if(isNativeApp && typeof (window as any).HabbtenNative?.returnToAccountPicker === 'function')
            {
                (window as any).HabbtenNative.returnToAccountPicker();
                return;
            }
            const target = isNativeApp ? '/app' : '/rp';
            if(window.top && window.top !== window) window.top.location.href = target;
            else window.location.href = target;
        }
        catch (_)
        {
            window.location.href = isNativeApp ? '/app' : '/rp';
        }
    };

    const reload = (event?: any) =>
    {
        if(event)
        {
            event.preventDefault();
            event.stopPropagation();
        }

        if (window.parent && window.parent !== window) {
            window.parent.location.reload();
        } else {
            window.location.reload();
        }
    };
    
    if(isRpClient && isError)
    {
        return (
            <div className="rp-disconnect-overlay" onClick={ (e) => e.stopPropagation() }>
                <div className="rp-disconnect-modal">
                    <div className="rp-disconnect-header">
                        <span>Desconexión</span>
                    </div>
                    <div className="rp-disconnect-body">
                        <div className="rp-disconnect-title">Se perdió la conexión con Habbten RP</div>
                        <p className="rp-disconnect-text">
                            { message || 'Tu sesión ha finalizado o la conexión con el servidor fue cerrada.' }
                        </p>
                        <div className="rp-disconnect-actions">
                            <button type="button" className="rp-dc-btn is-primary" onClick={ reload }>
                                Reconectar
                            </button>
                            <button type="button" className="rp-dc-btn is-secondary" onClick={ goBackHome }>
                                { isNativeApp ? 'Volver al inicio' : 'Volver a Habbten RP' }
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={ `nitro-loading ${ isError ? 'is-error' : '' } ${ isShockwave2006 ? 'is-shockwave-2006' : '' } ${ isWinterSeason ? 'is-winter-season' : '' }` }>
            { isError ?
                <div className="nitro-alert-backdrop d-flex align-items-center justify-content-center" onClick={ (e) => e.stopPropagation() }>
                    <div className="nitro-card nitro-alert nitro-disconnect-card no-resize rounded shadow" data-skin-2012="illumina-light" style={{ width: 380, maxWidth: '90vw', position: 'relative', zIndex: 1000001, pointerEvents: 'auto' }}>
                        <div className="drag-handler container-fluid nitro-card-header d-flex align-items-center justify-content-center">
                            <div className="nitro-card-header-inner d-flex align-items-center justify-content-center w-100">
                                <span className="disconnect-status-dot" aria-hidden="true" />
                                <span className="nitro-card-header-text">Desconexión</span>
                            </div>
                        </div>
                        <div className="nitro-card-content text-black p-3 text-center d-flex flex-column align-items-center justify-content-between">
                            <div className="disconnect-body-row w-100">
                                <div className="disconnect-frank-box" aria-hidden="true">
                                    <div className="disconnect-frank-sprite" />
                                    <span className="disconnect-offline-badge">
                                        <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                                            <path d="M2 2L14 14M6.5 6.5L4.5 8.5C3.4 9.6 3.4 11.4 4.5 12.5C5.6 13.6 7.4 13.6 8.5 12.5L9.5 11.5M9.5 9.5L11.5 7.5C12.6 6.4 12.6 4.6 11.5 3.5C10.4 2.4 8.6 2.4 7.5 3.5L6.5 4.5" stroke="#f87171" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                </div>
                                <div className="disconnect-copy">
                                    <span className="disconnect-eyebrow">Conexión interrumpida</span>
                                    <div className="fs-5 fw-bold text-black mb-3 text-center w-100 disconnect-message">
                                        { message || 'Tu sesión ha finalizado o la conexión fue cerrada.' }
                                    </div>
                                    <div className="disconnect-hint">
                                        Vuelve a conectarte para regresar al hotel al instante.
                                    </div>
                                </div>
                            </div>
                            <div className="disconnect-actions w-100">
                                <button
                                    type="button"
                                    className="btn nitro-reconnect-btn w-100 fw-bold py-2 mt-2"
                                    style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                                    onClick={ reload }
                                >
                                    <svg className="disconnect-btn-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M21 12a9 9 0 1 1-2.64-6.36" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                                        <path d="M21 3v6h-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <span>Reconectar al Hotel</span>
                                </button>
                                { isNativeApp && (
                                    <button
                                        type="button"
                                        className="btn btn-dark w-100 fw-bold py-2 mt-2"
                                        style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                                        onClick={ goBackHome }
                                    >
                                        Volver al inicio
                                    </button>
                                ) }
                            </div>
                        </div>
                    </div>
                </div>
                : isShockwave2006 ?
                <div className="shockwave-2006-loader">
                    <div className="shockwave-2006-loader-box">
                        <img src={ habbten2006Logo } alt="HABBTEN" className="shockwave-2006-logo" />
                        <div className="shockwave-2006-status">
                            { clampedPercent >= 95 ? 'Entrando al hotel...' : 'Preparando el hotel...' }
                        </div>
                        <div className="shockwave-2006-bar">
                            <div className="shockwave-2006-bar-fill primary" style={{ width: `${ clampedPercent }%` }} />
                        </div>
                        <div className="shockwave-2006-bar">
                            <div className="shockwave-2006-bar-fill secondary" style={{ width: `${ secondaryPercent }%` }} />
                        </div>
                    </div>
                </div>
                :
                <Column fullHeight className="container h-100">
                    { isWinterSeason && (
                        <>
                            <div className="winter-bg" aria-hidden="true" />
                            <WinterPixelSnowCanvas />
                        </>
                    ) }
                    <Column fullHeight alignItems="center" justifyContent="end" className={ isWinterSeason ? 'winter-content' : '' }>
                        { isWinterSeason ? (
                            <div className="winter-logo-wrap">
                                <img src={ habbtenWinterLogo } alt="Habbten" className="winter-habbten-logo" />
                            </div>
                        ) : (
                            <Base className="connecting-duck" />
                        ) }
                        <Column size={ 6 } className={ `text-center py-4 ${ isWinterSeason ? 'winter-progress-wrap' : '' }` }>
                            <Text fontSize={ 4 } variant="white" className="text-shadow">{ percent.toFixed() }%</Text>
                            <LayoutProgressBar progress={ percent } className="mt-2 large" />
                        </Column>
                    </Column>
                </Column>
            }
        </div>
    );
}
