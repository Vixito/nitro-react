import { FC, useEffect, useState } from 'react';
import { GetRoomEngine, GetSessionDataManager } from '../../api';
import { Button, NitroCardContentView, NitroCardHeaderView, NitroCardView } from '../../common';
import creditIconImg from '../../assets/images/eras/flash2012/purse/credit_icon.png';
import ducketIconImg from '../../assets/images/eras/flash2012/purse/ducket_icon.png';
import iconBonusBagImg from '../../assets/images/eras/flash2012/streak/icon_bonusbag_habbo.png';
import iconDiamondHabboImg from '../../assets/images/eras/flash2012/streak/icon_diamond_habbo.png';
import calIconImg from '../../assets/images/campaign/cal_icon_2012.png';
import calMysteryImg from '../../assets/images/campaign/cal_mystery_circle.png';
import calBgPartyImg from '../../assets/images/campaign/cal_bg_party.png';
import calStarburstImg from '../../assets/images/campaign/cal_starburst.png';
import calOpenedBoxImg from '../../assets/images/campaign/cal_opened_box.png';

export interface AdventCalendarDay
{
    day: number;
    state: 'unlocked' | 'available' | 'future' | 'expired';
    claimed: boolean;
    rewardType: 'credits' | 'pixels' | 'diamonds' | 'furni' | 'gift' | 'rare';
    rewardLabel: string | null;
    itemName: string | null;
}

interface CalendarViewProps
{
    onClose(): void;
    title: string;
    subtitle: string;
    currentDay: number;
    totalDays: number;
    days: AdventCalendarDay[];
    openingDay: number | null;
    statusMessage: string;
    onOpenDay(day: number): void;
}

const VISIBLE_COUNT = 6;

export const CalendarView: FC<CalendarViewProps> = props =>
{
    const { onClose, title, currentDay, totalDays, days, openingDay, statusMessage, onOpenDay } = props;
    const initialDay = currentDay >= 1 ? Math.min(totalDays, currentDay) : 1;
    const [ selectedDay, setSelectedDay ] = useState<number>(initialDay);
    const [ startIndex, setStartIndex ] = useState<number>(Math.max(0, Math.min(totalDays - VISIBLE_COUNT, initialDay - 2)));

    useEffect(() =>
    {
        const target = currentDay >= 1 ? Math.min(totalDays, currentDay) : 1;
        setSelectedDay(target);
        setStartIndex(Math.max(0, Math.min(totalDays - VISIBLE_COUNT, target - 2)));
    }, [ currentDay, totalDays ]);

    const dayList: AdventCalendarDay[] = days.length > 0
        ? days
        : Array.from({ length: totalDays }, (_, idx) => ({
            day: idx + 1,
            state: 'future',
            claimed: false,
            rewardType: 'gift',
            rewardLabel: null,
            itemName: null
        }));

    const selected = dayList.find(d => d.day === selectedDay) || dayList[0];
    const visibleDays = dayList.slice(startIndex, startIndex + VISIBLE_COUNT);

    const getFurniIconUrl = (itemName: string | null): string | null =>
    {
        if(!itemName) return null;
        try
        {
            const session = GetSessionDataManager();
            const engine = GetRoomEngine();
            const floor = session?.getFloorItemDataByName(itemName);
            if(floor) return engine?.getFurnitureFloorIconUrl(floor.id) || null;
            const wall = session?.getWallItemDataByName(itemName);
            if(wall) return engine?.getFurnitureWallIconUrl(wall.id) || null;
        }
        catch
        {
            // Fallback to static icon URL
        }
        const safeCode = itemName.replace('*', '_');
        return `/game/swf/dcr/hof_furni/icons/${ encodeURIComponent(safeCode) }_icon.png`;
    };

    const renderClaimedRewardIcon = (dayObj: AdventCalendarDay) =>
    {
        if(dayObj.itemName)
        {
            const furniUrl = getFurniIconUrl(dayObj.itemName);
            if(furniUrl) return <img src={ furniUrl } alt={ dayObj.rewardLabel || '' } className="advent-pixel-icon" />;
        }
        switch(dayObj.rewardType)
        {
            case 'diamonds': return <img src={ iconDiamondHabboImg } alt="Diamantes" className="advent-pixel-icon" />;
            case 'pixels': return <img src={ ducketIconImg } alt="Píxeles" width={ 23 } height={ 22 } className="advent-pixel-icon" />;
            case 'credits': return <img src={ creditIconImg } alt="Créditos" width={ 23 } height={ 22 } className="advent-pixel-icon" />;
            default: return <img src={ iconBonusBagImg } alt="Regalo" width={ 27 } height={ 30 } className="advent-pixel-icon" />;
        }
    };

    const renderDayVisual = (dayObj: AdventCalendarDay) =>
    {
        if(dayObj.state === 'unlocked')
        {
            return (
                <div className="advent-col-badge is-opened">
                    <img src={ calStarburstImg } alt="" className="advent-starburst-img" />
                    <img src={ calOpenedBoxImg } alt="" className="advent-opened-box-img" />
                    <div className="advent-unlocked-prize">{ renderClaimedRewardIcon(dayObj) }</div>
                </div>
            );
        }

        if(dayObj.state === 'available')
        {
            return (
                <div className="advent-col-badge is-available">
                    <img src={ calMysteryImg } alt="Regalo disponible" className="advent-mystery-img" />
                </div>
            );
        }

        return (
            <div className={ `advent-col-badge is-${ dayObj.state }` }>
                <img src={ calMysteryImg } alt="Regalo cerrado" className="advent-mystery-img" />
            </div>
        );
    };

    const getStateText = (dayObj: AdventCalendarDay) =>
    {
        switch(dayObj.state)
        {
            case 'unlocked':
                return dayObj.rewardLabel
                    ? `¡Ya has abierto este regalo! Premio: ${ dayObj.rewardLabel }`
                    : '¡Ya has abierto este regalo!';
            case 'available':
                return '¡Tienes un regalo disponible! Haz clic para abrirlo.';
            case 'expired':
                return 'Este regalo ya expiró y no se puede abrir.';
            default:
                return `Disponible el ${ dayObj.day } de diciembre.`;
        }
    };

    const handlePrev = () =>
    {
        const nextStart = Math.max(0, startIndex - 1);
        setStartIndex(nextStart);
        if(selectedDay > nextStart + VISIBLE_COUNT) setSelectedDay(nextStart + VISIBLE_COUNT);
    };

    const handleNext = () =>
    {
        const nextStart = Math.min(Math.max(0, dayList.length - VISIBLE_COUNT), startIndex + 1);
        setStartIndex(nextStart);
        if(selectedDay < nextStart + 1) setSelectedDay(nextStart + 1);
    };

    const handleSelectCard = (dayObj: AdventCalendarDay) =>
    {
        if(dayObj.state === 'available')
        {
            setSelectedDay(dayObj.day);
            onOpenDay(dayObj.day);
            return;
        }
        setSelectedDay(dayObj.day);
    };

    const isOpening = openingDay === selected.day;

    return (
        <NitroCardView uniqueKey="campaign-calendar" className="nitro-campaign-calendar no-resize" theme="primary-slim" overflow="visible">
            <NitroCardHeaderView headerText={ title || 'Calendario de Premios' } onCloseClick={ onClose } />
            <NitroCardContentView overflow="visible" className="advent-calendar-content">
                <div className="advent-top-banner">
                    <div className="advent-top-left">
                        <img src={ calIconImg } alt="" className="advent-top-icon" />
                        <div className="advent-top-copy">
                            <div className="advent-top-day">Día { selected.day }</div>
                            <div className="advent-top-sub">{ statusMessage || getStateText(selected) }</div>
                        </div>
                    </div>
                    <div className="advent-top-right">
                        { selected.state === 'available' && (
                            <Button
                                variant="secondary"
                                size="sm"
                                className="advent-open-btn"
                                disabled={ isOpening }
                                onClick={ () => !isOpening && onOpenDay(selected.day) }
                            >
                                { isOpening ? 'Abriendo...' : 'Abrir regalo' }
                            </Button>
                        ) }
                        <div className="advent-top-counter">
                            { dayList.filter(d => d.claimed).length } / { dayList.length }
                        </div>
                    </div>
                </div>

                <div className="advent-panels-stage">
                    <div
                        role="button"
                        tabIndex={ startIndex <= 0 ? -1 : 0 }
                        className={ `advent-edge-arrow is-left ${ startIndex <= 0 ? 'is-disabled' : '' }` }
                        onClick={ () => startIndex > 0 && handlePrev() }
                        title="Días anteriores"
                        aria-label="Anterior"
                    >
                        <svg width="38" height="38" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                            <path d="M18.5 6.5L8 18L18.5 29.5" stroke="#000000" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M27.5 6.5L17 18L27.5 29.5" stroke="#000000" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M18.5 6.5L8 18L18.5 29.5" stroke="#d4d4d4" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M27.5 6.5L17 18L27.5 29.5" stroke="#d4d4d4" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M18.5 6.5L8 18" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M27.5 6.5L17 18" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>

                    <div className="advent-panels-grid">
                        { visibleDays.map(dayObj =>
                        {
                            const isActive = dayObj.day === selectedDay;
                            return (
                                <div
                                    key={ dayObj.day }
                                    role="button"
                                    tabIndex={ 0 }
                                    className={ `advent-panel-col is-${ dayObj.state } ${ isActive ? 'is-selected' : '' }` }
                                    style={{ backgroundImage: `url(${ calBgPartyImg })` }}
                                    onClick={ () => handleSelectCard(dayObj) }
                                >
                                    <span className="advent-panel-day-tag">Día { dayObj.day }</span>
                                    { renderDayVisual(dayObj) }
                                </div>
                            );
                        }) }
                    </div>

                    <div
                        role="button"
                        tabIndex={ startIndex + VISIBLE_COUNT >= dayList.length ? -1 : 0 }
                        className={ `advent-edge-arrow is-right ${ startIndex + VISIBLE_COUNT >= dayList.length ? 'is-disabled' : '' }` }
                        onClick={ () => (startIndex + VISIBLE_COUNT < dayList.length) && handleNext() }
                        title="Días siguientes"
                        aria-label="Siguiente"
                    >
                        <svg width="38" height="38" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                            <path d="M17.5 6.5L28 18L17.5 29.5" stroke="#000000" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M8.5 6.5L19 18L8.5 29.5" stroke="#000000" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M17.5 6.5L28 18L17.5 29.5" stroke="#d4d4d4" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M8.5 6.5L19 18L8.5 29.5" stroke="#d4d4d4" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M17.5 6.5L28 18" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M8.5 6.5L19 18" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                </div>
            </NitroCardContentView>
        </NitroCardView>
    );
};
