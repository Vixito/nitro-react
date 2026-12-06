import { PurchaseFromCatalogComposer } from '@nitrots/nitro-renderer';
import { CSSProperties, FC, useEffect, useState } from 'react';
import { GetConfiguration, SendMessageComposer } from '../../../../../api';
import recentPurchasesEmptyImg from '../../../../../assets/images/catalog/recent_purchases_empty.png';
import { AutoGrid, Button, Column, Flex, LayoutGridItem, Text } from '../../../../../common';
import { useIsMobile } from '../../../../../hooks/mobile/useIsMobile';
import { useEraTheme } from '../../../../../hooks/era/useEraTheme';
import { CatalogLayoutProps } from './CatalogLayout.types';

interface RecentPurchaseItem
{
    catalogItemId: number;
    pageId: number;
    catalogName: string;
    itemName: string;
    costCredits: number;
    costPoints: number;
    pointsType: number;
    timestamp: number;
}

export const CatalogLayoutRecentPurchasesView: FC<CatalogLayoutProps> = () =>
{
    const { currentEra } = useEraTheme();
    const isMobile = useIsMobile();
    const [ items, setItems ] = useState<RecentPurchaseItem[]>([]);
    const [ selected, setSelected ] = useState<RecentPurchaseItem | null>(null);
    const [ loading, setLoading ] = useState(true);
    const [ statusMsg, setStatusMsg ] = useState('');

    useEffect(() =>
    {
        let alive = true;
        setLoading(true);
        fetch('/api/client/recent-purchases', { credentials: 'include' })
            .then(r => r.json())
            .then(json =>
            {
                if(!alive) return;
                const list: RecentPurchaseItem[] = Array.isArray(json?.items) ? json.items : [];
                setItems(list);
                setSelected(list[0] || null);
            })
            .catch(() =>
            {
                if(alive) setItems([]);
            })
            .finally(() =>
            {
                if(alive) setLoading(false);
            });
        return () => { alive = false; };
    }, []);

    const getIconUrl = (itemName: string) =>
    {
        const tpl = GetConfiguration<string>('furni.asset.icon.url', '/game/swf/dcr/hof_furni/icons/%libname%%param%_icon.png');
        const parts = String(itemName || '').split('*');
        const lib = parts[0] || '';
        const param = parts[1] ? `_${ parts[1] }` : '';
        return tpl.replace('%libname%', lib).replace('%param%', param);
    };

    const formatPrice = (item: RecentPurchaseItem) =>
    {
        const parts: string[] = [];
        if(item.costCredits > 0) parts.push(`${ item.costCredits } créditos`);
        if(item.costPoints > 0) parts.push(`${ item.costPoints } ${ item.pointsType === 5 ? 'diamantes' : 'duckets' }`);
        return parts.length > 0 ? parts.join(' + ') : 'Gratis';
    };

    const handleRebuy = (item: RecentPurchaseItem) =>
    {
        if(!item || !item.pageId || !item.catalogItemId) return;
        SendMessageComposer(new PurchaseFromCatalogComposer(item.pageId, item.catalogItemId, '', 1));
        setStatusMsg(`Compra enviada: ${ item.catalogName }`);
        window.setTimeout(() => setStatusMsg(''), 2500);
    };

    const summaryText = `¡Wow cuanto compras! Tienes un total de ${ items.length } furnis acumulados.`;

    const renderGridContent = (cols: number) => (
        loading ? (
            <Flex center className="h-100 w-100">
                <Text small muted>Cargando historial...</Text>
            </Flex>
        ) : items.length === 0 ? (
            <div className="h-100 w-100" />
        ) : (
            <AutoGrid columnCount={ cols } className="h-100">
                { items.map(item => (
                    <LayoutGridItem
                        key={ `${ item.catalogItemId }-${ item.timestamp }` }
                        title={ item.catalogName }
                        itemImage={ getIconUrl(item.itemName) }
                        itemActive={ selected?.catalogItemId === item.catalogItemId }
                        onClick={ () => setSelected(item) }
                    />
                )) }
            </AutoGrid>
        )
    );

    // Era 2012 (Flash): 2-column classic Flash layout
    if(currentEra === 'flash2012' && !isMobile)
    {
        return (
            <div className="f12-default-layout">
                <div className="f12-default-left">
                    <div className="f12-choose-label">Últimas Compras ({ items.length })</div>
                    <div className="f12-grid-wrap">
                        { renderGridContent(3) }
                    </div>
                </div>
                <div className="f12-default-right">
                    { !selected ? (
                        <div className="f12-empty-preview d-flex flex-column align-items-center justify-content-between h-100 py-2">
                            <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 gap-2">
                                <img
                                    src={ recentPurchasesEmptyImg }
                                    alt="Últimas compras"
                                    style={ { maxWidth: '185px', maxHeight: '140px', imageRendering: 'pixelated' } }
                                />
                                <Text center small muted>{ summaryText }</Text>
                            </div>
                            <button
                                type="button"
                                disabled
                                className="w-100"
                                style={ {
                                    background: 'linear-gradient(180deg, #deddd6 0%, #cac9c2 100%)',
                                    border: '1px solid #6b6a64',
                                    borderRadius: '4px',
                                    padding: '5px 8px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    color: '#3a3a37',
                                    cursor: 'default'
                                } }
                            >
                                ¡Selecciona un furni!
                            </button>
                        </div>
                    ) : (
                        <Column grow justifyContent="between" className="h-100 p-1">
                            <Column gap={ 2 } alignItems="center" className="text-center flex-grow-1 justify-content-center">
                                <img
                                    src={ getIconUrl(selected.itemName) }
                                    alt={ selected.catalogName }
                                    style={ { maxWidth: '64px', maxHeight: '64px', imageRendering: 'pixelated' } }
                                />
                                <div className="f12-offer-title">{ selected.catalogName }</div>
                                <Text small muted>{ formatPrice(selected) }</Text>
                                { statusMsg && <Text small variant="success">{ statusMsg }</Text> }
                            </Column>
                            <Button fullWidth variant="success" onClick={ () => handleRebuy(selected) }>
                                Comprar de nuevo
                            </Button>
                        </Column>
                    ) }
                </div>
            </div>
        );
    }

    // Era 2006 (Shockwave) & Era 2016 (Modern): Vertical classic layout matching reference
    const isShockwave = currentEra === 'shockwave2006';

    const gridBoxStyle: CSSProperties = isShockwave
        ? {
            background: '#e2e2e2',
            border: '1px solid #7a7a7a',
            boxShadow: 'inset 1px 1px 0 #c8c8c8',
            borderRadius: '2px',
            flex: '1 1 0',
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '6px'
        }
        : {
            background: '#d2d1ca',
            border: '1px solid #8a8983',
            boxShadow: 'inset 1px 1px 0 #b8b7b0, 0 1px 0 #ffffff',
            borderRadius: '4px',
            flex: '1 1 0',
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '4px'
        };

    const disabledBarStyle: CSSProperties = isShockwave
        ? {
            background: 'linear-gradient(180deg, #f4f4f4 0%, #dcdcdc 100%)',
            border: '1px solid #000000',
            boxShadow: 'inset 0 1px 0 #ffffff',
            borderRadius: '3px',
            padding: '5px 10px',
            fontSize: '9px',
            fontWeight: 700,
            color: '#222222',
            cursor: 'default',
            flexShrink: 0
        }
        : {
            background: 'linear-gradient(180deg, #dfded7 0%, #c9c8c1 100%)',
            border: '1px solid #595853',
            boxShadow: 'inset 0 1px 0 #f2f1ec',
            borderRadius: '4px',
            padding: '5px 10px',
            fontSize: '12px',
            fontWeight: 700,
            color: '#1e1e1c',
            cursor: 'default',
            flexShrink: 0
        };

    const actionBtnStyle: CSSProperties | undefined = isShockwave
        ? {
            background: 'linear-gradient(180deg, #ffffff 0%, #dcdcdc 100%)',
            border: '1px solid #000000',
            boxShadow: 'inset 0 1px 0 #ffffff, 0 1px 0 rgba(0, 0, 0, 0.15)',
            borderRadius: '3px',
            padding: '5px 12px',
            fontSize: '9px',
            fontWeight: 700,
            color: '#000000',
            cursor: 'pointer',
            flexShrink: 0
        }
        : undefined;

    return (
        <Column
            grow
            gap={ 2 }
            overflow="hidden"
            className="h-100 text-black"
            style={ isShockwave ? { padding: '6px 10px 10px 10px', boxSizing: 'border-box' } : { padding: '0 4px 4px 4px', boxSizing: 'border-box' } }
        >
            {/* Top preview / supermarket cashier scene */}
            <Flex
                column
                center
                gap={ 1 }
                style={ {
                    minHeight: isShockwave ? (selected ? '82px' : '125px') : '155px',
                    maxHeight: isShockwave ? '135px' : '170px',
                    flexShrink: 0,
                    padding: isShockwave ? '4px 0' : '2px 0'
                } }
                className="position-relative text-center"
            >
                { !selected ? (
                    <>
                        <img
                            src={ recentPurchasesEmptyImg }
                            alt="Últimas compras"
                            style={ {
                                maxWidth: isShockwave ? '150px' : '201px',
                                maxHeight: isShockwave ? '106px' : '140px',
                                imageRendering: 'pixelated'
                            } }
                        />
                        <Text small muted style={ { fontSize: isShockwave ? '9px' : '11px' } }>{ summaryText }</Text>
                    </>
                ) : (
                    <>
                        <img
                            src={ getIconUrl(selected.itemName) }
                            alt={ selected.catalogName }
                            style={ { maxWidth: isShockwave ? '44px' : '64px', maxHeight: isShockwave ? '44px' : '64px', imageRendering: 'pixelated' } }
                        />
                        <Text bold>{ selected.catalogName }</Text>
                        <Text small muted>{ formatPrice(selected) }</Text>
                        { statusMsg && <Text small variant="success">{ statusMsg }</Text> }
                    </>
                ) }
            </Flex>

            {/* Middle recessed catalog grid box */}
            <div style={ gridBoxStyle }>
                { renderGridContent(isShockwave ? 7 : 5) }
            </div>

            {/* Bottom action button bar */}
            { selected ? (
                isShockwave ? (
                    <button type="button" className="w-100" style={ actionBtnStyle } onClick={ () => handleRebuy(selected) }>
                        Comprar de nuevo ({ formatPrice(selected) })
                    </button>
                ) : (
                    <Button fullWidth variant="success" style={ { flexShrink: 0 } } onClick={ () => handleRebuy(selected) }>
                        Comprar de nuevo ({ formatPrice(selected) })
                    </Button>
                )
            ) : (
                <button type="button" disabled className="w-100" style={ disabledBarStyle }>
                    ¡Selecciona un furni!
                </button>
            ) }
        </Column>
    );
}
