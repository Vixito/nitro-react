import { GetNitroInstance } from '../nitro';

export interface BadgeRarityCategory
{
    label: string;
    bgColor: string;
    textColor: string;
}

function getSafeLocalizedText(badgeCode: string): string
{
    try
    {
        const loc = GetNitroInstance()?.localization;
        if(!loc) return '';
        const name = loc.getBadgeName(badgeCode) || '';
        const desc = loc.getBadgeDesc(badgeCode) || '';
        const cleanName = name.startsWith('badge_name_') ? '' : name;
        const cleanDesc = desc.startsWith('badge_desc_') ? '' : desc;
        return `${ cleanName } ${ cleanDesc }`.trim().toLowerCase();
    }
    catch (_)
    {
        return '';
    }
}

export function getBadgeRarityCategory(badgeCode: string, isGroup = false, extraText = ''): BadgeRarityCategory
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
    const text = `${ extraText || '' } ${ getSafeLocalizedText(code) }`.trim().toLowerCase();

    if(/^(ADM|MOD|SMOD|ADMIN|STAFF|AMB|BAW|MAW|MWA|HELPER|GUIDE|HABBTEN_STAFF|HABBTEN_OWNER|OWNER|CEO|DEV)/.test(code) || /\b(staff|dueñ[oa]|moderador|embajador|ambassador|master at work|builders at work)\b/i.test(text))
    {
        return {
            label: 'Placa Staff',
            bgColor: '#b91c1c',
            textColor: '#ffffff'
        };
    }

    // Achievements scale across all tiers by their level suffix
    const achMatch = code.match(/^ACH_[A-Z0-9_]*?(\d+)$/);
    if(achMatch)
    {
        const lvl = parseInt(achMatch[1], 10);
        if(lvl >= 10)
        {
            return { label: 'Placa Legendaria', bgColor: '#d97706', textColor: '#ffffff' };
        }
        if(lvl >= 7)
        {
            return { label: 'Placa Rara', bgColor: '#2563eb', textColor: '#ffffff' };
        }
        if(lvl >= 5)
        {
            return { label: 'Placa Especial', bgColor: '#7c3aed', textColor: '#ffffff' };
        }
        if(lvl >= 3)
        {
            return { label: 'Placa Poco Común', bgColor: '#0d9488', textColor: '#ffffff' };
        }
        return { label: 'Placa Común', bgColor: '#6b7280', textColor: '#ffffff' };
    }

    if(
        /^(LTD|NFT|HCL|EPIC|PREM|FOUNDER|OG|LEGEND|MYTH|CROWN)/.test(code) ||
        code.includes('_LTD') ||
        code.includes('LTD2') ||
        /\b(ltd|edición limitada|limited edition|legendari[oa]|coleccionista|collector|nft|fundador|founder|mític[oa])\b/i.test(text)
    )
    {
        return {
            label: 'Placa Legendaria',
            bgColor: '#d97706',
            textColor: '#ffffff'
        };
    }

    if(
        /^(VIP|HC|BC|CLUB|RARE|R\d{2}|ELITE|DIAMOND|RUBY|BONUS|PRIZE|LOTTERY|GOLD)/.test(code) ||
        code.includes('_RARE') ||
        /\b(raro|rare|vip|habbten club|habbo club|diamante|diamond|bonus|campe[oó]n|champion|topscore|ganador|winner|winnaar|trofeo|trophy)\b/i.test(text)
    )
    {
        return {
            label: 'Placa Rara',
            bgColor: '#2563eb',
            textColor: '#ffffff'
        };
    }

    if(
        /^(WIN|CHAMP|TOP|RANK|TROPHY|EVENT|COMP|X\d{2}|H\d{2}|E\d{2}|S\d{2}|W\d{2}|NT\d|GAME|XMAS|HWEEN|EASTER|WCS|SWC|HHE|VIK|TTH|WSH|DAD|PSM)/.test(code) ||
        /\b(evento|event|navidad|christmas|xmas|halloween|habboween|habbtenween|pascua|easter|torneo|tournament|festival|fansite|concurso|contest|juegos|games|maw)\b/i.test(text)
    )
    {
        return {
            label: 'Placa Especial',
            bgColor: '#7c3aed',
            textColor: '#ffffff'
        };
    }

    if(
        /^(NB|TC|TM|PTF|PTG|PTE|PTB|PTC|ITA|ITB|ITC|ITD|ITH|BRB|UNB|RVR|PAS|EFT|CCF|HST|HS|SG|ELG|THH)/.test(code) ||
        /^[A-Z]{2}\d{2}[A-Z]$/.test(code)
    )
    {
        return {
            label: 'Placa Poco Común',
            bgColor: '#0d9488',
            textColor: '#ffffff'
        };
    }

    return {
        label: 'Placa Común',
        bgColor: '#6b7280',
        textColor: '#ffffff'
    };
}
