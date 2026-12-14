import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaRedo, FaTimes } from 'react-icons/fa';
import { LayoutAvatarImageView } from '../../common';
import './HabbtenWrappedView.scss';

interface WrappedTopFriend
{
    username: string;
    look: string;
    messagesCount: number;
    source: 'console' | 'friends';
}

interface WrappedStats
{
    badgesCount: number;
    onlineHours: number;
    maxStreak: number;
    friendsTotal: number;
    friendsThisYear: number;
    messagesThisYear: number;
    respectsReceived: number;
    respectsGiven: number;
    roomsCreated: number;
    topRoomName: string | null;
    topRoomScore: number;
    furniOwned: number;
    achievementScore: number;
    archetype: string;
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

interface StorySlide
{
    id: string;
    themeClass: string;
    kicker: string;
    metric?: string;
    subtitle: string;
    caption: string;
    avatarLook?: string;
    secondAvatarLook?: string;
    isSummary?: boolean;
}

const STORY_DURATION_MS = 5500;

export const HabbtenWrappedView: FC<{}> = () =>
{
    const [ data, setData ] = useState<WrappedResponse | null>(null);
    const [ isOpen, setIsOpen ] = useState<boolean>(false);
    const [ hasViewed, setHasViewed ] = useState<boolean>(false);
    const [ slideIndex, setSlideIndex ] = useState<number>(0);
    const [ slideDir, setSlideDir ] = useState<'next' | 'prev'>('next');
    const [ isPaused, setIsPaused ] = useState<boolean>(false);
    const [ progressKey, setProgressKey ] = useState<number>(0);
    const timerRef = useRef<number | null>(null);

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

    const slides: StorySlide[] = useMemo(() =>
    {
        if(!data || !data.stats || !data.user) return [];
        const s = data.stats;
        const yr = data.year;
        const list: StorySlide[] = [
            {
                id: 'intro',
                themeClass: 'theme-cobalt',
                kicker: `HABBTEN WRAPPED ${ yr }`,
                metric: data.user.username,
                subtitle: 'Tu año en el hotel, en historias.',
                caption: 'Toca a la derecha o izquierda para recorrer tus mejores momentos del año.',
                avatarLook: data.user.look
            },
            {
                id: 'badges',
                themeClass: 'theme-violet-lime',
                kicker: 'SUMANDO PLACAS',
                metric: s.badgesCount.toLocaleString('es-ES'),
                subtitle: s.badgesCount === 1 ? 'placa recibida' : 'placas recibidas',
                caption: 'Tu perfil brilla un poquito más que el año pasado.'
            },
            {
                id: 'time',
                themeClass: 'theme-emerald-cyan',
                kicker: 'TIEMPO EN EL HOTEL',
                metric: `${ s.onlineHours.toLocaleString('es-ES') } h`,
                subtitle: 'horas conectadas',
                caption: `Tu racha máxima fue de ${ s.maxStreak } ${ s.maxStreak === 1 ? 'día seguido' : 'días seguidos' }.`
            }
        ];

        if(s.topFriend)
        {
            list.push({
                id: 'best-friend',
                themeClass: 'theme-pink-lime',
                kicker: 'MEJOR CONEXIÓN EN CONSOLA',
                metric: s.topFriend.username,
                subtitle: s.topFriend.messagesCount > 0
                    ? `${ s.topFriend.messagesCount.toLocaleString('es-ES') } mensajes juntos`
                    : 'Tu amistad destacada del año',
                caption: s.topFriend.messagesCount > 0
                    ? `Fue la persona con la que más hablaste por consola durante ${ yr }.`
                    : `Siempre presentes en tu lista de amigos durante ${ yr }.`,
                avatarLook: data.user.look,
                secondAvatarLook: s.topFriend.look
            });
        }

        list.push(
            {
                id: 'social',
                themeClass: 'theme-magenta-amber',
                kicker: 'VIDA SOCIAL',
                metric: s.messagesThisYear.toLocaleString('es-ES'),
                subtitle: 'mensajes en salas este año',
                caption: s.friendsThisYear > 0
                    ? `Hiciste ${ s.friendsThisYear } nuevos amigos y ya sumas ${ s.friendsTotal } en tu lista.`
                    : `Compartiste risas y charlas con tus ${ s.friendsTotal } amigos en el hotel.`
            },
            {
                id: 'respect',
                themeClass: 'theme-coral-gold',
                kicker: 'CARISMA Y RESPETO',
                metric: s.respectsReceived.toLocaleString('es-ES'),
                subtitle: 'respetos recibidos',
                caption: `Además, repartiste ${ s.respectsGiven.toLocaleString('es-ES') } respetos por todo Habbten.`
            },
            {
                id: 'builder',
                themeClass: 'theme-indigo-mint',
                kicker: 'ARQUITECTO Y COLECCIONISTA',
                metric: s.furniOwned.toLocaleString('es-ES'),
                subtitle: 'furnis en tu colección',
                caption: s.topRoomName
                    ? `Creaste ${ s.roomsCreated } ${ s.roomsCreated === 1 ? 'sala' : 'salas' }. Tu sala más destacada: "${ s.topRoomName }".`
                    : `Llevas ${ s.roomsCreated } ${ s.roomsCreated === 1 ? 'sala creada' : 'salas creadas' } en Habbten.`
            },
            {
                id: 'score',
                themeClass: 'theme-obsidian-gold',
                kicker: 'PUNTUACIÓN DE LOGROS',
                metric: s.achievementScore.toLocaleString('es-ES'),
                subtitle: 'puntos acumulados',
                caption: `Tu estilo este ${ yr }: ${ s.archetype }.`
            },
            {
                id: 'summary',
                themeClass: 'theme-summary',
                kicker: `TU RESUMEN ${ yr }`,
                subtitle: s.archetype,
                caption: `¡Gracias por formar parte de Habbten durante ${ yr }!`,
                avatarLook: data.user.look,
                isSummary: true
            }
        );

        return list;
    }, [ data ]);

    const openWrapped = useCallback(() =>
    {
        if(!data) return;
        setSlideDir('next');
        setSlideIndex(0);
        setProgressKey(k => k + 1);
        setIsOpen(true);
        setHasViewed(true);
        try { localStorage.setItem(`habbten_wrapped_seen_${ data.year }`, '1'); } catch {}
    }, [ data ]);

    const goNext = useCallback(() =>
    {
        setSlideDir('next');
        setSlideIndex(prev =>
        {
            if(prev + 1 >= slides.length)
            {
                setIsOpen(false);
                return 0;
            }
            setProgressKey(k => k + 1);
            return prev + 1;
        });
    }, [ slides.length ]);

    const goPrev = useCallback(() =>
    {
        setSlideDir('prev');
        setSlideIndex(prev =>
        {
            const next = Math.max(0, prev - 1);
            setProgressKey(k => k + 1);
            return next;
        });
    }, []);

    useEffect(() =>
    {
        if(!isOpen || isPaused || slides.length === 0) return;
        if(timerRef.current) window.clearTimeout(timerRef.current);

        timerRef.current = window.setTimeout(() =>
        {
            if(slideIndex + 1 < slides.length)
            {
                setSlideDir('next');
                setSlideIndex(s => s + 1);
                setProgressKey(k => k + 1);
            }
        }, STORY_DURATION_MS);

        return () =>
        {
            if(timerRef.current) window.clearTimeout(timerRef.current);
        };
    }, [ isOpen, isPaused, slideIndex, slides.length ]);

    useEffect(() =>
    {
        if(!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) =>
        {
            if(e.key === 'Escape') setIsOpen(false);
            else if(e.key === 'ArrowRight' || e.key === ' ') goNext();
            else if(e.key === 'ArrowLeft') goPrev();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [ isOpen, goNext, goPrev ]);

    if(!data || !data.canView || !data.stats) return null;

    const currentSlide = slides[slideIndex] || slides[0];
    const modalPortal = (isOpen && currentSlide && typeof document !== 'undefined')
        ? createPortal(
            <div className="habbten-wrapped-backdrop" onClick={ () => setIsOpen(false) }>
                <div
                    className={ `habbten-wrapped-story ${ currentSlide.themeClass } ${ isPaused ? 'is-paused' : '' }` }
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
                        onClick={ e => { e.stopPropagation(); setIsOpen(false); } }
                    >
                        <FaTimes />
                    </button>

                    <div
                        key={ `${ currentSlide.id }-${ slideIndex }` }
                        className={ `wrapped-story-body is-enter-${ slideDir }` }
                    >
                        { currentSlide.avatarLook && (
                            <div className="wrapped-avatar-stage">
                                <LayoutAvatarImageView figure={ currentSlide.avatarLook } direction={ 2 } />
                                { currentSlide.secondAvatarLook && (
                                    <LayoutAvatarImageView figure={ currentSlide.secondAvatarLook } direction={ 4 } />
                                ) }
                            </div>
                        ) }

                        <div className="wrapped-kicker">{ currentSlide.kicker }</div>

                        { currentSlide.metric && (
                            <div className={ `wrapped-metric ${ (currentSlide.id === 'intro' || currentSlide.id === 'best-friend') ? 'is-name' : '' }` }>
                                { currentSlide.metric }
                            </div>
                        ) }

                        <div className="wrapped-subtitle">{ currentSlide.subtitle }</div>
                        <div className="wrapped-caption">{ currentSlide.caption }</div>

                        { currentSlide.isSummary && (
                            <div className="wrapped-summary-grid" onClick={ e => e.stopPropagation() }>
                                <div className="wrapped-summary-cell">
                                    <strong>{ data.stats.badgesCount.toLocaleString('es-ES') }</strong>
                                    <span>Placas</span>
                                </div>
                                <div className="wrapped-summary-cell">
                                    <strong>{ data.stats.onlineHours.toLocaleString('es-ES') } h</strong>
                                    <span>Conectado</span>
                                </div>
                                <div className="wrapped-summary-cell">
                                    <strong>{ data.stats.messagesThisYear.toLocaleString('es-ES') }</strong>
                                    <span>Mensajes</span>
                                </div>
                                <div className="wrapped-summary-cell">
                                    <strong>{ data.stats.achievementScore.toLocaleString('es-ES') }</strong>
                                    <span>Logros</span>
                                </div>
                                { data.stats.topFriend && (
                                    <div className="wrapped-summary-cell is-wide">
                                        <strong>{ data.stats.topFriend.username }</strong>
                                        <span>Mejor conexión en consola</span>
                                    </div>
                                ) }
                                <div className="wrapped-summary-actions">
                                    <button
                                        type="button"
                                        className="wrapped-action-btn"
                                        onClick={ () => { setSlideDir('prev'); setSlideIndex(0); setProgressKey(k => k + 1); } }
                                    >
                                        <FaRedo /> Ver de nuevo
                                    </button>
                                    <button
                                        type="button"
                                        className="wrapped-action-btn is-primary"
                                        onClick={ () => setIsOpen(false) }
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </div>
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
                <div className="wrapped-bubble-dot" />
            </div>
            { modalPortal }
        </>
    );
};
