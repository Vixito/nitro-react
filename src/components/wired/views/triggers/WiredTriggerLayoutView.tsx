import { WiredFurniType, WiredTriggerLayout } from '../../../../api';
import { WiredTriggerBaseView } from './WiredTriggerBaseView';
import { WiredTriggerAvatarEnterRoomView } from './WiredTriggerAvatarEnterRoomView';
import { WiredTriggerAvatarSaysSomethingView } from './WiredTriggerAvatarSaysSomethingView';
import { WiredTriggerAvatarWalksOffFurniView } from './WiredTriggerAvatarWalksOffFurniView';
import { WiredTriggerAvatarWalksOnFurniView } from './WiredTriggerAvatarWalksOnFurni';
import { WiredTriggerBotReachedAvatarView } from './WiredTriggerBotReachedAvatarView';
import { WiredTriggerBotReachedStuffView } from './WiredTriggerBotReachedStuffView';
import { WiredTriggerClockCounterView } from './WiredTriggerClockCounterView';
import { WiredTriggerCollisionView } from './WiredTriggerCollisionView';
import { WiredTriggeExecuteOnceView } from './WiredTriggerExecuteOnceView';
import { WiredTriggeExecutePeriodicallyLongView } from './WiredTriggerExecutePeriodicallyLongView';
import { WiredTriggerExecutePeriodicallyShortView } from './WiredTriggerExecutePeriodicallyShortView';
import { WiredTriggeExecutePeriodicallyView } from './WiredTriggerExecutePeriodicallyView';
import { WiredTriggerGameEndsView } from './WiredTriggerGameEndsView';
import { WiredTriggerGameStartsView } from './WiredTriggerGameStartsView';
import { WiredTriggerRoomInitializesView } from './WiredTriggerRoomInitializesView';
import { WiredTriggeScoreAchievedView } from './WiredTriggerScoreAchievedView';
import { WiredTriggerStuffStateView } from './WiredTriggerStuffStateView';
import { WiredTriggerReceiveSignalView } from './WiredTriggerReceiveSignalView';
import { WiredTriggerToggleFurniView } from './WiredTriggerToggleFurniView';
import { WiredTriggerUserIdlesView } from './WiredTriggerUserIdlesView';
import { WiredTriggerUserPerformsActionView } from './WiredTriggerUserPerformsActionView';
import { WiredTriggerVariableChangedView } from './WiredTriggerVariableChangedView';
import { WiredTriggerUiInputView } from './WiredTriggerUiInputView';
import { WiredTriggerUiClosedView } from './WiredTriggerUiClosedView';
import { WiredTriggerClickContextMenuView } from './WiredTriggerClickContextMenuView';

export const WiredTriggerLayoutView = (code: number) =>
{
    switch(code)
    {
        case WiredTriggerLayout.AVATAR_ENTERS_ROOM:
            return <WiredTriggerAvatarEnterRoomView />;
        case WiredTriggerLayout.AVATAR_SAYS_SOMETHING:
            return <WiredTriggerAvatarSaysSomethingView />;
        case WiredTriggerLayout.AVATAR_WALKS_OFF_FURNI:
            return <WiredTriggerAvatarWalksOffFurniView />;
        case WiredTriggerLayout.AVATAR_WALKS_ON_FURNI:
            return <WiredTriggerAvatarWalksOnFurniView />;
        case WiredTriggerLayout.BOT_REACHED_AVATAR:
            return <WiredTriggerBotReachedAvatarView />;
        case WiredTriggerLayout.BOT_REACHED_STUFF:
            return <WiredTriggerBotReachedStuffView />;
        case WiredTriggerLayout.COLLISION:
            return <WiredTriggerCollisionView />;
        case WiredTriggerLayout.EXECUTE_ONCE:
            return <WiredTriggeExecuteOnceView />;
        case WiredTriggerLayout.EXECUTE_PERIODICALLY:
            return <WiredTriggeExecutePeriodicallyView />;
        case WiredTriggerLayout.EXECUTE_PERIODICALLY_LONG:
            return <WiredTriggeExecutePeriodicallyLongView />;
        case WiredTriggerLayout.EXECUTE_PERIODICALLY_SHORT:
            return <WiredTriggerExecutePeriodicallyShortView />;
        case WiredTriggerLayout.GAME_ENDS:
            return <WiredTriggerGameEndsView />;
        case WiredTriggerLayout.GAME_STARTS:
            return <WiredTriggerGameStartsView />;
        case WiredTriggerLayout.SCORE_ACHIEVED:
            return <WiredTriggeScoreAchievedView />;
        case WiredTriggerLayout.TOGGLE_FURNI:
            return <WiredTriggerToggleFurniView />;
        case WiredTriggerLayout.VARIABLE_CHANGED:
            return <WiredTriggerVariableChangedView />;
        case WiredTriggerLayout.USER_PERFORMS_ACTION:
            return <WiredTriggerUserPerformsActionView />;
        case WiredTriggerLayout.ROOM_INITIALIZES:
            return <WiredTriggerRoomInitializesView />;
        case WiredTriggerLayout.CLOCK_COUNTER:
            return <WiredTriggerClockCounterView />;
        case WiredTriggerLayout.USER_IDLES:
            return <WiredTriggerUserIdlesView />;
        case WiredTriggerLayout.STUFF_STATE:
            return <WiredTriggerStuffStateView />;
        case WiredTriggerLayout.RECEIVE_SIGNAL:
            return <WiredTriggerReceiveSignalView />;
        case WiredTriggerLayout.UI_INPUT:
            return <WiredTriggerUiInputView />;
        case WiredTriggerLayout.UI_CLOSED:
            return <WiredTriggerUiClosedView />;
        case WiredTriggerLayout.CLICK_CONTEXT_MENU:
            return <WiredTriggerClickContextMenuView />;
        case WiredTriggerLayout.CINE_SKIP_CAMERA:
        case WiredTriggerLayout.GROUP_MEMBERSHIP:
        case WiredTriggerLayout.RECEIVE_MESSAGE:
        case WiredTriggerLayout.RECEIVE_DATAFRAME:
        case WiredTriggerLayout.TRANSACTION_COMPLETE:
        case WiredTriggerLayout.TRANSACTION_FAIL:
            return <WiredTriggerBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ false } save={ null } />;
    }

    return null;
}
