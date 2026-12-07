import { HabboClubLevelEnum } from '@nitrots/nitro-renderer';
import { GetClubMemberLevel } from './GetClubMemberLevel';

export function HasHabboClub(): boolean
{
    return (GetClubMemberLevel() >= HabboClubLevelEnum.CLUB);
}
