import { Dispatch, FC, SetStateAction, useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { GroupItem, LocalizeText } from '../../../../api';
import { Button, Flex } from '../../../../common';
import { useEraTheme } from '../../../../hooks/era/useEraTheme';

export interface InventoryFurnitureSearchViewProps
{
    groupItems: GroupItem[];
    setGroupItems: Dispatch<SetStateAction<GroupItem[]>>;
}

export const InventoryFurnitureSearchView: FC<InventoryFurnitureSearchViewProps> = props =>
{
    const { groupItems = [], setGroupItems = null } = props;
    const { currentEra } = useEraTheme();
    const isFlash2012 = currentEra === 'flash2012';
    const [ searchValue, setSearchValue ] = useState('');
    const [ statusFilter, setStatusFilter ] = useState<'all' | 'tradeable' | 'untradeable' | 'recyclable'>('all');
    const [ filterType, setFilterType ] = useState<'all' | 'floor' | 'wall'>('all');

    useEffect(() =>
    {
        let filteredGroupItems = [ ...groupItems ];

        if(statusFilter === 'tradeable')
        {
            filteredGroupItems = filteredGroupItems.filter(item => item.isTradeable);
        }
        else if(statusFilter === 'untradeable')
        {
            filteredGroupItems = filteredGroupItems.filter(item => !item.isTradeable);
        }
        else if(statusFilter === 'recyclable')
        {
            filteredGroupItems = filteredGroupItems.filter(item => item.isRecyclable);
        }

        if(filterType === 'floor')
        {
            filteredGroupItems = filteredGroupItems.filter(item => !item.isWallItem);
        }
        else if(filterType === 'wall')
        {
            filteredGroupItems = filteredGroupItems.filter(item => item.isWallItem);
        }

        if(searchValue && searchValue.length)
        {
            const comparison = searchValue.toLocaleLowerCase();

            filteredGroupItems = filteredGroupItems.filter(item => item.name.toLocaleLowerCase().includes(comparison));
        }

        setGroupItems(filteredGroupItems);
    }, [ groupItems, setGroupItems, searchValue, statusFilter, filterType ]);

    return (
        <Flex gap={ 1 } className="inventory-search-bar-2012">
            <input
                type="text"
                className="form-control form-control-sm inventory-search-input"
                placeholder={ isFlash2012 ? '' : LocalizeText('generic.search') }
                aria-label={ LocalizeText('generic.search') }
                value={ searchValue }
                onChange={ event => setSearchValue(event.target.value) }
            />
            { isFlash2012 && (
                <select
                    className="form-select form-select-sm inventory-status-select"
                    value={ statusFilter }
                    onChange={ event => setStatusFilter(event.target.value as 'all' | 'tradeable' | 'untradeable' | 'recyclable') }
                >
                    <option value="all">Todos</option>
                    <option value="tradeable">Intercambiables</option>
                    <option value="untradeable">No intercambiables</option>
                    <option value="recyclable">Reciclables</option>
                </select>
            ) }
            <select
                className="form-select form-select-sm inventory-type-select"
                value={ filterType }
                onChange={ event => setFilterType(event.target.value as 'all' | 'floor' | 'wall') }
            >
                <option value="all">Cualquier tipo</option>
                <option value="floor">Furnis de suelo</option>
                <option value="wall">Furnis de pared</option>
            </select>
            { !isFlash2012 && (
                <Button variant="primary" className="inventory-search-btn">
                    <FaSearch className="fa-icon" />
                </Button>
            ) }
        </Flex>
    );
}
