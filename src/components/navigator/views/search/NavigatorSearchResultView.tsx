import { NavigatorSearchComposer, NavigatorSearchResultList } from '@nitrots/nitro-renderer';
import { FC, useEffect, useState } from 'react';
import { FaBars, FaMinus, FaPlus, FaTh, FaWindowMaximize, FaWindowRestore } from 'react-icons/fa';
import { LocalizeText, NavigatorSearchResultViewDisplayMode, SendMessageComposer } from '../../../../api';
import { AutoGrid, AutoGridProps, Column, Flex, Grid, Text } from '../../../../common';
import { useNavigator } from '../../../../hooks';
import { isRoleplayMode } from '../../../roleplay/RoleplayService';
import { NavigatorSearchResultItemView } from './NavigatorSearchResultItemView';

export interface NavigatorSearchResultViewProps extends AutoGridProps
{
    searchResult: NavigatorSearchResultList;
}

export const NavigatorSearchResultView: FC<NavigatorSearchResultViewProps> = props =>
{
    const { searchResult = null, ...rest } = props;
    const [ isExtended, setIsExtended ] = useState(true);
    const [ displayMode, setDisplayMode ] = useState<number>(0);

    const { topLevelContext = null } = useNavigator();
    const isRpClient = isRoleplayMode();

    const isRpOfficialRoom = (room: any): boolean =>
    {
        const roomId = Number(room?.roomId || 0);
        return (roomId >= 210 && roomId <= 219) || roomId === 228 || roomId === 229;
    };

    const isRpRoom = (room: any): boolean =>
    {
        return Number(room?.categoryId || 0) === 14 || isRpOfficialRoom(room);
    };

    const getResultTitle = () =>
    {
        let name = searchResult.code;

        if(!name || !name.length || LocalizeText('navigator.searchcode.title.' + name) == ('navigator.searchcode.title.' + name)) return searchResult.data;

        if(name.startsWith('${')) return name.slice(2, (name.length - 1));

        return ('navigator.searchcode.title.' + name);
    }

    const toggleDisplayMode = () =>
    {
        setDisplayMode(prevValue =>
        {
            if(prevValue === NavigatorSearchResultViewDisplayMode.LIST) return NavigatorSearchResultViewDisplayMode.THUMBNAILS;

            return NavigatorSearchResultViewDisplayMode.LIST;
        });
    }
    
    const showMore = () => 
    {
        if(searchResult.action == 1) SendMessageComposer(new NavigatorSearchComposer(searchResult.code, ''));
        else if(searchResult.action == 2 && topLevelContext) SendMessageComposer(new NavigatorSearchComposer(topLevelContext.code,''));
    }

    useEffect(() =>
    {
        if(!searchResult) return;

        if (topLevelContext?.code === 'official_view')
        {
            if (isRpClient)
            {
                setIsExtended(true);
                setDisplayMode(searchResult.mode);
            }
            else
            {
                const title = LocalizeText(getResultTitle());
                const isPublicRooms = (title === 'Salas Públicas' || searchResult.code === 'official_root' || searchResult.data === 'Salas Públicas' || searchResult.code === 'official-root');
                setIsExtended(isPublicRooms);
                setDisplayMode(searchResult.mode);
            }
        }
        else if (topLevelContext?.code === 'hotel_view')
        {
            const title = LocalizeText(getResultTitle()).toLowerCase();
            const code = (searchResult.code || '').toLowerCase();
            const data = (searchResult.data || '').toLowerCase();
            const isPopularRooms = (code === 'popular' || code.includes('popular') || title.includes('popular') || data.includes('popular'));
            setIsExtended(isPopularRooms);
            setDisplayMode(NavigatorSearchResultViewDisplayMode.LIST);
        }
        else
        {
            setIsExtended(!searchResult.closed);
            setDisplayMode(searchResult.mode);
        }
    }, [ searchResult, topLevelContext ]);

    const isEventsView = (topLevelContext?.code === 'events_view') || (searchResult?.code === 'events_view') || (searchResult?.data === 'events_view');
    const rawRooms = (isEventsView && searchResult?.rooms)
        ? searchResult.rooms.filter(room => ((room as any).hasEvent || (room as any).staffPick || !!room.officialRoomPicRef))
        : (searchResult?.rooms || []);
    const displayRooms = rawRooms.filter(room =>
    {
        if(isRpClient)
        {
            if(topLevelContext?.code === 'official_view' || topLevelContext?.code === 'hotel_view')
            {
                return isRpRoom(room);
            }
            return true;
        }

        if(topLevelContext?.code === 'official_view' || topLevelContext?.code === 'hotel_view')
        {
            return !isRpOfficialRoom(room);
        }

        return true;
    });
    const gridHasTwoColumns = (displayMode >= NavigatorSearchResultViewDisplayMode.THUMBNAILS);

    return (
        <Column className="bg-white rounded border border-muted" gap={ 0 }>
            <Flex fullWidth alignItems="center" justifyContent="between" className="px-2 py-1">
                <Flex grow pointer alignItems="center" gap={ 1 } onClick={ event => setIsExtended(prevValue => !prevValue) }>
                    { isExtended && <FaMinus className="text-secondary fa-icon" /> }
                    { !isExtended && <FaPlus className="text-secondary fa-icon" /> }
                    <Text>{ LocalizeText(getResultTitle()) }</Text>
                </Flex>
                <Flex gap={ 2 } alignItems="center">
                    { (displayMode === NavigatorSearchResultViewDisplayMode.LIST) && (
                        <span className="cursor-pointer d-inline-flex" title="Cambiar a vista de cuadrícula" onClick={ toggleDisplayMode }>
                            <FaTh className="text-secondary fa-icon" />
                        </span>
                    ) }
                    { (displayMode >= NavigatorSearchResultViewDisplayMode.THUMBNAILS) && (
                        <span className="cursor-pointer d-inline-flex" title="Cambiar a vista de lista" onClick={ toggleDisplayMode }>
                            <FaBars className="text-secondary fa-icon" />
                        </span>
                    ) }
                    { (searchResult.action > 0) && (searchResult.action === 1) && (
                        <span className="cursor-pointer d-inline-flex" title="Ver todas las salas de esta categoría" onClick={ showMore }>
                            <FaWindowMaximize className="text-secondary fa-icon" />
                        </span>
                    ) }
                    { (searchResult.action > 0) && (searchResult.action !== 1) && (
                        <span className="cursor-pointer d-inline-flex" title="Volver a la vista general" onClick={ showMore }>
                            <FaWindowRestore className="text-secondary fa-icon" />
                        </span>
                    ) }
                </Flex>

            </Flex> { isExtended && 
                <>
                    {
                        gridHasTwoColumns ? <AutoGrid columnCount={ 3 } { ...rest } columnMinWidth={ 110 } columnMinHeight={ 130 } className="mx-2">
                            { displayRooms.length > 0 && displayRooms.map((room, index) => <NavigatorSearchResultItemView key={ index } roomData={ room } thumbnail={ true } />) }
                        </AutoGrid> : <Grid columnCount={ 1 } className="navigator-grid" gap={ 0 }>
                            { displayRooms.length > 0 && displayRooms.map((room, index) => <NavigatorSearchResultItemView key={ index } roomData={ room } />) }
                        </Grid>
                    }
                </>
            }
        </Column>
        // <div className="nitro-navigator-search-result bg-white rounded mb-2 overflow-hidden">
        //     <div className="d-flex flex-column">
        //         <div className="d-flex align-items-center px-2 py-1 text-black">
        //             <i className={ 'text-secondary fas ' + (isExtended ? 'fa-minus' : 'fa-plus') } onClick={ toggleExtended }></i>
        //             <div className="ms-2 flex-grow-1">{ LocalizeText(getResultTitle()) }</div>
        //             <i className={ 'text-secondary fas ' + classNames({ 'fa-bars': (displayMode === NavigatorSearchResultViewDisplayMode.LIST), 'fa-th': displayMode >= NavigatorSearchResultViewDisplayMode.THUMBNAILS })}></i>
        //         </div>
        //         { isExtended &&
        //             <div className={ 'nitro-navigator-result-list row row-cols-' + classNames({ '1': (displayMode === NavigatorSearchResultViewDisplayMode.LIST), '2': (displayMode >= NavigatorSearchResultViewDisplayMode.THUMBNAILS) }) }>
        //                 { searchResult.rooms.length > 0 && searchResult.rooms.map((room, index) =>
        //                     {
        //                         return <NavigatorSearchResultItemView key={ index } roomData={ room } />
        //                     }) }
        //             </div> }
        //     </div>
        // </div>
        // <div className="nitro-navigator-result-list p-2">
        //     <div className="d-flex mb-2 small cursor-pointer" onClick={ toggleList }>
        //         <i className={ "fas " + classNames({ 'fa-plus': !isExtended, 'fa-minus': isExtended })}></i>
        //         <div className="align-self-center w-100 ml-2">{ LocalizeText(getListCode()) }</div>
        //         <i className={ "fas " + classNames({ 'fa-bars': displayMode === NavigatorResultListViewDisplayMode.LIST, 'fa-th': displayMode >= NavigatorResultListViewDisplayMode.THUMBNAILS })} onClick={ toggleDisplayMode }></i>
        //     </div>
        //     <div className={ 'row mr-n2 row-cols-' + classNames({ '1': displayMode === NavigatorResultListViewDisplayMode.LIST, '2': displayMode >= NavigatorResultListViewDisplayMode.THUMBNAILS }) }>
        //         { isExtended && resultList && resultList.rooms.map((room, index) =>
        //             {
        //                 return <NavigatorResultView key={ index } result={ room } />
        //             })
        //         }
        //     </div>
        // </div>
    );
}
