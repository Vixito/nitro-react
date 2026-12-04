import { ExtendedProfileChangedMessageEvent, RelationshipStatusInfoEvent, RelationshipStatusInfoMessageParser, RoomEngineObjectEvent, RoomObjectCategory, RoomObjectType, UserCurrentBadgesComposer, UserCurrentBadgesEvent, UserProfileEvent, UserProfileParser, UserRelationshipsComposer } from '@nitrots/nitro-renderer';
import { FC, useEffect, useState } from 'react';
import { FaBan, FaLock, FaLockOpen } from 'react-icons/fa';
import { CreateLinkEvent, GetRoomSession, GetSessionDataManager, GetUserProfile, LocalizeText, SendMessageComposer } from '../../api';
import { Column, Flex, Grid, NitroCardContentView, NitroCardHeaderView, NitroCardView, Text } from '../../common';
import { useMessageEvent, useRoomEngineEvent } from '../../hooks';
import { BadgesContainerView } from './views/BadgesContainerView';
import { FriendsContainerView } from './views/FriendsContainerView';
import { GroupsContainerView } from './views/GroupsContainerView';
import { UserContainerView } from './views/UserContainerView';
import { isRoleplayMode } from '../roleplay/RoleplayService';
import iconRooms2012Img from '../../assets/images/eras/flash2012/profile/icon_rooms_2012.png';
import iconLevel2012Img from '../../assets/images/eras/flash2012/profile/icon_level_2012.png';
import iconBadges2012Img from '../../assets/images/eras/flash2012/profile/icon_badges_2012.png';
import iconStreak2012Img from '../../assets/images/eras/flash2012/profile/icon_streak_2012.png';

export const UserProfileView: FC<{}> = props =>
{
    const [ userProfile, setUserProfile ] = useState<UserProfileParser>(null);
    const [ userBadges, setUserBadges ] = useState<string[]>([]);
    const [ userRelationships, setUserRelationships ] = useState<RelationshipStatusInfoMessageParser>(null);
    const [ battlePassLevel, setBattlePassLevel ] = useState<number>(1);
    const [ userStreak, setUserStreak ] = useState<number>(0);
    const [ profileMeta, setProfileMeta ] = useState<{ profilePrivate: boolean; isBlockedByMe: boolean; hasBlockedMe: boolean; isHidden: boolean }>({
        profilePrivate: false,
        isBlockedByMe: false,
        hasBlockedMe: false,
        isHidden: false
    });
    const [ actionBusy, setActionBusy ] = useState(false);

    const onClose = () =>
    {
        setUserProfile(null);
        setUserBadges([]);
        setUserRelationships(null);
    }

    const onLeaveGroup = () =>
    {
        if(!userProfile || (userProfile.id !== GetSessionDataManager().userId)) return;

        GetUserProfile(userProfile.id);
    }

    useMessageEvent<UserCurrentBadgesEvent>(UserCurrentBadgesEvent, event =>
    {
        const parser = event.getParser();

        if(!userProfile || (parser.userId !== userProfile.id)) return;

        setUserBadges(parser.badges);
    });

    useMessageEvent<RelationshipStatusInfoEvent>(RelationshipStatusInfoEvent, event =>
    {
        const parser = event.getParser();

        if(!userProfile || (parser.userId !== userProfile.id)) return;

        setUserRelationships(parser);
    });

    useMessageEvent<UserProfileEvent>(UserProfileEvent, event =>
    {
        const parser = event.getParser();

        // En /rp_client, cualquier apertura de perfil abre el modal "Mi perfil / Perfil RP" en lugar de la ficha clásica
        if(isRoleplayMode())
        {
            window.dispatchEvent(new CustomEvent('habbten-rp-open-profile', {
                detail: {
                    userId: parser.id,
                    username: parser.username,
                    figure: parser.figure
                }
            }));
            return;
        }

        let isSameProfile = false;

        setUserProfile(prevValue =>
        {
            if(prevValue && prevValue.id) isSameProfile = (prevValue.id === parser.id);

            return parser;
        });

        if(!isSameProfile)
        {
            setUserBadges([]);
            setUserRelationships(null);
        }

        SendMessageComposer(new UserCurrentBadgesComposer(parser.id));
        SendMessageComposer(new UserRelationshipsComposer(parser.id));
    });

    useMessageEvent<ExtendedProfileChangedMessageEvent>(ExtendedProfileChangedMessageEvent, event =>
    {
        const parser = event.getParser();

        if(parser.userId != userProfile?.id) return;

        GetUserProfile(parser.userId);
    });

    useRoomEngineEvent<RoomEngineObjectEvent>(RoomEngineObjectEvent.SELECTED, event =>
    {
        if(!userProfile) return;

        if(event.category !== RoomObjectCategory.UNIT) return;

        const userData = GetRoomSession().userDataManager.getUserDataByIndex(event.objectId);

        if(userData.type !== RoomObjectType.USER) return;

        GetUserProfile(userData.webID);
    });

    useEffect(() =>
    {
        if(!userProfile || !userProfile.id) return;

        fetch(`/api/battlepass/data?user_id=${ userProfile.id }`)
            .then(r => r.json())
            .then(data =>
            {
                if(data && data.success && data.user && data.user.level)
                {
                    setBattlePassLevel(data.user.level);
                }
                else if(userProfile.achievementPoints)
                {
                    setBattlePassLevel(Math.floor(userProfile.achievementPoints / 100) + 1);
                }
            })
            .catch(() =>
            {
                if(userProfile.achievementPoints)
                {
                    setBattlePassLevel(Math.floor(userProfile.achievementPoints / 100) + 1);
                }
            });
        fetch(`/api/client/streak/${ userProfile.id }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(data && data.success && typeof data.currentStreak === 'number')
                {
                    setUserStreak(data.currentStreak);
                }
                else
                {
                    setUserStreak(0);
                }
            })
            .catch(() => setUserStreak(0));
        fetch(`/api/client/profile-meta/${ userProfile.id }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(data && data.success)
                {
                    setProfileMeta({
                        profilePrivate: Boolean(data.profilePrivate),
                        isBlockedByMe: Boolean(data.isBlockedByMe),
                        hasBlockedMe: Boolean(data.hasBlockedMe),
                        isHidden: Boolean(data.isHidden)
                    });
                }
                else
                {
                    setProfileMeta({ profilePrivate: false, isBlockedByMe: false, hasBlockedMe: false, isHidden: false });
                }
            })
            .catch(() => setProfileMeta({ profilePrivate: false, isBlockedByMe: false, hasBlockedMe: false, isHidden: false }));
    }, [ userProfile?.id ]);

    const handleToggleBlock = async () =>
    {
        if(!userProfile || actionBusy || userProfile.id === GetSessionDataManager().userId) return;
        setActionBusy(true);
        const nextBlocked = !profileMeta.isBlockedByMe;
        try
        {
            const res = await fetch(`/api/client/blocks/${ userProfile.id }`, {
                method: nextBlocked ? 'POST' : 'DELETE',
                credentials: 'include'
            });
            const data = await res.json();
            if(data && data.success)
            {
                try
                {
                    if(nextBlocked) GetSessionDataManager().ignoreUser(userProfile.username);
                    else GetSessionDataManager().unignoreUser(userProfile.username);
                }
                catch(_) {}
                setProfileMeta(prev => ({ ...prev, isBlockedByMe: nextBlocked }));
                window.dispatchEvent(new CustomEvent('habbten-blocks-updated'));
            }
        }
        catch(_) {}
        finally
        {
            setActionBusy(false);
        }
    };

    const handleTogglePrivacy = async () =>
    {
        if(!userProfile || actionBusy || userProfile.id !== GetSessionDataManager().userId) return;
        setActionBusy(true);
        const nextPrivate = !profileMeta.profilePrivate;
        try
        {
            const res = await fetch('/api/client/privacy/me', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ profilePrivate: nextPrivate })
            });
            const data = await res.json();
            if(data && data.success)
            {
                setProfileMeta(prev => ({ ...prev, profilePrivate: Boolean(data.profilePrivate) }));
                window.dispatchEvent(new CustomEvent('habbten-privacy-updated', { detail: Boolean(data.profilePrivate) }));
            }
        }
        catch(_) {}
        finally
        {
            setActionBusy(false);
        }
    };

    if(!userProfile) return null;

    const isOwnProfile = (userProfile.id === GetSessionDataManager().userId);
    const isHidden = !isOwnProfile && profileMeta.isHidden;
    const isBlocked = !isOwnProfile && (profileMeta.isBlockedByMe || profileMeta.hasBlockedMe);

    return (
        <NitroCardView uniqueKey="nitro-user-profile" theme="primary-slim" className="user-profile no-resize">
            <NitroCardHeaderView headerText={ LocalizeText('extendedprofile.caption') } onCloseClick={ onClose } />
            <NitroCardContentView overflow="hidden" className="position-relative">
                { !isOwnProfile ? (
                    <button
                        type="button"
                        className={ `up-corner-action-btn up-block-btn ${ profileMeta.isBlockedByMe ? 'is-active' : '' }` }
                        title={ profileMeta.isBlockedByMe ? 'Desbloquear usuario' : 'Bloquear usuario' }
                        disabled={ actionBusy }
                        onClick={ handleToggleBlock }
                    >
                        <FaBan />
                    </button>
                ) : (
                    <button
                        type="button"
                        className={ `up-corner-action-btn up-privacy-btn ${ profileMeta.profilePrivate ? 'is-private' : '' }` }
                        title={ profileMeta.profilePrivate ? 'Perfil privado (clic para hacerlo público)' : 'Perfil público (clic para hacerlo privado)' }
                        disabled={ actionBusy }
                        onClick={ handleTogglePrivacy }
                    >
                        { profileMeta.profilePrivate ? <FaLock /> : <FaLockOpen /> }
                    </button>
                ) }
                <Grid fullHeight={ false } gap={ 2 }>
                    <Column size={ 7 } gap={ 1 } className="user-container pe-2">
                        <UserContainerView userProfile={ userProfile } isHidden={ isHidden } isBlocked={ isBlocked } />
                        { isOwnProfile && (
                            <Flex justifyContent="between" className="px-1 mt-1" style={ { fontSize: '11px' } }>
                                <Text underline pointer onClick={ () => CreateLinkEvent('avatar-editor/toggle') }>Cambiar look</Text>
                                <Text underline pointer onClick={ () => CreateLinkEvent('inventory/badges') }>Cambiar placas</Text>
                            </Flex>
                        ) }
                        { isHidden ? (
                            <div className="up-hidden-badges-placeholder rounded" />
                        ) : (
                            <Grid columnCount={ 5 } className="bg-muted rounded px-2 py-1 d-flex align-items-center" style={{ minHeight: '52px' }}>
                                <BadgesContainerView fullWidth center badges={ userBadges } />
                            </Grid>
                        ) }
                    </Column>
                    <Column size={ 5 } className="pe-4">
                        { isHidden ? (
                            <Column gap={ 1 }>
                                <Text small>
                                    <b>{ LocalizeText('extendedprofile.friends.count') }</b> -
                                </Text>
                                <Text bold small>{ LocalizeText('extendedprofile.relstatus') }</Text>
                                <Column gap={ 1 }>
                                    <div className="up-hidden-rel-row">
                                        <i className="nitro-friends-spritesheet icon-heart" />
                                        <div className="up-hidden-rel-text">
                                            <div className="up-hidden-rel-head">Añadir amigos</div>
                                            <div className="up-hidden-rel-sub">No hay amig@s en esta categoría</div>
                                        </div>
                                    </div>
                                    <div className="up-hidden-rel-row">
                                        <i className="nitro-friends-spritesheet icon-smile" />
                                        <div className="up-hidden-rel-text">
                                            <div className="up-hidden-rel-head">Añadir amigos</div>
                                            <div className="up-hidden-rel-sub">No hay amig@s en esta categoría</div>
                                        </div>
                                    </div>
                                    <div className="up-hidden-rel-row">
                                        <i className="nitro-friends-spritesheet icon-bobba" />
                                        <div className="up-hidden-rel-text">
                                            <div className="up-hidden-rel-head">Añadir amigos</div>
                                            <div className="up-hidden-rel-sub">No hay amig@s en esta categoría</div>
                                        </div>
                                    </div>
                                </Column>
                            </Column>
                        ) : (
                            userRelationships &&
                                <FriendsContainerView relationships={ userRelationships } friendsCount={ Math.max(0, userProfile.friendsCount - 1) } />
                        ) }
                    </Column>
                </Grid>
                <div className="user-profile-stats-bar-2012">
                    <div className="up-stat-cell" onClick={ () => CreateLinkEvent(`navigator/search/hotel_view/owner:${ userProfile.username }`) }>
                        <img src={ iconRooms2012Img } alt="" width={ 30 } height={ 22 } className="up-stat-ico" />
                        <span className="up-stat-label"><u>{ LocalizeText('extendedprofile.rooms') || 'Salas' }</u></span>
                    </div>
                    <div className="up-stat-cell" onClick={ () => CreateLinkEvent('battlepass/toggle') }>
                        <img src={ iconLevel2012Img } alt="" width={ 28 } height={ 16 } className="up-stat-ico" />
                        <span className="up-stat-label"><u>Nivel</u> { battlePassLevel }</span>
                    </div>
                    <div className="up-stat-cell" onClick={ () => CreateLinkEvent('achievements/toggle') }>
                        <img src={ iconBadges2012Img } alt="" width={ 23 } height={ 23 } className="up-stat-ico" />
                        <span className="up-stat-label"><u>Placas</u> { userBadges?.length || 0 }</span>
                    </div>
                    <div className="up-stat-cell" onClick={ () => CreateLinkEvent(`streak/open/${ userProfile.id }`) }>
                        <img src={ iconStreak2012Img } alt="" width={ 17 } height={ 22 } className="up-stat-ico" />
                        <span className="up-stat-label"><u>Racha</u> { userStreak }</span>
                    </div>
                </div>
                { isHidden ? (
                    <div className="up-hidden-groups-box">
                        El perfil completo de este Habbten está oculto.
                    </div>
                ) : (
                    <GroupsContainerView fullWidth itsMe={ isOwnProfile } groups={ userProfile.groups } onLeaveGroup={ onLeaveGroup } />
                ) }
            </NitroCardContentView>
        </NitroCardView>
    )
}
