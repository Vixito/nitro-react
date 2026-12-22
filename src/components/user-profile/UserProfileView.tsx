import { ExtendedProfileChangedMessageEvent, RelationshipStatusInfoEvent, RelationshipStatusInfoMessageParser, RoomEngineObjectEvent, RoomObjectCategory, RoomObjectType, UserCurrentBadgesComposer, UserCurrentBadgesEvent, UserProfileEvent, UserProfileParser, UserRelationshipsComposer } from '@nitrots/nitro-renderer';
import { CSSProperties, FC, useEffect, useState } from 'react';
import { CreateLinkEvent, GetRoomSession, GetSessionDataManager, GetUserProfile, LocalizeText, SendMessageComposer } from '../../api';
import { getProfileFrameDef, getProfileSkinAssets, getProfileSkinAvatarBg, notifyProfileSkinUpdated } from '../../api/profile/ProfileSkinService';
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
import iconBlockUserImg from '../../assets/images/friends/icon_block_user.png';

export const UserProfileView: FC<{}> = props =>
{
    const [ userProfile, setUserProfile ] = useState<UserProfileParser>(null);
    const [ userBadges, setUserBadges ] = useState<string[]>([]);
    const [ userRelationships, setUserRelationships ] = useState<RelationshipStatusInfoMessageParser>(null);
    const [ battlePassLevel, setBattlePassLevel ] = useState<number>(1);
    const [ userStreak, setUserStreak ] = useState<number>(0);
    const [ profileMeta, setProfileMeta ] = useState<{ profilePrivate: boolean; isBlockedByMe: boolean; hasBlockedMe: boolean; isHidden: boolean; isVip: boolean }>({
        profilePrivate: false,
        isBlockedByMe: false,
        hasBlockedMe: false,
        isHidden: false,
        isVip: false
    });
    const [ actionBusy, setActionBusy ] = useState(false);
    const [ profileSkin, setProfileSkin ] = useState<{ skinId: string; bgId: string; bannerId: string; hideFrame: boolean }>({ skinId: 'none', bgId: 'none', bannerId: 'none', hideFrame: false });
    const [ viewerHideFrame, setViewerHideFrame ] = useState(false);
    const [ skinSaving, setSkinSaving ] = useState(false);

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

    const profileUserId = userProfile?.id;
    const profileAchievementPoints = userProfile?.achievementPoints;

    useEffect(() =>
    {
        if(!profileUserId) return;

        let cancelled = false;
        setBattlePassLevel(1);

        fetch(`/api/battlepass/data?user_id=${ profileUserId }`)
            .then(r => r.json())
            .then(data =>
            {
                if(cancelled) return;
                if(data && data.success && data.user && data.user.level)
                {
                    setBattlePassLevel(data.user.level);
                }
                else
                {
                    setBattlePassLevel(1);
                }
            })
            .catch(() =>
            {
                if(!cancelled) setBattlePassLevel(1);
            });
        fetch(`/api/client/streak/${ profileUserId }`, { credentials: 'include' })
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
        fetch(`/api/client/profile-meta/${ profileUserId }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(data && data.success)
                {
                    setProfileMeta({
                        profilePrivate: Boolean(data.profilePrivate),
                        isBlockedByMe: Boolean(data.isBlockedByMe),
                        hasBlockedMe: Boolean(data.hasBlockedMe),
                        isHidden: Boolean(data.isHidden),
                        isVip: Boolean(data.isVip)
                    });
                }
                else
                {
                    setProfileMeta({ profilePrivate: false, isBlockedByMe: false, hasBlockedMe: false, isHidden: false, isVip: false });
                }
            })
            .catch(() => setProfileMeta({ profilePrivate: false, isBlockedByMe: false, hasBlockedMe: false, isHidden: false, isVip: false }));
        setViewerHideFrame(false);
        fetch(`/api/client/profile-skin/${ profileUserId }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(cancelled) return;
                if(data && data.success)
                {
                    setProfileSkin({
                        skinId: typeof data.skinId === 'string' ? data.skinId : 'none',
                        bgId: typeof data.bgId === 'string' ? data.bgId : 'none',
                        bannerId: typeof data.bannerId === 'string' ? data.bannerId : 'none',
                        hideFrame: Boolean(data.hideFrame)
                    });
                }
                else
                {
                    setProfileSkin({ skinId: 'none', bgId: 'none', bannerId: 'none', hideFrame: false });
                }
            })
            .catch(() =>
            {
                if(!cancelled) setProfileSkin({ skinId: 'none', bgId: 'none', bannerId: 'none', hideFrame: false });
            });
        return () => { cancelled = true; };
    }, [ profileUserId ]);

    useEffect(() =>
    {
        const onSkinUpdated = (e: Event) =>
        {
            const detail = (e as CustomEvent<{ userId?: number; skinId?: string; bgId?: string; bannerId?: string; hideFrame?: boolean }>).detail;
            if(!detail || !profileUserId || detail.userId !== profileUserId) return;
            setProfileSkin(prev => ({
                skinId: typeof detail.skinId === 'string' ? detail.skinId : prev.skinId,
                bgId: typeof detail.bgId === 'string' ? detail.bgId : prev.bgId,
                bannerId: typeof detail.bannerId === 'string' ? detail.bannerId : prev.bannerId,
                hideFrame: typeof detail.hideFrame === 'boolean' ? detail.hideFrame : prev.hideFrame
            }));
        };
        window.addEventListener('habbten-profile-skin-updated', onSkinUpdated);
        return () => window.removeEventListener('habbten-profile-skin-updated', onSkinUpdated);
    }, [ profileUserId ]);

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
                catch(_)
                {}
                setProfileMeta(prev => ({ ...prev, isBlockedByMe: nextBlocked }));
                window.dispatchEvent(new CustomEvent('habbten-blocks-updated'));
            }
        }
        catch(_)
        {}
        finally
        {
            setActionBusy(false);
        }
    };

    const saveOwnProfileSkin = async (nextSkinId: string, nextHideFrame: boolean) =>
    {
        if(!userProfile || skinSaving || userProfile.id !== GetSessionDataManager().userId) return;
        setSkinSaving(true);
        try
        {
            const res = await fetch('/api/client/profile-skin', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ skinId: nextSkinId, hideFrame: nextHideFrame })
            });
            const data = await res.json();
            if(data && data.success)
            {
                const finalSkin = data.skinId || nextSkinId;
                const finalHide = Boolean(data.hideFrame);
                setProfileSkin(prev => ({ ...prev, skinId: finalSkin, hideFrame: finalHide }));
                notifyProfileSkinUpdated(userProfile.id, finalSkin, finalHide, data.bgId, data.bannerId);
            }
        }
        catch(_)
        {}
        finally
        {
            setSkinSaving(false);
        }
    };

    if(!userProfile) return null;

    const isOwnProfile = (userProfile.id === GetSessionDataManager().userId);
    const isHidden = !isOwnProfile && profileMeta.isHidden;
    const isBlocked = !isOwnProfile && (profileMeta.isBlockedByMe || profileMeta.hasBlockedMe);
    const skinAssets = getProfileSkinAssets(profileSkin.skinId);
    const frameDef = getProfileFrameDef(profileSkin.skinId);
    const overlayFrameUrl = (frameDef?.isOverlay && frameDef.overlayUrl) ? frameDef.overlayUrl : null;
    const hasEquippedSkin = Boolean(skinAssets || overlayFrameUrl);
    const isSkinVisible = hasEquippedSkin && (isOwnProfile ? !profileSkin.hideFrame : !viewerHideFrame);
    const effectiveBgId = profileSkin.bgId !== 'none' ? profileSkin.bgId : (skinAssets ? profileSkin.skinId : 'none');
    const isTallProfileBg = effectiveBgId.startsWith('fondo_');
    const effectiveAvatarBgUrl = getProfileSkinAvatarBg(effectiveBgId);

    const cardStyle: CSSProperties = {};
    if(isSkinVisible && skinAssets)
    {
        (cardStyle as any)['--up-skin-header-bg'] = `url(${ skinAssets.header })`;
        (cardStyle as any)['--up-skin-side-bg'] = `url(${ skinAssets.side })`;
    }
    if(effectiveAvatarBgUrl)
    {
        (cardStyle as any)['--up-skin-avatar-bg'] = `url(${ effectiveAvatarBgUrl })`;
    }

    return (
        <NitroCardView
            uniqueKey="nitro-user-profile"
            theme="primary-slim"
            className={ `user-profile no-resize ${ isSkinVisible && skinAssets ? `has-profile-skin profile-skin-${ profileSkin.skinId }` : '' } ${ isSkinVisible && overlayFrameUrl ? 'has-overlay-marco' : '' } ${ effectiveAvatarBgUrl ? 'has-profile-bg' : '' } ${ effectiveAvatarBgUrl && isTallProfileBg ? 'has-tall-profile-bg' : '' }` }
            style={ Object.keys(cardStyle).length > 0 ? cardStyle : undefined }
        >
            { isSkinVisible && overlayFrameUrl && (
                <img src={ overlayFrameUrl } alt="" className="up-full-marco-overlay" />
            ) }
            { isSkinVisible && skinAssets && (
                <>
                    <img src={ skinAssets.cornerTl } alt="" className="up-skin-corner up-skin-corner-tl" />
                    <img src={ skinAssets.cornerTr } alt="" className="up-skin-corner up-skin-corner-tr" />
                    <div className="up-skin-side up-skin-side-left" />
                    <div className="up-skin-side up-skin-side-right" />
                    <img src={ skinAssets.cornerBl } alt="" className="up-skin-corner up-skin-corner-bl" />
                    <img src={ skinAssets.cornerBr } alt="" className="up-skin-corner up-skin-corner-br" />
                </>
            ) }
            <NitroCardHeaderView headerText={ LocalizeText('extendedprofile.caption') } onCloseClick={ onClose } />
            <NitroCardContentView overflow="hidden" className="position-relative">
                { !isOwnProfile && (
                    <button
                        type="button"
                        className={ `up-corner-action-btn up-block-btn ${ profileMeta.isBlockedByMe ? 'is-active' : '' }` }
                        title={ profileMeta.isBlockedByMe ? 'Desbloquear usuario' : 'Bloquear usuario' }
                        disabled={ actionBusy }
                        onClick={ handleToggleBlock }
                    >
                        <img src={ iconBlockUserImg } alt="" width={ 15 } height={ 15 } className="up-block-ico" />
                    </button>
                ) }
                <Grid fullHeight={ false } gap={ 2 } className="align-items-stretch">
                    <Column size={ 7 } gap={ 1 } className="user-container pe-2 up-profile-user-column">
                        <UserContainerView userProfile={ userProfile } isHidden={ isHidden } isBlocked={ isBlocked } isVip={ profileMeta.isVip } />
                        { isOwnProfile ? (
                            <Flex justifyContent="between" alignItems="center" gap={ 1 } className="px-1 mt-1 up-profile-links-row" style={ { fontSize: '11px' } }>
                                <Text underline pointer onClick={ () => CreateLinkEvent('avatar-editor/toggle') }>Cambiar look</Text>
                                <Text underline pointer onClick={ () => CreateLinkEvent('inventory/badges') }>Cambiar placas</Text>
                                { hasEquippedSkin ? (
                                    <Text
                                        underline
                                        pointer
                                        onClick={ () => saveOwnProfileSkin(profileSkin.skinId, !profileSkin.hideFrame) }
                                    >
                                        { profileSkin.hideFrame ? 'Mostrar marco' : 'Ocultar marco' }
                                    </Text>
                                ) : (
                                    <Text
                                        underline
                                        pointer
                                        onClick={ () => CreateLinkEvent('inventory/frames') }
                                    >
                                        Marcos
                                    </Text>
                                ) }
                            </Flex>
                        ) : (
                            hasEquippedSkin && (
                                <Flex justifyContent="end" className="px-1 mt-1" style={ { fontSize: '11px' } }>
                                    <Text underline pointer onClick={ () => setViewerHideFrame(prev => !prev) }>
                                        { viewerHideFrame ? 'Mostrar marco' : 'Ocultar marco' }
                                    </Text>
                                </Flex>
                            )
                        ) }
                        { isOwnProfile && hasEquippedSkin && (
                            <Flex justifyContent="end" className="px-1" style={ { fontSize: '10px', opacity: 0.85 } }>
                                <Text underline pointer onClick={ () => CreateLinkEvent('inventory/frames') }>
                                    Cambiar marco en Inventario
                                </Text>
                            </Flex>
                        ) }
                        { isHidden ? (
                            <div className="up-hidden-badges-placeholder rounded" />
                        ) : (
                            <div className="up-badges-strip bg-muted rounded">
                                <BadgesContainerView center badges={ userBadges } />
                            </div>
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
