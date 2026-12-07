import { HabboClubLevelEnum } from '@nitrots/nitro-renderer';
import { GetClubMemberLevel } from './GetClubMemberLevel';

export function HasHabboVip(): boolean
{
    return (GetClubMemberLevel() >= HabboClubLevelEnum.VIP);
}
