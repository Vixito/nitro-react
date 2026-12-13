import { MouseEventType } from '@nitrots/nitro-renderer';
import { FC, MouseEvent, useMemo, useState } from 'react';
import { IPurchasableOffer, Offer, Product, ProductTypeEnum } from '../../../../../api';
import { LayoutAvatarImageView, LayoutGridItem, LayoutGridItemProps } from '../../../../../common';
import { useCatalog } from '../../../../../hooks';

interface CatalogGridOfferViewProps extends LayoutGridItemProps
{
    offer: IPurchasableOffer;
    selectOffer: (offer: IPurchasableOffer) => void;
}

export const CatalogGridOfferView: FC<CatalogGridOfferViewProps> = props =>
{
    const { offer = null, selectOffer = null, itemActive = false, ...rest } = props;
    const [ isMouseDown, setMouseDown ] = useState(false);
    const { requestOfferToMover = null, currentPage = null } = useCatalog();

    const nonAddonProducts = useMemo(() =>
    {
        if(!offer?.products) return [];
        return Product.stripAddonProducts(offer.products);
    }, [ offer ]);

    const iconUrl = useMemo(() =>
    {
        if(!offer.product) return null;

        if(nonAddonProducts.length > 1)
        {
            return '/game/swf/c_images/catalogue/icon_84.png';
        }

        return offer.product.getIconUrl(offer);
    }, [ offer, nonAddonProducts ]);

    const totalCount = useMemo(() =>
    {
        if(!offer) return 1;

        if(nonAddonProducts.length > 1)
        {
            return nonAddonProducts.reduce((acc, p) => acc + (p.productCount || 1), 0);
        }

        return ((offer.pricingModel === Offer.PRICING_MODEL_MULTI) ? offer.product.productCount : 1);
    }, [ offer, nonAddonProducts ]);

    const onMouseEvent = (event: MouseEvent) =>
    {
        switch(event.type)
        {
            case MouseEventType.MOUSE_DOWN:
                if(event.button !== 0) return;
                selectOffer(offer);
                setMouseDown(true);
                return;
            case MouseEventType.MOUSE_UP:
                setMouseDown(false);
                return;
            case 'mouseleave':
            case MouseEventType.ROLL_OUT:
                if(!isMouseDown) return;

                setMouseDown(false);
                requestOfferToMover(offer);
                return;
        }
    }

    const product = offer.product;

    if(!product) return null;

    const isUniqueLimited = Boolean(product.isUniqueLimitedItem || (product.uniqueLimitedItemSeriesSize > 0));
    const isSoldOut = Boolean((isUniqueLimited && product.uniqueLimitedItemsLeft === 0) || currentPage?.pageId === 761 || offer.page?.pageId === 761);

    return (
        <LayoutGridItem title={ offer.localizationName } itemImage={ iconUrl } itemCount={ totalCount } itemUniqueSoldout={ isSoldOut } itemUniqueNumber={ isUniqueLimited ? product.uniqueLimitedItemSeriesSize : -2 } itemActive={ itemActive } onMouseDown={ onMouseEvent } onMouseUp={ onMouseEvent } onMouseLeave={ onMouseEvent } { ...rest }>
            { (offer.product.productType === ProductTypeEnum.ROBOT) &&
                <LayoutAvatarImageView figure={ offer.product.extraParam } headOnly={ true } direction={ 3 } /> }
        </LayoutGridItem>
    );
}
