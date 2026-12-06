import { PurchaseFromCatalogComposer } from '@nitrots/nitro-renderer';
import { FC, useEffect, useState } from 'react';
import { GetConfiguration, SendMessageComposer } from '../../../../../api';
import { AutoGrid, Button, Column, Flex, LayoutGridItem, Text } from '../../../../../common';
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

    const handleRebuy = (item: RecentPurchaseItem) =>
    {
        if(!item || !item.pageId || !item.catalogItemId) return;
        SendMessageComposer(new PurchaseFromCatalogComposer(item.pageId, item.catalogItemId, '', 1));
        setStatusMsg(`Compra enviada: ${ item.catalogName }`);
        window.setTimeout(() => setStatusMsg(''), 2500);
    };

    return (
        <Column grow gap={ 2 } overflow="hidden" className="text-black">
            <Flex justifyContent="between" alignItems="center" className="bg-muted rounded px-2 py-1">
                <Text bold small>Tus compras más recientes en la tienda</Text>
                { statusMsg && <Text small variant="success">{ statusMsg }</Text> }
            </Flex>
            { loading ? (
                <Flex center grow>
                    <Text small muted>Cargando historial de compras...</Text>
                </Flex>
            ) : items.length === 0 ? (
                <Flex center grow className="bg-muted rounded p-3 text-center">
                    <Text small muted>Aún no tienes compras recientes registradas. Los furnis que compres aparecerán aquí para adquirirlos de nuevo al instante.</Text>
                </Flex>
            ) : (
                <Flex grow gap={ 2 } overflow="hidden">
                    <Column grow overflow="hidden">
                        <AutoGrid columnCount={ 5 } className="h-100">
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
                    </Column>
                    { selected && (
                        <Column style={{ width: '165px', flexShrink: 0 }} className="bg-muted rounded p-2 justify-content-between">
                            <Column gap={ 2 } alignItems="center" className="text-center">
                                <img
                                    src={ getIconUrl(selected.itemName) }
                                    alt={ selected.catalogName }
                                    style={{ maxWidth: '52px', maxHeight: '52px', imageRendering: 'pixelated' }}
                                />
                                <Text bold small>{ selected.catalogName }</Text>
                                <Text small muted>
                                    { selected.costCredits > 0 ? `${ selected.costCredits } créditos` : '' }
                                    { selected.costCredits > 0 && selected.costPoints > 0 ? ' + ' : '' }
                                    { selected.costPoints > 0 ? `${ selected.costPoints } ${ selected.pointsType === 5 ? 'diamantes' : 'duckets' }` : '' }
                                    { selected.costCredits === 0 && selected.costPoints === 0 ? 'Gratis' : '' }
                                </Text>
                            </Column>
                            <Button fullWidth variant="success" onClick={ () => handleRebuy(selected) }>
                                Comprar de nuevo
                            </Button>
                        </Column>
                    ) }
                </Flex>
            ) }
        </Column>
    );
}
