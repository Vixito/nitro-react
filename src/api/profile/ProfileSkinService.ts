import { useEffect, useState } from 'react';
import skinNocturnoHeaderImg from '../../assets/images/profile-skins/profile_skin_nocturno_header.png';
import skinNocturnoAvatarBgImg from '../../assets/images/profile-skins/profile_skin_nocturno_avatar_bg.png';
import skinNocturnoSideImg from '../../assets/images/profile-skins/profile_skin_nocturno_side.png';
import skinNocturnoCornerTlImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_tl.png';
import skinNocturnoCornerTrImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_tr.png';
import skinNocturnoCornerBlImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_bl.png';
import skinNocturnoCornerBrImg from '../../assets/images/profile-skins/profile_skin_nocturno_corner_br.png';
import skinMewHeaderImg from '../../assets/images/profile-skins/profile_skin_mew_header.png';
import skinMewAvatarBgImg from '../../assets/images/profile-skins/profile_skin_mew_avatar_bg.png';
import skinMewSideImg from '../../assets/images/profile-skins/profile_skin_mew_side.png';
import skinMewCornerTlImg from '../../assets/images/profile-skins/profile_skin_mew_corner_tl.png';
import skinMewCornerTrImg from '../../assets/images/profile-skins/profile_skin_mew_corner_tr.png';
import skinMewCornerBlImg from '../../assets/images/profile-skins/profile_skin_mew_corner_bl.png';
import skinMewCornerBrImg from '../../assets/images/profile-skins/profile_skin_mew_corner_br.png';

export interface ProfileSkinAssetSet
{
    header: string;
    avatarBg: string;
    side: string;
    cornerTl: string;
    cornerTr: string;
    cornerBl: string;
    cornerBr: string;
}

export const PROFILE_SKIN_ASSETS: Record<string, ProfileSkinAssetSet> = {
    habbten_nocturno: {
        header: skinNocturnoHeaderImg,
        avatarBg: skinNocturnoAvatarBgImg,
        side: skinNocturnoSideImg,
        cornerTl: skinNocturnoCornerTlImg,
        cornerTr: skinNocturnoCornerTrImg,
        cornerBl: skinNocturnoCornerBlImg,
        cornerBr: skinNocturnoCornerBrImg
    },
    mew_dream: {
        header: skinMewHeaderImg,
        avatarBg: skinMewAvatarBgImg,
        side: skinMewSideImg,
        cornerTl: skinMewCornerTlImg,
        cornerTr: skinMewCornerTrImg,
        cornerBl: skinMewCornerBlImg,
        cornerBr: skinMewCornerBrImg
    }
};

export interface UserProfileSkinState
{
    skinId: string;
    hideFrame: boolean;
}

const DEFAULT_SKIN: UserProfileSkinState = { skinId: 'none', hideFrame: false };
const skinCache = new Map<number, UserProfileSkinState>();

export function getProfileSkinAssets(skinId: string): ProfileSkinAssetSet | null
{
    return PROFILE_SKIN_ASSETS[skinId] || null;
}

export function getProfileSkinAvatarBg(skinId: string): string | null
{
    return PROFILE_SKIN_ASSETS[skinId]?.avatarBg || null;
}

export function notifyProfileSkinUpdated(userId: number, skinId: string, hideFrame: boolean): void
{
    if(!userId || userId <= 0) return;
    const next: UserProfileSkinState = {
        skinId: typeof skinId === 'string' ? skinId : 'none',
        hideFrame: Boolean(hideFrame)
    };
    skinCache.set(userId, next);
    window.dispatchEvent(new CustomEvent('habbten-profile-skin-updated', {
        detail: { userId, skinId: next.skinId, hideFrame: next.hideFrame }
    }));
}

export function useUserProfileSkin(userId?: number): UserProfileSkinState
{
    const [ state, setState ] = useState<UserProfileSkinState>(() =>
        (userId && skinCache.has(userId)) ? skinCache.get(userId)! : DEFAULT_SKIN
    );

    useEffect(() =>
    {
        if(!userId || userId <= 0)
        {
            setState(DEFAULT_SKIN);
            return;
        }

        const cached = skinCache.get(userId);
        if(cached) setState(cached);

        let cancelled = false;
        fetch(`/api/client/profile-skin/${ userId }`, { credentials: 'include' })
            .then(r => r.json())
            .then(data =>
            {
                if(cancelled) return;
                const next: UserProfileSkinState = (data && data.success)
                    ? { skinId: typeof data.skinId === 'string' ? data.skinId : 'none', hideFrame: Boolean(data.hideFrame) }
                    : DEFAULT_SKIN;
                skinCache.set(userId, next);
                setState(next);
            })
            .catch(() => {});

        const onUpdated = (e: Event) =>
        {
            const detail = (e as CustomEvent<{ userId?: number; skinId?: string; hideFrame?: boolean }>).detail;
            if(!detail || detail.userId !== userId) return;
            const next: UserProfileSkinState = {
                skinId: typeof detail.skinId === 'string' ? detail.skinId : 'none',
                hideFrame: Boolean(detail.hideFrame)
            };
            skinCache.set(userId, next);
            setState(next);
        };

        window.addEventListener('habbten-profile-skin-updated', onUpdated);
        return () =>
        {
            cancelled = true;
            window.removeEventListener('habbten-profile-skin-updated', onUpdated);
        };
    }, [ userId ]);

    return state;
}
