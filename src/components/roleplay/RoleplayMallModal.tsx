import { FC, useCallback, useEffect, useState } from 'react';
import { FaCrown, FaLock, FaSearch, FaShoppingBag, FaTimes } from 'react-icons/fa';
import { GetRoomEngine } from '../../api';

export interface MallCatalogItem
{
    itemId: number;
    spriteId: number;
    itemName: string;
    publicName: string;
    type: string;
    width: number;
    length: number;
    allowSit: boolean;
    allowLay: boolean;
    pageCaption: string;
    price: number;
    minLevel: number;
    tierLabel: string;
    soldCount: number;
    locked: boolean;
}

interface RoleplayMallModalProps
{
    zone: 'mall' | 'luxury';
    roomId: number;
    cash: number;
    bank: number;
    playerLevel: number;
    onClose: () => void;
    onPurchased: (state: any, message: string) => void;
    onToast: (type: 'ok' | 'err' | 'warn', text: string) => void;
}

const MALL_CATS = [
    { id: 'all', label: 'Todo' },
    { id: 'seating', label: 'Asientos' },
    { id: 'bedroom', label: 'Camas' },
    { id: 'tables', label: 'Mesas' },
    { id: 'tech', label: 'Tecnología' },
    { id: 'decor', label: 'Decoración' },
    { id: 'outdoor', label: 'Exterior y Suelos' },
    { id: 'walls', label: 'Paredes' }
];

const LUXURY_CATS = [
    { id: 'all', label: 'Toda la Galería' },
    { id: 'gold', label: 'Colección Oro (Nv.5+)' },
    { id: 'classic_rare', label: 'Rares Clásicos (Nv.8+)' },
    { id: 'ltd', label: 'Edición Maestra / LTD (Nv.12+)' }
];

function getFurniIcon(spriteId: number, type: string): string
{
    try
    {
        const engine = GetRoomEngine();
        if(!engine || !spriteId) return '';
        return type === 'i'
            ? (engine.getFurnitureWallIconUrl(spriteId) || '')
            : (engine.getFurnitureFloorIconUrl(spriteId) || '');
    }
    catch (_)
    {
        return '';
    }
}

export const RoleplayMallModal: FC<RoleplayMallModalProps> = ({
    zone,
    roomId,
    cash,
    bank,
    playerLevel,
    onClose,
    onPurchased,
    onToast
}) =>
{
    const [ category, setCategory ] = useState<string>('all');
    const [ searchInput, setSearchInput ] = useState<string>('');
    const [ queryText, setQueryText ] = useState<string>('');
    const [ page, setPage ] = useState<number>(1);
    const [ totalPages, setTotalPages ] = useState<number>(1);
    const [ totalItems, setTotalItems ] = useState<number>(0);
    const [ items, setItems ] = useState<MallCatalogItem[]>([]);
    const [ loading, setLoading ] = useState<boolean>(false);
    const [ buyingId, setBuyingId ] = useState<number>(0);
    const [ paymentMethod, setPaymentMethod ] = useState<'bank' | 'cash'>(bank >= cash ? 'bank' : 'cash');
    const [ quantities, setQuantities ] = useState<Record<number, number>>({});

    const isLuxury = zone === 'luxury';
    const cats = isLuxury ? LUXURY_CATS : MALL_CATS;

    useEffect(() =>
    {
        const t = window.setTimeout(() =>
        {
            setPage(1);
            setQueryText(searchInput.trim());
        }, 280);
        return () => window.clearTimeout(t);
    }, [ searchInput ]);

    useEffect(() =>
    {
        setCategory('all');
        setPage(1);
        setSearchInput('');
        setQueryText('');
    }, [ zone ]);

    const fetchCatalog = useCallback(async () =>
    {
        setLoading(true);
        try
        {
            const qs = new URLSearchParams({
                zone,
                category,
                q: queryText,
                page: String(page)
            });
            const res = await fetch(`/api/rp/mall/catalog?${ qs.toString() }`, { credentials: 'include' });
            const json = await res.json();
            if(json?.success)
            {
                setItems(json.items || []);
                setTotalPages(Number(json.totalPages || 1));
                setTotalItems(Number(json.total || 0));
            }
            else
            {
                onToast('err', json?.error || 'No se pudo cargar el catálogo de la tienda.');
            }
        }
        catch (_)
        {
            onToast('err', 'Error de conexión cargando la tienda.');
        }
        finally
        {
            setLoading(false);
        }
    }, [ zone, category, queryText, page, onToast ]);

    useEffect(() =>
    {
        fetchCatalog();
    }, [ fetchCatalog ]);

    const handleBuy = async (item: MallCatalogItem) =>
    {
        if(buyingId > 0 || item.locked) return;
        const qty = isLuxury ? 1 : Math.max(1, Math.min(10, quantities[item.itemId] || 1));
        setBuyingId(item.itemId);
        try
        {
            const res = await fetch('/api/rp/mall/buy', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    zone,
                    itemId: item.itemId,
                    quantity: qty,
                    paymentMethod,
                    currentRoomId: roomId
                })
            });
            const json = await res.json();
            if(!res.ok || !json?.success)
            {
                onToast('err', json?.error || 'No se pudo completar la compra.');
            }
            else
            {
                onPurchased(json.state, json.message || 'Compra realizada.');
                if(isLuxury) fetchCatalog();
            }
        }
        catch (_)
        {
            onToast('err', 'Error al procesar la compra.');
        }
        finally
        {
            setBuyingId(0);
        }
    };

    const availableFunds = paymentMethod === 'bank' ? bank : cash;

    return (
        <div className={ `rp-mall-backdrop ${ isLuxury ? 'is-luxury' : '' }` } onClick={ onClose }>
            <section className={ `rp-mall-modal ${ isLuxury ? 'is-luxury' : '' }` } onClick={ e => e.stopPropagation() }>
                <header className="rp-mall-header">
                    <div className="rp-mall-title-wrap">
                        { isLuxury ? <FaCrown className="rp-mall-ico is-gold" /> : <FaShoppingBag className="rp-mall-ico" /> }
                        <div>
                            <h3>{ isLuxury ? 'Galería de Exclusivos (VIP)' : 'Centro Comercial Habbten · Mueblería RP' }</h3>
                            <p>
                                { isLuxury
                                    ? 'Piezas raras y de colección en economía RP. Requieren nivel y prestigio.'
                                    : 'Compra mobiliario real con dinero RP para decorar tu apartamento o propiedad.' }
                            </p>
                        </div>
                    </div>
                    <button type="button" className="rp-mall-close" onClick={ onClose } title="Cerrar">
                        <FaTimes />
                    </button>
                </header>

                <div className="rp-mall-toolbar">
                    <div className="rp-mall-search">
                        <FaSearch />
                        <input
                            type="text"
                            value={ searchInput }
                            onChange={ e => setSearchInput(e.target.value) }
                            placeholder={ isLuxury ? 'Buscar trono, dragón, mode oro...' : 'Buscar sofá, silla, cama, mesa, lámpara...' } />
                    </div>

                    <div className="rp-mall-pay-switch">
                        <button
                            type="button"
                            className={ paymentMethod === 'bank' ? 'is-active' : '' }
                            onClick={ () => setPaymentMethod('bank') }>
                            Banco: <b>${ bank.toLocaleString() }</b>
                        </button>
                        <button
                            type="button"
                            className={ paymentMethod === 'cash' ? 'is-active' : '' }
                            onClick={ () => setPaymentMethod('cash') }>
                            Efectivo: <b>${ cash.toLocaleString() }</b>
                        </button>
                    </div>
                </div>

                <div className="rp-mall-cats">
                    { cats.map(c => (
                        <button
                            key={ c.id }
                            type="button"
                            className={ `rp-mall-cat-chip ${ category === c.id ? 'is-active' : '' }` }
                            onClick={ () => { setCategory(c.id); setPage(1); } }>
                            { c.label }
                        </button>
                    )) }
                </div>

                <div className="rp-mall-grid-wrap">
                    { loading ? (
                        <div className="rp-mall-empty">Cargando catálogo de la tienda...</div>
                    ) : items.length === 0 ? (
                        <div className="rp-mall-empty">No se encontraron muebles con ese filtro.</div>
                    ) : (
                        <div className="rp-mall-grid">
                            { items.map(item =>
                            {
                                const qty = isLuxury ? 1 : (quantities[item.itemId] || 1);
                                const total = item.price * qty;
                                const canAfford = availableFunds >= total;
                                const iconUrl = getFurniIcon(item.spriteId, item.type);
                                return (
                                    <div key={ item.itemId } className={ `rp-mall-card ${ item.locked ? 'is-locked' : '' } ${ isLuxury ? 'is-luxury' : '' }` }>
                                        <div className="rp-mall-card-top">
                                            <span className="rp-mall-tier">{ item.tierLabel }</span>
                                            <span className="rp-mall-dim">{ item.type === 'i' ? 'Pared' : `${ item.width }×${ item.length }` }</span>
                                        </div>
                                        <div className="rp-mall-thumb">
                                            { iconUrl ? <img src={ iconUrl } alt={ item.publicName } /> : <FaShoppingBag /> }
                                        </div>
                                        <div className="rp-mall-name" title={ item.publicName }>{ item.publicName }</div>
                                        <div className="rp-mall-meta">
                                            <span className="rp-mall-price">${ total.toLocaleString() }</span>
                                            { isLuxury && item.minLevel > 1 && (
                                                <span className={ `rp-mall-lvl ${ item.locked ? 'is-missing' : '' }` }>
                                                    { item.locked && <FaLock style={ { marginRight: 3 } } /> }
                                                    Nv.{ item.minLevel }
                                                </span>
                                            ) }
                                        </div>
                                        { isLuxury && item.soldCount > 0 && (
                                            <div className="rp-mall-sold">Ediciones vendidas en ciudad: { item.soldCount }</div>
                                        ) }
                                        <div className="rp-mall-buy-row">
                                            { !isLuxury && (
                                                <select
                                                    className="rp-mall-qty"
                                                    value={ qty }
                                                    onChange={ e => setQuantities(prev => ({ ...prev, [item.itemId]: Number(e.target.value) })) }>
                                                    { [ 1, 2, 3, 5, 10 ].map(n => <option key={ n } value={ n }>x{ n }</option>) }
                                                </select>
                                            ) }
                                            <button
                                                type="button"
                                                className={ `rp-mall-buy-btn ${ isLuxury ? 'is-gold' : '' }` }
                                                disabled={ item.locked || !canAfford || buyingId > 0 }
                                                onClick={ () => handleBuy(item) }>
                                                { buyingId === item.itemId
                                                    ? 'Comprando...'
                                                    : item.locked
                                                        ? `Req. Nivel ${ item.minLevel } (tienes ${ playerLevel })`
                                                        : !canAfford
                                                            ? 'Sin saldo'
                                                            : 'Comprar' }
                                            </button>
                                        </div>
                                    </div>
                                );
                            }) }
                        </div>
                    ) }
                </div>

                <footer className="rp-mall-footer">
                    <span>{ totalItems.toLocaleString() } muebles disponibles · Página { page } de { totalPages }</span>
                    <div className="rp-mall-pager">
                        <button type="button" disabled={ page <= 1 || loading } onClick={ () => setPage(p => Math.max(1, p - 1)) }>Anterior</button>
                        <button type="button" disabled={ page >= totalPages || loading } onClick={ () => setPage(p => Math.min(totalPages, p + 1)) }>Siguiente</button>
                    </div>
                </footer>
            </section>
        </div>
    );
};
