import { FC, MouseEvent, useCallback } from 'react';
import { CreateLinkEvent } from '../../../../../api';
import { CatalogLayoutProps } from './CatalogLayout.types';

export const CatalogLayoutInfoLoyaltyView: FC<CatalogLayoutProps> = props =>
{
    const { page = null } = props;

    const handleContentClick = useCallback((event: MouseEvent<HTMLDivElement>) =>
    {
        const target = (event.target as HTMLElement)?.closest?.('a');
        if(!target) return;

        const href = (target.getAttribute('href') || '').trim();
        if(!href) return;

        if(href.toLowerCase().startsWith('event:'))
        {
            event.preventDefault();
            event.stopPropagation();
            const link = href.slice(6).replace(/^\/+/, '');
            if(link) CreateLinkEvent(link);
        }
    }, []);

    return (
        <div className="h-100 nitro-catalog-layout-info-loyalty text-black d-flex flex-row">
            <div className="overflow-auto h-100 d-flex flex-column info-loyalty-content" onClick={ handleContentClick }>
                <div dangerouslySetInnerHTML={ { __html: page.localization.getText(0) } } />
            </div>
        </div>
    );
}
