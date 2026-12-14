import { GetNitroInstance } from '..';
import { ACHIEVEMENT_BADGE_LIMITS } from './achievementLimits';

export const LocalizeBadgeDescription = (key: string) =>
{
    let badgeDesc = GetNitroInstance().localization.getBadgeDesc(key);

    if(!badgeDesc || !badgeDesc.length) badgeDesc = `badge_desc_${ key }`;

    if(badgeDesc.includes('%limit%'))
    {
        const normalizedKey = (key || '').trim();
        const serverLimit = GetNitroInstance().localization.getBadgePointLimit(normalizedKey);
        const fallbackLimit = ACHIEVEMENT_BADGE_LIMITS[normalizedKey]
            ?? ACHIEVEMENT_BADGE_LIMITS[normalizedKey.replace(/_(\d+)$/, '$1')];
        const resolvedLimit = (serverLimit > -1) ? serverLimit : fallbackLimit;

        if(resolvedLimit !== undefined && resolvedLimit > 0)
        {
            const formatted = resolvedLimit >= 10000
                ? resolvedLimit.toLocaleString('es-ES')
                : resolvedLimit.toString();
            badgeDesc = badgeDesc.replace(/%limit%/g, formatted);
        }
        else
        {
            badgeDesc = badgeDesc
                .replace(/\s*%limit%\s+/g, ' múltiples ')
                .replace(/%limit%/g, '')
                .replace(/\s{2,}/g, ' ')
                .trim();
        }
    }

    return badgeDesc;
}
