import { WiredActionLayoutCode, WiredFurniType } from '../../../../api';
import { WiredActionBotChangeFigureView } from './WiredActionBotChangeFigureView';
import { WiredActionChangeVariableValueView } from './WiredActionChangeVariableValueView';
import { WiredActionBotFollowAvatarView } from './WiredActionBotFollowAvatarView';
import { WiredActionBotGiveHandItemView } from './WiredActionBotGiveHandItemView';
import { WiredActionBotMoveView } from './WiredActionBotMoveView';
import { WiredActionBotTalkToAvatarView } from './WiredActionBotTalkToAvatarView';
import { WiredActionBotTalkView } from './WiredActionBotTalkView';
import { WiredActionBotTeleportView } from './WiredActionBotTeleportView';
import { WiredActionCallAnotherStackView } from './WiredActionCallAnotherStackView';
import { WiredActionChaseView } from './WiredActionChaseView';
import { WiredActionChatView } from './WiredActionChatView';
import { WiredActionFleeView } from './WiredActionFleeView';
import { WiredActionGiveRewardView } from './WiredActionGiveRewardView';
import { WiredActionGiveScoreToPredefinedTeamView } from './WiredActionGiveScoreToPredefinedTeamView';
import { WiredActionGiveScoreView } from './WiredActionGiveScoreView';
import { WiredActionJoinTeamView } from './WiredActionJoinTeamView';
import { WiredActionKickFromRoomView } from './WiredActionKickFromRoomView';
import { WiredActionLeaveTeamView } from './WiredActionLeaveTeamView';
import { WiredActionMoveAndRotateFurniView } from './WiredActionMoveAndRotateFurniView';
import { WiredActionMoveFurniToView } from './WiredActionMoveFurniToView';
import { WiredActionMoveFurniView } from './WiredActionMoveFurniView';
import { WiredActionMuteUserView } from './WiredActionMuteUserView';
import { WiredActionResetView } from './WiredActionResetView';
import { WiredActionSetFurniStateToView } from './WiredActionSetFurniStateToView';
import { WiredActionTeleportView } from './WiredActionTeleportView';
import { WiredActionToggleFurniStateView } from './WiredActionToggleFurniStateView';
import { WiredActionTeleportToRoomView } from './WiredActionTeleportToRoomView';
import { WiredActionClickConfView } from './WiredActionClickConfView';
import { WiredActionGiveVariableView } from './WiredActionGiveVariableView';
import { WiredActionRemoveVariableView } from './WiredActionRemoveVariableView';
import { WiredActionMoveRotateUserView } from './WiredActionMoveRotateUserView';
import { WiredActionMoveUserToFurniView } from './WiredActionMoveUserToFurniView';
import { WiredActionControlClockView } from './WiredActionControlClockView';
import { WiredActionSetAltitudeView } from './WiredActionSetAltitudeView';
import { WiredActionCallStacksWithConditionsView } from './WiredActionCallStacksWithConditionsView';
import { WiredActionSetVisibilityView } from './WiredActionSetVisibilityView';
import { WiredActionMatchCounterView } from './WiredActionMatchCounterView';
import { WiredActionResetHighscoreView } from './WiredActionResetHighscoreView';
import { WiredActionFurniToUserView } from './WiredActionFurniToUserView';
import { WiredActionSetHighlightView } from './WiredActionSetHighlightView';
import { WiredActionFreezeUserView } from './WiredActionFreezeUserView';
import { WiredActionUnfreezeUserView } from './WiredActionUnfreezeUserView';
import { WiredActionSendSignalView } from './WiredActionSendSignalView';
import { WiredActionAdjustClockView } from './WiredActionAdjustClockView';
import { WiredActionCloseDiceView } from './WiredActionCloseDiceView';
import { WiredActionRelativeMoveView } from './WiredActionRelativeMoveView';
import { WiredActionGiveDanceView } from './WiredActionGiveDanceView';
import { WiredActionUserMessageView } from './WiredActionUserMessageView';
import { WiredActionOpenUiView } from './WiredActionOpenUiView';
import { WiredActionCloseUiView } from './WiredActionCloseUiView';
import { WiredActionPetMoveToFurniView } from './WiredActionPetMoveToFurniView';
import { WiredActionPlayTraxSoundView } from './WiredActionPlayTraxSoundView';
import { WiredActionContextMenuItemView } from './WiredActionContextMenuItemView';
import { WiredActionUiDefinitionView } from './WiredActionUiDefinitionView';
import { WiredActionMoveFurniAsGroupView } from './WiredActionMoveFurniAsGroupView';
import { WiredActionSetSpeechVisibilityView } from './WiredActionSetSpeechVisibilityView';
import { WiredActionBaseView } from './WiredActionBaseView';
import { WiredActionCineConfigView } from './WiredActionCineConfigView';
import { WiredActionPhase3ConfigView } from './WiredActionPhase3ConfigView';

export const WiredActionLayoutView = (code: number) =>
{
    switch(code)
    {
        case WiredActionLayoutCode.BOT_CHANGE_FIGURE:
            return <WiredActionBotChangeFigureView />;
        case WiredActionLayoutCode.BOT_FOLLOW_AVATAR:
            return <WiredActionBotFollowAvatarView />;
        case WiredActionLayoutCode.BOT_GIVE_HAND_ITEM:
            return <WiredActionBotGiveHandItemView />;
        case WiredActionLayoutCode.BOT_MOVE:
            return <WiredActionBotMoveView />;
        case WiredActionLayoutCode.BOT_TALK:
            return <WiredActionBotTalkView />;
        case WiredActionLayoutCode.BOT_TALK_DIRECT_TO_AVTR:
            return <WiredActionBotTalkToAvatarView />;
        case WiredActionLayoutCode.BOT_TELEPORT:
            return <WiredActionBotTeleportView />;
        case WiredActionLayoutCode.CALL_ANOTHER_STACK:
            return <WiredActionCallAnotherStackView />;
        case WiredActionLayoutCode.CHASE:
            return <WiredActionChaseView />;
        case WiredActionLayoutCode.CHAT:
            return <WiredActionChatView />;
        case WiredActionLayoutCode.FLEE:
            return <WiredActionFleeView />;
        case WiredActionLayoutCode.GIVE_REWARD:
            return <WiredActionGiveRewardView />;
        case WiredActionLayoutCode.GIVE_SCORE:
            return <WiredActionGiveScoreView />;
        case WiredActionLayoutCode.GIVE_SCORE_TO_PREDEFINED_TEAM:
            return <WiredActionGiveScoreToPredefinedTeamView />;
        case WiredActionLayoutCode.JOIN_TEAM:
            return <WiredActionJoinTeamView />;
        case WiredActionLayoutCode.KICK_FROM_ROOM:
            return <WiredActionKickFromRoomView />;
        case WiredActionLayoutCode.LEAVE_TEAM:
            return <WiredActionLeaveTeamView />;
        case WiredActionLayoutCode.MOVE_FURNI:
            return <WiredActionMoveFurniView />;
        case WiredActionLayoutCode.MOVE_AND_ROTATE_FURNI:
            return <WiredActionMoveAndRotateFurniView />;
        case WiredActionLayoutCode.MOVE_FURNI_TO:
            return <WiredActionMoveFurniToView />;
        case WiredActionLayoutCode.MUTE_USER:
            return <WiredActionMuteUserView />;
        case WiredActionLayoutCode.RESET:
            return <WiredActionResetView />;
        case WiredActionLayoutCode.SET_FURNI_STATE:
            return <WiredActionSetFurniStateToView />;
        case WiredActionLayoutCode.TELEPORT:
        case WiredActionLayoutCode.TELEPORT_TEAM:
            return <WiredActionTeleportView />;
        case WiredActionLayoutCode.TOGGLE_FURNI_STATE:
        case WiredActionLayoutCode.TOGGLE_TO_RANDOM_STATE:
        case WiredActionLayoutCode.TOGGLE_STATE_DOWN:
        case WiredActionLayoutCode.COLLISION_NO_MOVE:
            return <WiredActionToggleFurniStateView />;
        case WiredActionLayoutCode.CHANGE_VARIABLE_VALUE:
            return <WiredActionChangeVariableValueView />;
        case WiredActionLayoutCode.TELEPORT_TO_ROOM:
            return <WiredActionTeleportToRoomView />;
        case WiredActionLayoutCode.CLICK_CONF:
            return <WiredActionClickConfView />;
        case WiredActionLayoutCode.GIVE_VARIABLE:
            return <WiredActionGiveVariableView />;
        case WiredActionLayoutCode.REMOVE_VARIABLE:
            return <WiredActionRemoveVariableView />;
        case WiredActionLayoutCode.MOVE_ROTATE_USER:
            return <WiredActionMoveRotateUserView />;
        case WiredActionLayoutCode.USER_TO_FURNI:
            return <WiredActionMoveUserToFurniView />;
        case WiredActionLayoutCode.CONTROL_CLOCK:
            return <WiredActionControlClockView />;
        case WiredActionLayoutCode.SET_ALTITUDE:
            return <WiredActionSetAltitudeView />;
        case WiredActionLayoutCode.CALL_STACKS_CONDITIONS:
            return <WiredActionCallStacksWithConditionsView />;
        case WiredActionLayoutCode.SET_VISIBILITY:
            return <WiredActionSetVisibilityView />;
        case WiredActionLayoutCode.MATCH_COUNTER:
            return <WiredActionMatchCounterView />;
        case WiredActionLayoutCode.RESET_HIGHSCORE:
            return <WiredActionResetHighscoreView />;
        case WiredActionLayoutCode.FURNI_TO_USER:
            return <WiredActionFurniToUserView />;
        case WiredActionLayoutCode.SET_HIGHLIGHT:
            return <WiredActionSetHighlightView />;
        case WiredActionLayoutCode.SEND_SIGNAL:
            return <WiredActionSendSignalView />;
        case WiredActionLayoutCode.FREEZE_USER:
            return <WiredActionFreezeUserView />;
        case WiredActionLayoutCode.UNFREEZE_USER:
            return <WiredActionUnfreezeUserView />;
        case WiredActionLayoutCode.ADJUST_CLOCK:
            return <WiredActionAdjustClockView />;
        case WiredActionLayoutCode.CLOSE_DICE:
            return <WiredActionCloseDiceView />;
        case WiredActionLayoutCode.RELATIVE_MOVE:
            return <WiredActionRelativeMoveView />;
        case WiredActionLayoutCode.GIVE_DANCE:
            return <WiredActionGiveDanceView />;
        case WiredActionLayoutCode.GIVE_EFFECT:
            return <WiredActionUserMessageView label="ID del efecto:" placeholder="Ej: 12 (0 para quitar)" showUserSource={ true } maxLength={ 32 } />;
        case WiredActionLayoutCode.GIVE_HANDITEM:
            return <WiredActionUserMessageView label="ID del objeto de mano:" placeholder="Ej: 10 té (0 para quitar)" showUserSource={ true } maxLength={ 32 } />;
        case WiredActionLayoutCode.ROOM_MESSAGE:
            return <WiredActionUserMessageView label="Mensaje para toda la sala:" placeholder="Escribe el mensaje..." showUserSource={ false } maxLength={ 150 } />;
        case WiredActionLayoutCode.OPEN_UI:
            return <WiredActionOpenUiView />;
        case WiredActionLayoutCode.CLOSE_UI:
            return <WiredActionCloseUiView />;
        case WiredActionLayoutCode.PET_MOVE_TO_FURNI:
            return <WiredActionPetMoveToFurniView />;
        case WiredActionLayoutCode.PLAY_TRAX_SOUND:
            return <WiredActionPlayTraxSoundView />;
        case WiredActionLayoutCode.CONTEXT_MENU_ITEM:
            return <WiredActionContextMenuItemView />;
        case WiredActionLayoutCode.UI_DEF_NOTIFICATION:
            return <WiredActionUiDefinitionView mode="notification" />;
        case WiredActionLayoutCode.UI_DEF_WARNING:
            return <WiredActionUiDefinitionView mode="warning" />;
        case WiredActionLayoutCode.UI_DEF_CONFIRMATION:
            return <WiredActionUiDefinitionView mode="confirmation" />;
        case WiredActionLayoutCode.UI_DEF_KEYBOARD:
            return <WiredActionUiDefinitionView mode="keyboard" />;
        case WiredActionLayoutCode.USER_WALK_TO_FURNI:
        case WiredActionLayoutCode.FURNI_TO_FURNI:
            return <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID_BY_TYPE_OR_FROM_CONTEXT } hasSpecialInput={ false } save={ null } />;
        case WiredActionLayoutCode.MOVE_FURNI_AS_GROUP:
            return <WiredActionMoveFurniAsGroupView />;
        case WiredActionLayoutCode.INVITE_GROUP:
        case WiredActionLayoutCode.REMOVE_GROUP:
            return <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ false } save={ null } />;
        case WiredActionLayoutCode.SET_SPEECH_VISIBILITY:
            return <WiredActionSetSpeechVisibilityView />;
        case WiredActionLayoutCode.CINE_CONTROL_CAMERA:
            return <WiredActionCineConfigView mode="control" />;
        case WiredActionLayoutCode.CINE_STOP_CAMERA:
            return <WiredActionCineConfigView mode="stop" />;
        case WiredActionLayoutCode.CINE_MOVE_CAMERA:
            return <WiredActionCineConfigView mode="move" />;
        case WiredActionLayoutCode.CINE_ZOOM_CAMERA:
            return <WiredActionCineConfigView mode="zoom" />;
        case WiredActionLayoutCode.CINE_FOLLOW_OBJECT:
            return <WiredActionCineConfigView mode="follow" />;
        case WiredActionLayoutCode.CINE_CAMERA_SHAKE:
            return <WiredActionCineConfigView mode="shake" />;
        case WiredActionLayoutCode.CINE_CAMERA_FX:
            return <WiredActionCineConfigView mode="fx" />;
        case WiredActionLayoutCode.CINE_DARKNESS:
            return <WiredActionCineConfigView mode="darkness" />;
        case WiredActionLayoutCode.CINE_SPEECH:
            return <WiredActionCineConfigView mode="speech" />;
        case WiredActionLayoutCode.CINE_CLOSE_SPEECH:
            return <WiredActionCineConfigView mode="close_speech" />;
        case WiredActionLayoutCode.CINE_CUTSCENE_OPTIONS:
            return <WiredActionCineConfigView mode="options" />;
        case WiredActionLayoutCode.SEND_MESSAGE:
            return <WiredActionPhase3ConfigView mode="send_message" />;
        case WiredActionLayoutCode.SEND_DATAFRAME:
            return <WiredActionPhase3ConfigView mode="send_dataframe" />;
        case WiredActionLayoutCode.GIVE_CURRENCY:
            return <WiredActionPhase3ConfigView mode="give_currency" />;
        case WiredActionLayoutCode.PLACE_FURNI:
            return <WiredActionPhase3ConfigView mode="place_furni" />;
        case WiredActionLayoutCode.LOG:
            return <WiredActionPhase3ConfigView mode="log" />;
        case WiredActionLayoutCode.NEG_LOG:
            return <WiredActionPhase3ConfigView mode="neg_log" />;
        case WiredActionLayoutCode.PROGRESS_ACH:
            return <WiredActionPhase3ConfigView mode="progress_ach" />;
        case WiredActionLayoutCode.REMOVE_FURNI:
            return <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_BY_ID_BY_TYPE_OR_FROM_CONTEXT } hasSpecialInput={ false } save={ null } />;
        case WiredActionLayoutCode.INIT_TRANSACTION:
        case WiredActionLayoutCode.CANCEL_TRANSACTION:
        case WiredActionLayoutCode.GIVE_FURNI:
            return <WiredActionBaseView requiresFurni={ WiredFurniType.STUFF_SELECTION_OPTION_NONE } hasSpecialInput={ false } save={ null } />;
    }

    return null;
}
