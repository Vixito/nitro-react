export interface BadgeRarityCategory
{
    label: string;
    bgColor: string;
    textColor: string;
}

export function getBadgeRarityCategory(badgeCode: string, isGroup = false): BadgeRarityCategory
{
    if(isGroup)
    {
        return {
            label: 'Placa de Grupo',
            bgColor: '#4b5563',
            textColor: '#ffffff'
        };
    }

    const code = String(badgeCode || '').trim().toUpperCase();

    if(/^(ADM|MOD|STAFF|AMB|BAW|MWA|HELPER|GUIDE|HABBTEN_STAFF|OWNER|CEO)/.test(code))
    {
        return {
            label: 'Placa Staff',
            bgColor: '#b91c1c',
            textColor: '#ffffff'
        };
    }

    if(/^(LTD|NFT|EPIC|PREM|FOUNDER|OG|LEGEND)/.test(code) || code.includes('_LTD'))
    {
        return {
            label: 'Placa Legendaria',
            bgColor: '#d97706',
            textColor: '#ffffff'
        };
    }

    if(/^(VIP|HC|BC|CLUB|RARE|R\d{2}|ELITE|DIAMOND)/.test(code) || code.includes('_RARE'))
    {
        return {
            label: 'Placa Rara',
            bgColor: '#2563eb',
            textColor: '#ffffff'
        };
    }

    if(/^(WIN|CHAMP|TOP|RANK|TROPHY|EVENT|COMP|X\d{2}|H\d{2}|E\d{2}|S\d{2}|W\d{2}|NT\d|GAME)/.test(code))
    {
        return {
            label: 'Placa Especial',
            bgColor: '#7c3aed',
            textColor: '#ffffff'
        };
    }

    return {
        label: 'Placa Común',
        bgColor: '#7c7c7c',
        textColor: '#ffffff'
    };
}
