import { Dispatch, FC, SetStateAction, useEffect, useRef, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { GroupItem, LocalizeText } from '../../../../api';
import { Button, Flex } from '../../../../common';
import { useEraTheme } from '../../../../hooks/era/useEraTheme';

export interface InventoryFurnitureSearchViewProps
{
    groupItems: GroupItem[];
    setGroupItems: Dispatch<SetStateAction<GroupItem[]>>;
}

interface DropdownOption<T extends string>
{
    value: T;
    label: string;
}

const STATUS_OPTIONS: DropdownOption<'all' | 'tradeable' | 'untradeable' | 'recyclable'>[] = [
    { value: 'all', label: 'Todos' },
    { value: 'tradeable', label: 'Intercambiables' },
    { value: 'untradeable', label: 'No intercambiables' },
    { value: 'recyclable', label: 'Reciclables' }
];

const TYPE_OPTIONS: DropdownOption<'all' | 'floor' | 'wall'>[] = [
    { value: 'all', label: 'Cualquier tipo' },
    { value: 'floor', label: 'Furnis de suelo' },
    { value: 'wall', label: 'Furnis de pared' }
];

function Flash2012Dropdown<T extends string>(props: {
    value: T;
    options: DropdownOption<T>[];
    onChange: (val: T) => void;
    className?: string;
})
{
    const { value, options, onChange, className = '' } = props;
    const [ open, setOpen ] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() =>
    {
        if(!open) return;
        const onDocDown = (e: MouseEvent) =>
        {
            if(wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onDocDown);
        return () => document.removeEventListener('mousedown', onDocDown);
    }, [ open ]);

    const active = options.find(o => o.value === value) || options[0];

    return (
        <div ref={ wrapRef } className={ `f2012-dropdown ${ open ? 'is-open' : '' } ${ className }` }>
            <button
                type="button"
                className="f2012-dropdown-trigger"
                onClick={ () => setOpen(prev => !prev) }
            >
                <span className="f2012-dropdown-label">{ active?.label || '' }</span>
                <span className="f2012-dropdown-caret" aria-hidden="true" />
            </button>
            { open && (
                <div className="f2012-dropdown-menu" role="listbox">
                    { options.map(opt => (
                        <button
                            key={ opt.value }
                            type="button"
                            role="option"
                            aria-selected={ opt.value === value }
                            className={ `f2012-dropdown-item ${ opt.value === value ? 'is-selected' : '' }` }
                            onClick={ () =>
                            {
                                onChange(opt.value);
                                setOpen(false);
                            } }
                        >
                            { opt.label }
                        </button>
                    )) }
                </div>
            ) }
        </div>
    );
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
            { isFlash2012 ? (
                <>
                    <Flash2012Dropdown
                        className="inventory-status-select"
                        value={ statusFilter }
                        options={ STATUS_OPTIONS }
                        onChange={ setStatusFilter }
                    />
                    <Flash2012Dropdown
                        className="inventory-type-select"
                        value={ filterType }
                        options={ TYPE_OPTIONS }
                        onChange={ setFilterType }
                    />
                </>
            ) : (
                <>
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
                </>
            ) }
        </Flex>
    );
}
