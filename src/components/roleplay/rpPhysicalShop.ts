export interface RpPhysicalShopOffer
{
    slug: string;
    name: string;
    price: number;
}

const NON_SHOP_KEYWORDS = [
    'floor', 'wall', 'tile', 'rug', 'carpet', 'mat', 'lamp', 'light', 'plant', 'tree',
    'flower', 'window', 'door', 'gate', 'fence', 'divider', 'chair', 'sofa', 'stool',
    'bench', 'table', 'poster', 'painting', 'picture', 'clock', 'sign', 'flag', 'grass',
    'road', 'street', 'pavement', 'curb', 'block', 'pillar', 'stair', 'bed'
];

export function getRpPhysicalShopOffer(roomId: number, furniName: string, className: string): RpPhysicalShopOffer | null
{
    const rawName = String(furniName || '').toLowerCase();
    const rawClass = String(className || '').toLowerCase();
    const hay = `${ rawName } ${ rawClass }`.trim();
    if(!hay) return null;

    if(hay.includes('coffee') || hay.includes('café') || hay.includes('cafe') || hay.includes('espresso') || hay.includes('mocha'))
    {
        return { slug: 'coffee', name: 'Café Expreso', price: 35 };
    }
    if(hay.includes('pizza') || hay.includes('pizzeria'))
    {
        return { slug: 'pizza', name: 'Pizza Familiar', price: 105 };
    }
    if(hay.includes('burger') || hay.includes('diner') || hay.includes('food') || hay.includes('hotdog') || hay.includes('donut'))
    {
        return { slug: 'burger', name: 'Hamburguesa Habbten', price: 60 };
    }
    if(hay.includes('vending') || hay.includes('soda') || hay.includes('cola') || hay.includes('drink') || hay.includes('fridge') || hay.includes('juice') || hay.includes('cooler') || hay.includes('bar_'))
    {
        return { slug: 'energy_drink', name: 'Bebida Energética', price: 55 };
    }
    if(hay.includes('hosp') || hay.includes('med') || hay.includes('firstaid') || hay.includes('pharmacy'))
    {
        return { slug: 'medkit', name: 'Botiquín Profesional', price: 240 };
    }
    if(hay.includes('car') || hay.includes('limo') || hay.includes('moto') || hay.includes('bike') || hay.includes('scooter') || hay.includes('vehicle'))
    {
        return { slug: 'moto_sport', name: 'Moto Deportiva', price: 1650 };
    }
    if(hay.includes('mannequin') || hay.includes('outfit') || hay.includes('clothing') || hay.includes('wardrobe') || hay.includes('rack'))
    {
        return { slug: '__clothing_shop', name: furniName || 'Prenda de Tienda', price: 85 };
    }
    if(hay.includes('weapon') || hay.includes('gun') || hay.includes('armor') || hay.includes('vest') || hay.includes('ammo') || hay.includes('crate_mil'))
    {
        return { slug: 'vest_light', name: 'Chaleco Ligero', price: 450 };
    }

    // Room-specific counters/displays only (never walls, floors, or plain decor)
    const isDecor = NON_SHOP_KEYWORDS.some(k => rawClass.includes(k));
    const isShopFixture = hay.includes('counter') || hay.includes('shelf') || hay.includes('stand') || hay.includes('display') || hay.includes('machine') || hay.includes('register') || hay.includes('kiosk') || hay.includes('booth');
    if(!isDecor && isShopFixture)
    {
        if(roomId === 214) return { slug: 'coffee', name: 'Café Expreso', price: 35 };
        if(roomId === 217) return { slug: 'vest_light', name: 'Chaleco Ligero', price: 450 };
    }

    return null;
}
