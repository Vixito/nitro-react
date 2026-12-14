import { AvatarAction } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaCamera, FaClock, FaHome, FaTimes, FaUsers } from 'react-icons/fa';
import { LayoutAvatarImageView } from '../../common';
import './HabbtenWrappedView.scss';

interface WrappedTopFriend
{
    username: string;
    look: string;
    messagesCount: number;
    source: 'console' | 'friends';
}

interface WrappedTopRoom
{
    name: string;
    visits: number;
}

interface WrappedStats
{
    badgesCount: number;
    onlineHours: number;
    maxStreak: number;
    friendsTotal: number;
    friendsThisYear: number;
    messagesThisYear: number;
    consoleMessagesThisYear?: number;
    photosCount?: number;
    respectsReceived: number;
    respectsGiven: number;
    roomsCreated: number;
    roomsVisited?: number;
    topVisitedRooms?: WrappedTopRoom[];
    topRoomName: string | null;
    topRoomScore: number;
    furniOwned: number;
    achievementScore: number;
    archetype: string;
    archetypeDesc?: string;
    topFriend: WrappedTopFriend | null;
}

interface WrappedResponse
{
    success: boolean;
    year: number;
    shortYear: string;
    launchDate: string;
    isSeasonActive: boolean;
    isPreview: boolean;
    canView: boolean;
    user?: {
        username: string;
        look: string;
    };
    stats?: WrappedStats;
}

type SlideKind = 'intro' | 'metric' | 'rooms' | 'messages' | 'friend' | 'grid' | 'personality';

interface StorySlide
{
    id: string;
    kind: SlideKind;
    themeClass: string;
    blobVariant: number;
    kicker: string;
    metricNumber?: number;
    metricText?: string;
    subtitle?: string;
    caption?: string;
    breakdown?: { value: number; label: string }[];
    topRooms?: WrappedTopRoom[];
    gridItems?: { value: number; label: string }[];
    avatarLook?: string;
    secondAvatarLook?: string | null;
    archetypeDesc?: string;
}

const STORY_DURATION_MS = 5800;

const AnimatedCounter: FC<{ target: number; triggerKey: string; suffix?: string }> = ({ target, triggerKey, suffix = '' }) =>
{
    const [ display, setDisplay ] = useState<number>(0);

    useEffect(() =>
    {
        if(!Number.isFinite(target) || target <= 0)
        {
            setDisplay(0);
            return;
        }

        let rafId = 0;
        const duration = Math.min(720, Math.max(380, 320 + target * 3));
        const start = performance.now();

        const step = (now: number) =>
        {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(target * eased));
            if(progress < 1) rafId = requestAnimationFrame(step);
        };

        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [ target, triggerKey ]);

    return <>{ display.toLocaleString('es-ES') }{ suffix }</>;
};

export const HabbtenWrappedView: FC<{}> = () =>
{
    const [ data, setData ] = useState<WrappedResponse | null>(null);
    const [ isOpen, setIsOpen ] = useState<boolean>(false);
    const [ isClosingModal, setIsClosingModal ] = useState<boolean>(false);
    const [ hasViewed, setHasViewed ] = useState<boolean>(false);
    const [ slideIndex, setSlideIndex ] = useState<number>(0);
    const [ isPaused, setIsPaused ] = useState<boolean>(false);
    const [ progressKey, setProgressKey ] = useState<number>(0);
    const timerRef = useRef<number | null>(null);
    const closeTimerRef = useRef<number | null>(null);

    useEffect(() =>
    {
        let mounted = true;
        fetch('/api/client/wrapped', { credentials: 'include' })
            .then(r => r.ok ? r.json() : null)
            .then((json: WrappedResponse | null) =>
            {
                if(!mounted || !json || !json.success || !json.canView || !json.stats) return;
                setData(json);
                const seenKey = `habbten_wrapped_seen_${ json.year }`;
                setHasViewed(localStorage.getItem(seenKey) === '1');
            })
            .catch(() => {});

        return () => { mounted = false; };
    }, []);

    const closeWrapped = useCallback(() =>
    {
        if(isClosingModal) return;
        setIsClosingModal(true);
        if(closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = window.setTimeout(() =>
        {
            setIsOpen(false);
            setIsClosingModal(false);
        }, 220);
    }, [ isClosingModal ]);

    const slides: StorySlide[] = useMemo(() =>
    {
        if(!data || !data.stats || !data.user) return [];
        const s = data.stats;
        const yr = data.year;
        const consoleMsgs = Number(s.consoleMessagesThisYear || 0);
        const roomMsgs = Number(s.messagesThisYear || 0);
        const totalMsgs = consoleMsgs + roomMsgs;
        const roomsVisited = Number(s.roomsVisited || s.roomsCreated || 0);
        const photosCount = Number(s.photosCount || 0);
        const topRoomsList: WrappedTopRoom[] = (s.topVisitedRooms && s.topVisitedRooms.length > 0)
            ? s.topVisitedRooms
            : (s.topRoomName ? [ { name: s.topRoomName, visits: s.topRoomScore || 1 } ] : []);

        return [
            {
                id: 'intro',
                kind: 'intro',
                themeClass: 'theme-carbon-green',
                blobVariant: 0,
                kicker: 'HABBTEN WRAPPED',
                metricText: String(yr),
                subtitle: `Hola, ${ data.user.username }`,
                caption: 'Ha sido un año movidito en el hotel. ¿Lo repasamos?',
                avatarLook: data.user.look
            },
            {
                id: 'hours',
                kind: 'metric',
                themeClass: 'theme-lime-purple',
                blobVariant: 1,
                kicker: 'ESTE AÑO PASASTE',
                metricNumber: s.onlineHours,
                subtitle: s.onlineHours === 1 ? 'hora en salas' : 'horas en salas',
                caption: s.maxStreak > 1
                    ? `Unas cuantas tardes bien aprovechadas, con racha de ${ s.maxStreak } días.`
                    : 'Unas cuantas tardes bien aprovechadas.'
            },
            {
                id: 'rooms',
                kind: 'rooms',
                themeClass: 'theme-coral-yellow',
                blobVariant: 2,
                kicker: 'VISITASTE',
                metricNumber: roomsVisited,
                subtitle: roomsVisited === 1 ? 'sala distinta' : 'salas distintas',
                caption: topRoomsList.length > 0 ? 'Pero a estas siempre volvías:' : 'El hotel entero te espera por explorar.',
                topRooms: topRoomsList
            },
            {
                id: 'messages',
                kind: 'messages',
                themeClass: 'theme-cobalt-pink',
                blobVariant: 3,
                kicker: 'TUVISTE COSAS QUE CONTAR',
                metricNumber: totalMsgs,
                subtitle: totalMsgs === 1 ? 'mensaje enviado' : 'mensajes enviados',
                breakdown: [
                    { value: consoleMsgs, label: 'por consola' },
                    { value: roomMsgs, label: 'en salas' }
                ]
            },
            {
                id: 'friend',
                kind: 'friend',
                themeClass: 'theme-pink-rose',
                blobVariant: 4,
                kicker: 'TU MEJOR AMIGO/A DEL AÑO',
                subtitle: s.topFriend ? s.topFriend.username : 'Tu consola estuvo tranquila',
                caption: s.topFriend
                    ? `Compartieron ${ s.topFriend.messagesCount.toLocaleString('es-ES') } mensajes por consola este ${ yr }.`
                    : 'Este año no hubo mucha charla. ¡Agrega a tus amigos y saluda!',
                avatarLook: data.user.look,
                secondAvatarLook: s.topFriend ? s.topFriend.look : null
            },
            {
                id: 'furni',
                kind: 'metric',
                themeClass: 'theme-gold-coral',
                blobVariant: 5,
                kicker: 'POCO A POCO',
                metricNumber: s.furniOwned,
                subtitle: s.furniOwned === 1 ? 'furni en tu colección' : 'furnis en tu colección',
                caption: 'Tus salas no se iban a amueblar solas.'
            },
            {
                id: 'photos',
                kind: 'metric',
                themeClass: 'theme-carbon-coral',
                blobVariant: 6,
                kicker: 'FOTOS HECHAS',
                metricNumber: photosCount,
                subtitle: photosCount === 0 ? 'Ni una foto...' : (photosCount === 1 ? 'recuerdo capturado' : 'recuerdos capturados'),
                caption: photosCount === 0
                    ? `¿${ yr + 1 } será tu año de paparazzi?`
                    : 'Capturaste los mejores momentos con tu cámara.'
            },
            {
                id: 'badges',
                kind: 'metric',
                themeClass: 'theme-violet-lime',
                blobVariant: 7,
                kicker: 'SUMANDO PLACAS',
                metricNumber: s.badgesCount,
                subtitle: s.badgesCount === 1 ? 'placa recibida' : 'placas recibidas',
                caption: 'Tu perfil brilla un poquito más que el año pasado.'
            },
            {
                id: 'grid',
                kind: 'grid',
                themeClass: 'theme-orange-cream',
                blobVariant: 8,
                kicker: 'Y ESO NO ES TODO',
                subtitle: 'Tu año en cifras',
                gridItems: [
                    { value: s.maxStreak, label: 'días de racha máxima' },
                    { value: s.friendsTotal, label: 'amigos en tu lista' },
                    { value: s.respectsReceived, label: 'respetos recibidos' },
                    { value: s.achievementScore, label: 'puntos de logros' }
                ]
            },
            {
                id: 'personality',
                kind: 'personality',
                themeClass: 'theme-carbon-lime',
                blobVariant: 9,
                kicker: 'TU PERSONALIDAD HABBTEN',
                subtitle: s.archetype,
                archetypeDesc: s.archetypeDesc || 'Siempre dejando huella en el hotel.'
            }
        ];
    }, [ data ]);

    const openWrapped = useCallback(() =>
    {
        if(!data) return;
        if(closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
        setIsClosingModal(false);
        setSlideIndex(0);
        setProgressKey(k => k + 1);
        setIsOpen(true);
        setHasViewed(true);
        try { localStorage.setItem(`habbten_wrapped_seen_${ data.year }`, '1'); } catch {}
    }, [ data ]);

    const goNext = useCallback(() =>
    {
        setSlideIndex(prev =>
        {
            if(prev + 1 >= slides.length)
            {
                closeWrapped();
                return prev;
            }
            setProgressKey(k => k + 1);
            return prev + 1;
        });
    }, [ slides.length, closeWrapped ]);

    const goPrev = useCallback(() =>
    {
        setSlideIndex(prev =>
        {
            const next = Math.max(0, prev - 1);
            setProgressKey(k => k + 1);
            return next;
        });
    }, []);

    useEffect(() =>
    {
        if(!isOpen || isPaused || isClosingModal || slides.length === 0) return;
        if(timerRef.current) window.clearTimeout(timerRef.current);

        timerRef.current = window.setTimeout(() =>
        {
            if(slideIndex + 1 < slides.length)
            {
                setSlideIndex(s => s + 1);
                setProgressKey(k => k + 1);
            }
        }, STORY_DURATION_MS);

        return () =>
        {
            if(timerRef.current) window.clearTimeout(timerRef.current);
        };
    }, [ isOpen, isPaused, isClosingModal, slideIndex, slides.length ]);

    useEffect(() =>
    {
        if(!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) =>
        {
            if(e.key === 'Escape') closeWrapped();
            else if(e.key === 'ArrowRight' || e.key === ' ') goNext();
            else if(e.key === 'ArrowLeft') goPrev();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [ isOpen, closeWrapped, goNext, goPrev ]);

    useEffect(() =>
    {
        return () =>
        {
            if(timerRef.current) window.clearTimeout(timerRef.current);
            if(closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
        };
    }, []);

    if(!data || !data.canView || !data.stats) return null;

    const currentSlide = slides[slideIndex] || slides[0];
    const slideRenderKey = `${ currentSlide.id }-${ progressKey }`;

    const modalPortal = (isOpen && currentSlide && typeof document !== 'undefined')
        ? createPortal(
            <div className={ `habbten-wrapped-backdrop ${ isClosingModal ? 'is-closing' : '' }` } onClick={ closeWrapped }>
                <div
                    className={ `habbten-wrapped-story ${ currentSlide.themeClass } blob-v-${ currentSlide.blobVariant } ${ isPaused ? 'is-paused' : '' } ${ isClosingModal ? 'is-closing' : '' }` }
                    onClick={ e =>
                    {
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        const relX = (e.clientX - rect.left) / rect.width;
                        if(relX < 0.32) goPrev();
                        else goNext();
                    } }
                    onMouseDown={ () => setIsPaused(true) }
                    onMouseUp={ () => setIsPaused(false) }
                    onMouseLeave={ () => setIsPaused(false) }
                >
                    <div className="wrapped-decor-shape shape-top-right" />
                    <div className="wrapped-decor-shape shape-mid-right" />
                    <div className="wrapped-decor-shape shape-bottom-left" />

                    <div className="wrapped-progress-bars">
                        { slides.map((sl, idx) => (
                            <div key={ sl.id } className="wrapped-progress-track">
                                <div
                                    key={ idx === slideIndex ? `${ sl.id }-${ progressKey }` : sl.id }
                                    className={ `wrapped-progress-fill ${ idx < slideIndex ? 'is-done' : '' } ${ idx === slideIndex ? 'is-active' : '' }` }
                                    style={ idx === slideIndex ? { animationDuration: `${ STORY_DURATION_MS }ms` } : undefined }
                                />
                            </div>
                        )) }
                    </div>

                    <button
                        type="button"
                        className="wrapped-close-btn"
                        aria-label="Cerrar"
                        onClick={ e => { e.stopPropagation(); closeWrapped(); } }
                    >
                        <FaTimes />
                    </button>

                    <div key={ slideRenderKey } className={ `wrapped-story-body kind-${ currentSlide.kind }` }>
                        { currentSlide.kind === 'intro' && (
                            <>
                                <div className="wrapped-intro-top">
                                    <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                    <div className="wrapped-year-hero w-rise w-d2">{ currentSlide.metricText }</div>
                                </div>

                                <div className="wrapped-intro-avatar w-avatar-pop">
                                    <div className="wrapped-avatar-frame">
                                        <LayoutAvatarImageView
                                            figure={ currentSlide.avatarLook || '' }
                                            direction={ 2 }
                                            headDirection={ 2 }
                                            gesture={ AvatarAction.GESTURE_SMILE }
                                            expression={ AvatarAction.EXPRESSION_WAVE }
                                        />
                                    </div>
                                </div>

                                <div className="wrapped-intro-bottom">
                                    <div className="wrapped-subtitle w-rise w-d3">{ currentSlide.subtitle }</div>
                                    <div className="wrapped-caption w-rise w-d4">{ currentSlide.caption }</div>
                                </div>
                            </>
                        ) }

                        { currentSlide.kind === 'metric' && (
                            <>
                                <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                <div className="wrapped-metric w-rise w-d2">
                                    <AnimatedCounter target={ currentSlide.metricNumber || 0 } triggerKey={ slideRenderKey } />
                                </div>
                                <div className="wrapped-subtitle w-rise w-d3">{ currentSlide.subtitle }</div>
                                <div className="wrapped-caption w-rise w-d4">{ currentSlide.caption }</div>
                            </>
                        ) }

                        { currentSlide.kind === 'rooms' && (
                            <>
                                <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                <div className="wrapped-metric w-rise w-d2">
                                    <AnimatedCounter target={ currentSlide.metricNumber || 0 } triggerKey={ slideRenderKey } />
                                </div>
                                <div className="wrapped-subtitle w-rise w-d3">{ currentSlide.subtitle }</div>
                                <div className="wrapped-caption w-rise w-d4">{ currentSlide.caption }</div>
                                { currentSlide.topRooms && currentSlide.topRooms.length > 0 && (
                                    <div className="wrapped-rooms-list w-rise w-d5">
                                        { currentSlide.topRooms.map((room, rIdx) => (
                                            <div key={ `${ room.name }-${ rIdx }` } className="wrapped-room-pill">
                                                <span className="wrapped-room-rank">{ rIdx + 1 }</span>
                                                <span className="wrapped-room-name">{ room.name }</span>
                                            </div>
                                        )) }
                                    </div>
                                ) }
                            </>
                        ) }

                        { currentSlide.kind === 'messages' && (
                            <>
                                <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                <div className="wrapped-metric w-rise w-d2">
                                    <AnimatedCounter target={ currentSlide.metricNumber || 0 } triggerKey={ slideRenderKey } />
                                </div>
                                <div className="wrapped-subtitle w-rise w-d3">{ currentSlide.subtitle }</div>
                                { currentSlide.breakdown && (
                                    <div className="wrapped-breakdown-row w-rise w-d4">
                                        { currentSlide.breakdown.map(item => (
                                            <div key={ item.label } className="wrapped-glass-card">
                                                <strong>
                                                    <AnimatedCounter target={ item.value } triggerKey={ slideRenderKey } />
                                                </strong>
                                                <span>{ item.label }</span>
                                            </div>
                                        )) }
                                    </div>
                                ) }
                            </>
                        ) }

                        { currentSlide.kind === 'friend' && (
                            <>
                                <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                <div className="wrapped-duo-stage w-avatar-pop">
                                    <div className="wrapped-duo-slot">
                                        <LayoutAvatarImageView
                                            figure={ currentSlide.avatarLook || '' }
                                            direction={ 2 }
                                            headDirection={ 2 }
                                            gesture={ AvatarAction.GESTURE_SMILE }
                                        />
                                    </div>
                                    { currentSlide.secondAvatarLook ? (
                                        <div className="wrapped-duo-slot">
                                            <LayoutAvatarImageView
                                                figure={ currentSlide.secondAvatarLook }
                                                direction={ 4 }
                                                headDirection={ 4 }
                                                gesture={ AvatarAction.GESTURE_SMILE }
                                            />
                                        </div>
                                    ) : (
                                        <div className="wrapped-duo-placeholder" aria-hidden="true">?</div>
                                    ) }
                                </div>
                                <div className="wrapped-subtitle w-rise w-d3">{ currentSlide.subtitle }</div>
                                <div className="wrapped-caption w-rise w-d4">{ currentSlide.caption }</div>
                            </>
                        ) }

                        { currentSlide.kind === 'grid' && (
                            <>
                                <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                <div className="wrapped-title-lg w-rise w-d2">{ currentSlide.subtitle }</div>
                                { currentSlide.gridItems && (
                                    <div className="wrapped-stats-grid">
                                        { currentSlide.gridItems.map((cell, cIdx) => (
                                            <div
                                                key={ cell.label }
                                                className="wrapped-glass-card is-tall w-rise"
                                                style={ { animationDelay: `${ 220 + cIdx * 70 }ms` } }
                                            >
                                                <strong>
                                                    <AnimatedCounter target={ cell.value } triggerKey={ slideRenderKey } />
                                                </strong>
                                                <span>{ cell.label }</span>
                                            </div>
                                        )) }
                                    </div>
                                ) }
                            </>
                        ) }

                        { currentSlide.kind === 'personality' && (
                            <>
                                <div className="wrapped-personality-main">
                                    <div className="wrapped-kicker w-rise w-d1">{ currentSlide.kicker }</div>
                                    <div className="wrapped-archetype-hero w-rise w-d2">{ currentSlide.subtitle }</div>
                                    <div className="wrapped-caption w-rise w-d3">{ currentSlide.archetypeDesc }</div>

                                    <div className="wrapped-summary-grid w-rise w-d4" onClick={ e => e.stopPropagation() }>
                                        <div className="wrapped-summary-cell">
                                            <div className="wrapped-cell-head">
                                                <FaClock className="wrapped-cell-ico" />
                                                <strong>{ data.stats.onlineHours.toLocaleString('es-ES') } h</strong>
                                            </div>
                                            <span>En salas</span>
                                        </div>
                                        <div className="wrapped-summary-cell">
                                            <div className="wrapped-cell-head">
                                                <FaHome className="wrapped-cell-ico" />
                                                <strong>{ (data.stats.topRoomName || `${ data.stats.roomsVisited || data.stats.roomsCreated } salas`) }</strong>
                                            </div>
                                            <span>Sala destacada</span>
                                        </div>
                                        <div className="wrapped-summary-cell">
                                            <div className="wrapped-cell-head">
                                                <FaUsers className="wrapped-cell-ico" />
                                                <strong>{ data.stats.friendsTotal.toLocaleString('es-ES') }</strong>
                                            </div>
                                            <span>Amigos</span>
                                        </div>
                                        <div className="wrapped-summary-cell">
                                            <div className="wrapped-cell-head">
                                                <FaCamera className="wrapped-cell-ico" />
                                                <strong>{ Number(data.stats.photosCount || 0).toLocaleString('es-ES') }</strong>
                                            </div>
                                            <span>Fotos</span>
                                        </div>
                                    </div>

                                    <div className="wrapped-hashtag w-rise w-d5">#HabbtenWrapped{ data.year }</div>
                                </div>

                                <div className="wrapped-summary-actions w-rise w-d5" onClick={ e => e.stopPropagation() }>
                                    <button
                                        type="button"
                                        className="wrapped-action-btn"
                                        onClick={ () => { setSlideIndex(0); setProgressKey(k => k + 1); } }
                                    >
                                        Ver de nuevo
                                    </button>
                                    <button
                                        type="button"
                                        className="wrapped-action-btn is-primary"
                                        onClick={ closeWrapped }
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </>
                        ) }
                    </div>
                </div>
            </div>,
            document.body
        )
        : null;

    return (
        <>
            <div
                className="wrapped-bubble cursor-pointer"
                role="button"
                tabIndex={ 0 }
                onClick={ openWrapped }
                onKeyDown={ e => { if(e.key === 'Enter' || e.key === ' ') openWrapped(); } }
            >
                <div className="wrapped-bubble-icon">
                    <span>{ data.shortYear }</span>
                </div>
                <div className="wrapped-bubble-copy">
                    <div className="wrapped-bubble-title">Tu Habbten Wrapped { data.year }</div>
                    <div className="wrapped-bubble-sub">
                        { data.isPreview ? 'Vista previa Staff' : (hasViewed ? '¡Ya está aquí! Vuelve a verlo' : '¡Ya está aquí! Pulsa para verlo') }
                    </div>
                </div>
            </div>
            { modalPortal }
        </>
    );
};
