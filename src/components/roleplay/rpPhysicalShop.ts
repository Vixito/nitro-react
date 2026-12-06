export interface RpPhysicalShopOffer
{
    slug: string;
    name: string;
    price: number;
}

// Strict exclusion keywords: structural, decorative, trash, hospital beds/curtains, seating, lighting, etc.
const EXCLUDED_KEYWORDS = [
    'trash', 'basura', 'bin', 'rubbish', 'dumpster',
    'bed', 'cama', 'curtain', 'cortina', 'drape', 'screen', 'divider', 'dvdr',
    'chair', 'silla', 'sillon', 'sillón', 'sofa', 'sofá', 'bench', 'banco', 'stool', 'taburete', 'seat',
    'table', 'mesa', 'desk', 'escritorio', 'floor', 'suelo', 'wall', 'pared', 'tile', 'rug', 'alfombra',
    'carpet', 'mat', 'lamp', 'lampara', 'lámpara', 'light', 'foco', 'candle', 'torch', 'lantern',
    'plant', 'planta', 'tree', 'arbol', 'árbol', 'flower', 'flor', 'bush', 'hedge', 'grass', 'water',
    'fountain', 'fuente', 'window', 'ventana', 'door', 'puerta', 'gate', 'barrera', 'fence', 'valla',
    'poster', 'painting', 'cuadro', 'picture', 'clock', 'reloj', 'sign', 'cartel', 'flag', 'bandera',
    'sandbag', 'saco', 'jerrycan', 'garrafa', 'seccam', 'camera', 'cámara', 'pillar', 'column', 'stair',
    'curb', 'road', 'pavement', 'umbrella', 'parasol', 'towel', 'toalla', 'locker', 'safe', 'vault',
    'monitor', 'computer', 'computador', 'tv', 'radio', 'book', 'bookshelf', 'trophy', 'statue',
    'crosstrainer', 'treadmill', 'pommel', 'bbeam', 'dumbbell', 'weights', 'barbell', 'mat_'
];

export function getRpPhysicalShopOffer(roomId: number, furniName: string, className: string): RpPhysicalShopOffer | null
{
    const rawName = String(furniName || '').toLowerCase();
    const rawClass = String(className || '').toLowerCase();
    const hay = `${ rawName } ${ rawClass }`.trim();
    if(!hay) return null;

    // 0. Mostradores del Centro Comercial (#228) y Galería de Exclusivos (#229)
    if(roomId === 228 && (rawClass.includes('mall_c17_kiosk') || rawClass.includes('kiosk') || rawClass.includes('cashreg') || rawName.includes('quiosco')))
    {
        return { slug: '__mall_shop', name: 'Mueblería del Centro Comercial', price: 0 };
    }
    if(roomId === 229 && (rawClass.includes('mall_c17_kiosk') || rawClass.includes('kiosk') || rawClass.includes('cashreg') || rawName.includes('quiosco')))
    {
        return { slug: '__luxury_shop', name: 'Galería de Exclusivos (VIP)', price: 0 };
    }

    // 1. Explicit allowlist of exact known shoppable RP furnis first
    if(rawClass.includes('coffeem') || rawClass.includes('espresso') || rawClass.includes('coffee_m') || rawClass.includes('barista') || rawName.includes('máquina de café') || rawName.includes('maquina de cafe'))
    {
        return { slug: 'coffee', name: 'Café Expreso', price: 35 };
    }
    if(rawClass === 'hosptl_cab1' || rawClass === 'hosptl_cab2' || rawClass.includes('medcab') || rawClass.includes('firstaid') || rawClass.includes('pharmacy') || rawName.includes('botiquín') || rawName.includes('botiquin') || rawName.includes('farmacia'))
    {
        return { slug: 'medkit', name: 'Botiquín Profesional', price: 240 };
    }
    if(rawClass.includes('gunrack') || rawClass.includes('weapon') || rawClass.includes('armory') || rawName.includes('armero'))
    {
        return { slug: 'vest_light', name: 'Chaleco Ligero', price: 450 };
    }
    if(rawClass.includes('mannequin') || rawName.includes('maniquí') || rawName.includes('maniqui'))
    {
        return { slug: '__clothing_shop', name: furniName || 'Prenda de Tienda', price: 85 };
    }
    if(rawClass.includes('ads_711shelf') || rawClass.includes('supermarket_shelf') || rawClass.includes('saladbar') || rawClass.includes('food_display') || rawClass.includes('hotdog') || rawClass.includes('burger_stand') || rawClass.includes('diner_cashreg') || rawClass.includes('mall_c17_kiosk'))
    {
        return { slug: 'burger', name: 'Hamburguesa Habbten', price: 60 };
    }
    if(rawClass.includes('pizza_oven') || rawClass.includes('pizzeria_counter') || rawClass.includes('pizza_display'))
    {
        return { slug: 'pizza', name: 'Pizza Familiar', price: 105 };
    }

    // 2. Reject any excluded decorative/structural/trash/seating/bed/curtain furni
    if(EXCLUDED_KEYWORDS.some(k => rawClass.includes(k) || rawName.includes(k)))
    {
        return null;
    }

    // 3. Secondary semantic checks for genuine vending machines, fridges, and showroom vehicles
    if(rawClass.includes('vending') || rawClass.includes('fridge') || rawClass.includes('soda') || rawClass.includes('cola') || rawClass.includes('cooler') || rawClass.includes('juicer') || rawClass.includes('smoothie'))
    {
        return { slug: 'energy_drink', name: 'Bebida Energética', price: 55 };
    }
    if(roomId === 216 && (rawClass.includes('car') || rawClass.includes('limo') || rawClass.includes('moto') || rawClass.includes('bike') || rawClass.includes('scooter') || rawClass.includes('vespa') || rawClass.includes('taxi') || rawClass.includes('truck') || rawClass.includes('ambul') || rawClass.includes('police')))
    {
        if(rawClass.includes('scooter') || rawClass.includes('vespa')) return { slug: 'moto_urban', name: 'Scooter Urbano', price: 1100 };
        if(rawClass.includes('moto') || rawClass.includes('bike')) return { slug: 'moto_sport', name: 'Moto Deportiva', price: 1650 };
        if(rawClass.includes('truck') || rawClass.includes('van')) return { slug: 'car_truck', name: 'Camioneta de Carga', price: 3900 };
        if(rawClass.includes('ambul')) return { slug: 'car_ambulance', name: 'Ambulancia EMS', price: 4000 };
        if(rawClass.includes('police') || rawClass.includes('cop')) return { slug: 'car_police', name: 'Patrulla HPD', price: 4200 };
        if(rawClass.includes('limo') || rawClass.includes('sport') || rawClass.includes('turbo') || rawClass.includes('race')) return { slug: 'car_turbo', name: 'Deportivo Turbo', price: 8500 };
        return { slug: 'car_sedan', name: 'Sedán Ejecutivo', price: 3600 };
    }

    return null;
}
