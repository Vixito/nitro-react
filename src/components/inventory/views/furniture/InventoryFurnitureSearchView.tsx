import { Dispatch, FC, SetStateAction, useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { GroupItem, LocalizeText } from '../../../../api';
import { Button, Flex } from '../../../../common';

export interface InventoryFurnitureSearchViewProps
{
    groupItems: GroupItem[];
    setGroupItems: Dispatch<SetStateAction<GroupItem[]>>;
}

export const InventoryFurnitureSearchView: FC<InventoryFurnitureSearchViewProps> = props =>
{
    const { groupItems = [], setGroupItems = null } = props;
    const [ searchValue, setSearchValue ] = useState('');
    const [ filterType, setFilterType ] = useState<'all' | 'floor' | 'wall'>('all');

    useEffect(() =>
    {
        let filteredGroupItems = [ ...groupItems ];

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
    }, [ groupItems, setGroupItems, searchValue, filterType ]);

    return (
        <Flex gap={ 1 } className="inventory-search-bar-2012">
            <input
                type="text"
                className="form-control form-control-sm inventory-search-input"
                placeholder={ LocalizeText('generic.search') }
                value={ searchValue }
                onChange={ event => setSearchValue(event.target.value) }
            />
            <select
                className="form-select form-select-sm inventory-type-select"
                value={ filterType }
                onChange={ event => setFilterType(event.target.value as 'all' | 'floor' | 'wall') }
            >
                <option value="all">Cualquier tipo</option>
                <option value="floor">Furnis de suelo</option>
                <option value="wall">Furnis de pared</option>
            </select>
            <Button variant="primary" className="inventory-search-btn">
                <FaSearch className="fa-icon" />
            </Button>
        </Flex>
    );
}
