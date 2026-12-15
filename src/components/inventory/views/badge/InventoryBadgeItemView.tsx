import { FC, PropsWithChildren, useEffect, useRef } from 'react';
import { UnseenItemCategory } from '../../../../api';
import { LayoutBadgeImageView, LayoutGridItem } from '../../../../common';
import { useInventoryBadges, useInventoryUnseenTracker } from '../../../../hooks';

export const InventoryBadgeItemView: FC<PropsWithChildren<{ badgeCode: string }>> = props =>
{
    const { badgeCode = null, children = null, ...rest } = props;
    const { selectedBadgeCode = null, setSelectedBadgeCode = null, toggleBadge = null, getBadgeId = null } = useInventoryBadges();
    const { isUnseen = null } = useInventoryUnseenTracker();
    const unseen = isUnseen(UnseenItemCategory.BADGE, getBadgeId(badgeCode));
    const itemRef = useRef<HTMLDivElement | null>(null);
    const isSelected = (selectedBadgeCode === badgeCode);

    useEffect(() =>
    {
        if(!isSelected || !itemRef.current) return;

        itemRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [ isSelected ]);

    return (
        <LayoutGridItem innerRef={ itemRef } itemActive={ isSelected } itemUnseen={ unseen } onMouseDown={ event => setSelectedBadgeCode(badgeCode) } onDoubleClick={ event => toggleBadge(selectedBadgeCode) } { ...rest }>
            <LayoutBadgeImageView badgeCode={ badgeCode } />
            { children }
        </LayoutGridItem>
    );
}