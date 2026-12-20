import { MouseEventType } from '@nitrots/nitro-renderer';
import { FC, MouseEvent, useState } from 'react';
import { attemptItemPlacement, GroupItem } from '../../../../api';
import { LayoutGridItem } from '../../../../common';
import { useInventoryFurni } from '../../../../hooks';
import { useEraTheme } from '../../../../hooks/era/useEraTheme';

const UNTRADEABLE_LOCK_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14' shape-rendering='crispEdges'%3E%3Crect x='0' y='0' width='14' height='14' fill='%23000000'/%3E%3Crect x='1' y='1' width='12' height='12' fill='%23eb7d1c'/%3E%3Crect x='1' y='1' width='12' height='1' fill='%23ffaa4a'/%3E%3Crect x='5' y='3' width='4' height='4' fill='%23000000'/%3E%3Crect x='6' y='4' width='2' height='2' fill='%23eb7d1c'/%3E%3Crect x='6' y='7' width='2' height='4' fill='%23000000'/%3E%3C/svg%3E";

export const InventoryFurnitureItemView: FC<{ groupItem: GroupItem }> = props =>
{
    const { groupItem = null, ...rest } = props;
    const { currentEra } = useEraTheme();
    const [ isMouseDown, setMouseDown ] = useState(false);
    const { selectedItem = null, setSelectedItem = null } = useInventoryFurni();

    const onMouseEvent = (event: MouseEvent) =>
    {
        switch(event.type)
        {
            case MouseEventType.MOUSE_DOWN:
                setSelectedItem(groupItem);
                setMouseDown(true);
                return;
            case MouseEventType.MOUSE_UP:
                setMouseDown(false);
                return;
            case MouseEventType.ROLL_OUT:
                if(!isMouseDown || !(groupItem === selectedItem)) return;

                attemptItemPlacement(groupItem);
                return;
            case 'dblclick':
                attemptItemPlacement(groupItem);
                return;
        }
    }

    const count = groupItem.getUnlockedCount();

    return (
        <LayoutGridItem className={ !count ? 'opacity-0-5 ' : '' } itemImage={ groupItem.iconUrl } itemCount={ groupItem.getUnlockedCount() } itemActive={ (groupItem === selectedItem) } itemUniqueNumber={ groupItem.stuffData.uniqueNumber } itemUnseen={ groupItem.hasUnseenItems } onMouseDown={ onMouseEvent } onMouseUp={ onMouseEvent } onMouseOut={ onMouseEvent } onDoubleClick={ onMouseEvent } { ...rest }>
            { (currentEra === 'flash2012' && !groupItem.isTradeable) && (
                <img
                    src={ UNTRADEABLE_LOCK_SVG }
                    alt="No intercambiable"
                    title="No intercambiable"
                    className="inventory-untradeable-lock"
                />
            ) }
        </LayoutGridItem>
    );
}
