import { useEffect, useState } from 'react';
import skinNocturnoAvatarBgImg from '../../assets/images/profile-skins/profile_skin_nocturno_avatar_bg.png';

export interface UserProfileSkinState
{
    skinId: string;
    hideFrame: boolean;
}

const DEFAULT_SKIN: UserProfileSkinState = { skinId: 'none', hideFrame: false };
const skinCache = new Map<number, UserProfileSkinState>();

export function getProfileSkinAvatarBg(skinId: string): string | null
{
    if(skinId === 'habbten_nocturno') return skinNocturnoAvatarBgImg;
    return null;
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
