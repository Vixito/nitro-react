import { NotificationDialogMessageEvent } from '@nitrots/nitro-renderer';
import { FC, useCallback, useEffect, useState } from 'react';
import { CreateLinkEvent } from '../../api';
import { useGameCenter, useMessageEvent } from '../../hooks';
import './ActiveEventsWidgetView.scss';

export interface ActiveHotelEvent
{
    id: number;
    roomId: number;
    roomName: string;
    hostUsername: string;
    hostLook: string;
    message: string;
    usersNow: number;
    createdAt: number;
}

export const ActiveEventsWidgetView: FC<{}> = () =>
{
    const { isVisible: isGameCenterVisible } = useGameCenter();
    const [ events, setEvents ] = useState<ActiveHotelEvent[]>([]);
    const [ canManage, setCanManage ] = useState<boolean>(false);
    const [ activeIdx, setActiveIdx ] = useState<number>(0);
    const [ isCollapsed, setIsCollapsed ] = useState<boolean>(false);

    const fetchActiveEvents = useCallback(async () =>
    {
        try
        {
            const res = await fetch('/api/client/active-events', { credentials: 'include' });
            if (!res.ok) return;
            const json = await res.json();
            if (json && json.success && Array.isArray(json.events))
            {
                setEvents(json.events);
                setCanManage(Boolean(json.canManage));
                setActiveIdx(prev => (json.events.length === 0 ? 0 : Math.min(prev, json.events.length - 1)));
            }
        }
        catch
        {
            // Keep current state on transient network error
        }
    }, []);

    useEffect(() =>
    {
        fetchActiveEvents();
        const timer = window.setInterval(fetchActiveEvents, 30000);
        return () => window.clearInterval(timer);
    }, [ fetchActiveEvents ]);

    useMessageEvent<NotificationDialogMessageEvent>(NotificationDialogMessageEvent, event =>
    {
        const parser = event.getParser();
        if (!parser) return;
        const nType = (parser.type || '').toLowerCase();
        if (nType === 'hotel.event.closed')
        {
            const closedRoomId = Number.parseInt(parser.parameters?.get('ROOMID') || '0', 10);
            if (closedRoomId > 0)
            {
                setEvents(prev => prev.filter(item => item.roomId !== closedRoomId));
            }
            window.setTimeout(fetchActiveEvents, 1200);
            return;
        }
        if (nType !== 'hotel.event' && nType !== 'hotel_event') return;

        const params = parser.parameters;
        const roomId = Number.parseInt(params.get('ROOMID') || '0', 10);
        const roomName = (params.get('ROOMNAME') || '').trim();
        const hostUsername = (params.get('USERNAME') || 'Staff').trim();
        const hostLook = (params.get('LOOK') || '').trim();
        const message = (params.get('MESSAGE') || '').trim();

        if (roomId > 0)
        {
            const liveEvent: ActiveHotelEvent = {
                id: Date.now(),
                roomId,
                roomName: roomName || 'Sala de evento',
                hostUsername,
                hostLook,
                message: message || '¡Nuevo evento abierto en el hotel!',
                usersNow: 1,
                createdAt: Math.floor(Date.now() / 1000)
            };

            setEvents(prev => [ liveEvent, ...prev.filter(item => item.roomId !== roomId) ]);
            setActiveIdx(0);
            setIsCollapsed(false);
        }
        window.setTimeout(fetchActiveEvents, 2500);
    });

    if (isGameCenterVisible || !events.length) return null;

    const current = events[Math.min(activeIdx, events.length - 1)] || events[0];
    if (!current) return null;

    const handleGoToEvent = () =>
    {
        if (current.roomId > 0)
        {
            CreateLinkEvent(`navigator/goto/${ current.roomId }`);
        }
    };

    const handleCloseEvent = async () =>
    {
        if (!canManage || current.roomId <= 0) return;
        try
        {
            const res = await fetch(`/api/client/active-events/${ current.roomId }/close`, {
                method: 'POST',
                credentials: 'include'
            });
            if (res.ok)
            {
                setEvents(prev => prev.filter(item => item.roomId !== current.roomId));
            }
        }
        catch
        {
            // Ignore transient error
        }
    };

    const avatarSrc = current.hostLook
        ? `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(current.hostLook) }&size=s&headonly=1&direction=2&head_direction=2`
        : `/habbo-imaging/avatarimage?user=${ encodeURIComponent(current.hostUsername) }&size=s&headonly=1&direction=2&head_direction=2`;

    if (isCollapsed)
    {
        return (
            <div className="habbten-active-events-widget is-collapsed">
                <button
                    type="button"
                    className="aew-collapsed-bar"
                    onClick={ () => setIsCollapsed(false) }
                    title="Mostrar evento abierto"
                >
                    <span className="aew-header-title">
                        { events.length > 1 ? `Eventos abiertos (${ events.length })` : 'Evento abierto' }
                    </span>
                </button>
            </div>
        );
    }

    return (
        <div className="habbten-active-events-widget is-expanded">
            <div className="aew-header">
                <span className="aew-header-title">
                    { events.length > 1 ? `Eventos abiertos (${ activeIdx + 1 }/${ events.length })` : 'Evento abierto' }
                </span>
                <button
                    type="button"
                    className="aew-toggle-hotspot"
                    onClick={ () => setIsCollapsed(true) }
                    title="Minimizar"
                    aria-label="Minimizar aviso de evento"
                />
            </div>

            <div className="aew-body">
                <div className="aew-icon-slot" title={ `Organiza: ${ current.hostUsername }` }>
                    <img
                        src={ avatarSrc }
                        alt={ current.hostUsername }
                        className="aew-host-avatar"
                        onError={ e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; } }
                    />
                </div>
                <div className="aew-info">
                    <div className="aew-room-name" title={ current.roomName }>{ current.roomName }</div>
                    <div className="aew-desc" title={ current.message }>{ current.message }</div>
                    <div className="aew-meta">
                        <span>Por { current.hostUsername }</span>
                        { events.length > 1 && (
                            <span className="aew-pager">
                                <button
                                    type="button"
                                    className="aew-pager-arrow"
                                    onClick={ () => setActiveIdx(i => (i - 1 + events.length) % events.length) }
                                    aria-label="Evento anterior"
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    className="aew-pager-arrow"
                                    onClick={ () => setActiveIdx(i => (i + 1) % events.length) }
                                    aria-label="Evento siguiente"
                                >
                                    ›
                                </button>
                            </span>
                        ) }
                    </div>
                </div>
            </div>

            <div className="aew-footer">
                <button type="button" className="aew-go-link" onClick={ handleGoToEvent }>
                    Ir al evento &gt;&gt;&gt;
                </button>
                { canManage && (
                    <button
                        type="button"
                        className="aew-close-event-btn"
                        onClick={ handleCloseEvent }
                        title="Cerrar evento (Staff)"
                    >
                        Cerrar
                    </button>
                ) }
            </div>
        </div>
    );
};
