import { BadgeImageReadyEvent, NitroSprite, TextureUtils } from '@nitrots/nitro-renderer';
import { CSSProperties, FC, MouseEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GetConfiguration, GetSessionDataManager, LocalizeBadgeDescription, LocalizeBadgeName, LocalizeText } from '../../api';
import { getBadgeRarityCategory } from '../../api/badge/GetBadgeRarityCategory';
import { useIsMobile } from '../../hooks/mobile/useIsMobile';
import { Base, BaseProps } from '../Base';

const MOBILE_BADGE_POPUP_EVENT = 'habbten-mobile-badge-popup';
let nextBadgePopupUid = 1;

export interface LayoutBadgeImageViewProps extends BaseProps<HTMLDivElement>
{
    badgeCode: string;
    isGroup?: boolean;
    showInfo?: boolean;
    customTitle?: string;
    isGrayscale?: boolean;
    scale?: number;
}

export const LayoutBadgeImageView: FC<LayoutBadgeImageViewProps> = props =>
{
    const { badgeCode = null, isGroup = false, showInfo = false, customTitle = null, isGrayscale = false, scale = 1, classNames = [], style = {}, children = null, onClick = null, innerRef = null, ...rest } = props;
    const [ imageElement, setImageElement ] = useState<HTMLImageElement>(null);
    const isMobile = useIsMobile();
    const localRef = useRef<HTMLDivElement>(null);
    const activeRef = innerRef || localRef;
    const tooltipRef = useRef<HTMLDivElement>(null);
    const popupUidRef = useRef<number>(nextBadgePopupUid++);
    const [ mobilePopup, setMobilePopup ] = useState<{ right: number; top: number; maxWidth: number; anchorY: number; arrowTop: number }>(null);

    const infoEnabled = Boolean(showInfo && GetConfiguration<boolean>('badge.descriptions.enabled', true));
    const useMobilePortalTooltip = isMobile && infoEnabled && !isGroup;

    const getClassNames = useMemo(() =>
    {
        const newClassNames: string[] = [ 'badge-image' ];

        if(isGroup) newClassNames.push('group-badge');

        if(isGrayscale) newClassNames.push('grayscale');

        if(useMobilePortalTooltip) newClassNames.push('cursor-pointer');

        if(classNames.length) newClassNames.push(...classNames);

        return newClassNames;
    }, [ classNames, isGroup, isGrayscale, useMobilePortalTooltip ]);

    const getStyle = useMemo(() =>
    {
        let newStyle: CSSProperties = {};

        if(imageElement)
        {
            const rawUrl = GetConfiguration<string>('badge.asset.url').replace('%badgename%', badgeCode.toString());
            const sep = rawUrl.includes('?') ? '&' : '?';
            const badgeUrl = /^ADM(_HH[A-Z]{2})?$/i.test(String(badgeCode || '')) ? `${ rawUrl }${ sep }v=habbten2` : rawUrl;
            newStyle.backgroundImage = `url(${ (isGroup) ? imageElement.src : badgeUrl })`;
            newStyle.width = imageElement.width;
            newStyle.height = imageElement.height;

            if(scale !== 1)
            {
                newStyle.transform = `scale(${ scale })`;

                if(!(scale % 1)) newStyle.imageRendering = 'pixelated';

                newStyle.width = (imageElement.width * scale);
                newStyle.height = (imageElement.height * scale);
            }
        }

        if(Object.keys(style).length) newStyle = { ...newStyle, ...style };

        return newStyle;
    }, [ imageElement, scale, style ]);

    useEffect(() =>
    {
        if(!badgeCode || !badgeCode.length) return;

        let didSetBadge = false;

        const onBadgeImageReadyEvent = (event: BadgeImageReadyEvent) =>
        {
            if(event.badgeId !== badgeCode) return;

            const element = TextureUtils.generateImage(new NitroSprite(event.image));

            element.onload = () => setImageElement(element);

            didSetBadge = true;

            GetSessionDataManager().events.removeEventListener(BadgeImageReadyEvent.IMAGE_READY, onBadgeImageReadyEvent);
        }

        GetSessionDataManager().events.addEventListener(BadgeImageReadyEvent.IMAGE_READY, onBadgeImageReadyEvent);

        const texture = isGroup ? GetSessionDataManager().getGroupBadgeImage(badgeCode) : GetSessionDataManager().getBadgeImage(badgeCode);

        if(texture && !didSetBadge)
        {
            const element = TextureUtils.generateImage(new NitroSprite(texture));

            element.onload = () => setImageElement(element);
        }

        return () => GetSessionDataManager().events.removeEventListener(BadgeImageReadyEvent.IMAGE_READY, onBadgeImageReadyEvent);
    }, [ badgeCode, isGroup ]);

    const computePopupPosition = useCallback(() =>
    {
        const el = activeRef.current;
        if(!el) return null;

        const rect = el.getBoundingClientRect();
        const cardRect = el.closest('.nitro-infostand')?.getBoundingClientRect();
        const anchorLeft = cardRect ? cardRect.left : rect.left;
        const anchorY = rect.top + (rect.height / 2);
        const right = Math.max(8, Math.round(window.innerWidth - anchorLeft + 10));
        const maxWidth = Math.max(148, Math.min(215, Math.round(anchorLeft - 18)));
        const top = Math.max(54, Math.min(window.innerHeight - 96, Math.round(anchorY - 22)));
        const arrowTop = Math.max(10, Math.min(36, Math.round(anchorY - top - 6)));

        return { right, top, maxWidth, anchorY, arrowTop };
    }, []);

    useEffect(() =>
    {
        if(!mobilePopup) return;

        const handleOtherPopup = (e: CustomEvent<number>) =>
        {
            if(e.detail !== popupUidRef.current) setMobilePopup(null);
        };

        const handleOutsidePointer = (e: Event) =>
        {
            const target = e.target as Node;
            if(activeRef.current?.contains(target) || tooltipRef.current?.contains(target)) return;
            setMobilePopup(null);
        };

        const handleDismiss = () => setMobilePopup(null);

        window.addEventListener(MOBILE_BADGE_POPUP_EVENT as any, handleOtherPopup);
        document.addEventListener('pointerdown', handleOutsidePointer, true);
        window.addEventListener('resize', handleDismiss);
        window.addEventListener('scroll', handleDismiss, true);

        return () =>
        {
            window.removeEventListener(MOBILE_BADGE_POPUP_EVENT as any, handleOtherPopup);
            document.removeEventListener('pointerdown', handleOutsidePointer, true);
            window.removeEventListener('resize', handleDismiss);
            window.removeEventListener('scroll', handleDismiss, true);
        };
    }, [ mobilePopup ]);

    useEffect(() =>
    {
        setMobilePopup(null);
    }, [ badgeCode, isMobile ]);

    useLayoutEffect(() =>
    {
        if(!mobilePopup || !tooltipRef.current) return;

        const h = tooltipRef.current.offsetHeight;
        if(!h) return;

        const minTop = 54;
        const maxTop = Math.max(minTop, window.innerHeight - 62 - h);
        const idealTop = Math.round(mobilePopup.anchorY - Math.min(24, h / 2));
        const clampedTop = Math.max(minTop, Math.min(maxTop, idealTop));
        const arrowTop = Math.max(10, Math.min(h - 18, Math.round(mobilePopup.anchorY - clampedTop - 6)));

        if(clampedTop !== mobilePopup.top || arrowTop !== mobilePopup.arrowTop)
        {
            setMobilePopup(prev => prev ? { ...prev, top: clampedTop, arrowTop } : null);
        }
    }, [ mobilePopup ]);

    const handleClick = (event: MouseEvent<HTMLDivElement>) =>
    {
        if(onClick) onClick(event);

        if(isMobile && infoEnabled)
        {
            if(isGroup)
            {
                window.dispatchEvent(new CustomEvent(MOBILE_BADGE_POPUP_EVENT, { detail: -1 }));
                return;
            }

            event.stopPropagation();

            if(mobilePopup)
            {
                setMobilePopup(null);
                return;
            }

            const pos = computePopupPosition();
            if(pos)
            {
                window.dispatchEvent(new CustomEvent(MOBILE_BADGE_POPUP_EVENT, { detail: popupUidRef.current }));
                setMobilePopup(pos);
            }
        }
    };

    const badgeName = isGroup ? customTitle : LocalizeBadgeName(badgeCode);
    const rawDesc = isGroup ? LocalizeText('group.badgepopup.body') : LocalizeBadgeDescription(badgeCode);
    const hasDescription = Boolean(rawDesc && rawDesc.length > 0 && !rawDesc.startsWith('badge_desc_'));
    const rarity = useMemo(() => getBadgeRarityCategory(badgeCode, isGroup), [ badgeCode, isGroup ]);

    return (
        <>
            <Base innerRef={ activeRef } classNames={ getClassNames } style={ getStyle } onClick={ handleClick } { ...rest }>
                { (!isMobile && infoEnabled) &&
                    <Base className="badge-information text-black py-1 px-2 small">
                        <div className="badge-title fw-bold mb-1">{ badgeName }</div>
                        { hasDescription && <div className="badge-desc">{ rawDesc }</div> }
                        <div className="mt-1">
                            <span
                                className="badge-rarity-pill"
                                style={ { backgroundColor: rarity.bgColor, color: rarity.textColor } }
                            >
                                { rarity.label }
                            </span>
                        </div>
                    </Base> }
                { children }
            </Base>
            { (useMobilePortalTooltip && mobilePopup && typeof document !== 'undefined') && createPortal(
                <div
                    ref={ tooltipRef }
                    className="hmob-badge-tooltip"
                    onClick={ () => setMobilePopup(null) }
                    style={ {
                        right: `${ mobilePopup.right }px`,
                        top: `${ mobilePopup.top }px`,
                        maxWidth: `${ mobilePopup.maxWidth }px`,
                        '--arrow-top': `${ mobilePopup.arrowTop }px`
                    } as CSSProperties }
                >
                    <div className="hmob-badge-tooltip-title">{ badgeName }</div>
                    { hasDescription && <div className="hmob-badge-tooltip-desc">{ rawDesc }</div> }
                    <div className="mt-1">
                        <span
                            className="badge-rarity-pill"
                            style={ { backgroundColor: rarity.bgColor, color: rarity.textColor } }
                        >
                            { rarity.label }
                        </span>
                    </div>
                </div>,
                document.body
            ) }
        </>
    );
}
