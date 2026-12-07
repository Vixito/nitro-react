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
    // En Centro Comercial (#228) y Galería de Exclusivos (#229) las compras las resuelve el menú contextual dinámico del servidor
    if(roomId === 228 || roomId === 229) return null;

    const rawName = String(furniName || '').toLowerCase();
    const rawClass = String(className || '').toLowerCase();
    const hay = `${ rawName } ${ rawClass }`.trim();
    if(!hay) return null;

    // 1. Tiendas especializadas RP (farmacia, armería, ropa, estanterías de comida)
    // Los dispensadores (neveras, cafeteras, máquinas de bebidas, heladeras, flores, bares) los gestiona /api/rp/furni-context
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
    if(rawClass.includes('ads_711shelf') || rawClass.includes('supermarket_shelf') || rawClass.includes('saladbar') || rawClass.includes('food_display') || rawClass.includes('hotdog') || rawClass.includes('burger_stand') || rawClass.includes('diner_cashreg'))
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

    // 3. Vehículos exhibidos en el Concesionario y Taller (#216): cada modelo en exposición vende su vehículo exacto
    if(roomId === 216)
    {
        if(rawClass === 'paris15_bicycle' || rawClass.includes('skate')) return { slug: 'bike_urban', name: 'Bicicleta Urbana', price: 450 };
        if(rawClass === 'nft_ff23_scooter' || rawClass === 'nft_ff23_scooter2') return { slug: 'moto_urban', name: 'Scooter Urbano', price: 1100 };
        if(rawClass === 'nft_ff23_scooter3') return { slug: 'scooter_pro', name: 'Scooter Eléctrico Pro', price: 1400 };
        if(rawClass === 'vwave_r21_motorbike' || rawClass === 'br_c25_bikes' || rawClass === 'nyc_c23_pizzabike') return { slug: 'moto_sport', name: 'Moto Deportiva', price: 1650 };
        if(rawClass === 'nft_h23_flyingscooter' || rawClass.includes('hover')) return { slug: 'hover_urban', name: 'Vespa Voladora', price: 2400 };
        if(rawClass === 'hween_c25_retrocar1' || rawClass === 'hween_c25_retrocar2' || rawClass === 'nft_rare_r19_car1') return { slug: 'car_classic', name: 'Coche Clásico Retro', price: 3100 };
        if(rawClass === 'mafia_c26_car' || rawClass.startsWith('limo_w_')) return { slug: 'car_sedan', name: 'Sedán Ejecutivo', price: 3600 };
        if(rawClass === 'mexico_r24_tacotruck' || rawClass.includes('truck') || rawClass.includes('van')) return { slug: 'car_truck', name: 'Camioneta de Carga', price: 3900 };
        if(rawClass === 'hween_c25_ambulance' || rawClass.includes('ambul')) return { slug: 'car_ambulance', name: 'Ambulancia EMS', price: 4000 };
        if(rawClass === 'nft_ff23_sportscar3' || rawClass.startsWith('limo_b_') || rawClass.includes('police')) return { slug: 'car_police', name: 'Patrulla HPD', price: 4200 };
        if(rawClass === 'ads_ontrackgp_f1car') return { slug: 'car_f1', name: 'Monoplaza F1', price: 12500 };
        if(rawClass === 'nft_ff23_sportscar' || rawClass === 'nft_ff23_sportscar2' || rawClass.startsWith('limo_r_')) return { slug: 'car_turbo', name: 'Deportivo Turbo', price: 8500 };

        if(rawClass.includes('scooter') || rawClass.includes('vespa')) return { slug: 'moto_urban', name: 'Scooter Urbano', price: 1100 };
        if(rawClass.includes('moto') || rawClass.includes('bike')) return { slug: 'moto_sport', name: 'Moto Deportiva', price: 1650 };
        if(rawClass.includes('car') || rawClass.includes('limo')) return { slug: 'car_sedan', name: 'Sedán Ejecutivo', price: 3600 };
    }

    return null;
}
