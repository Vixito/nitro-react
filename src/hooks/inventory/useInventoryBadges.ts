import { BadgeReceivedEvent, BadgesEvent, RequestBadgesComposer, SetActivatedBadgesComposer } from '@nitrots/nitro-renderer';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBetween } from 'use-between';
import { GetConfiguration, SendMessageComposer, UnseenItemCategory } from '../../api';
import { useMessageEvent } from '../events';
import { useSharedVisibility } from '../useSharedVisibility';
import { useInventoryUnseenTracker } from './useInventoryUnseenTracker';

const useInventoryBadgesState = () =>
{
    const [ needsUpdate, setNeedsUpdate ] = useState(true);
    const [ badgeCodes, setBadgeCodes ] = useState<string[]>([]);
    const [ badgeIds, setBadgeIds ] = useState<Map<string, number>>(new Map<string, number>());
    const [ activeBadgeCodes, setActiveBadgeCodes ] = useState<string[]>([]);
    const [ selectedBadgeCode, setSelectedBadgeCode ] = useState<string>(null);
    const pendingSelectBadgeRef = useRef<string | null>(null);
    const { isVisible = false, activate = null, deactivate = null } = useSharedVisibility();
    const { isUnseen = null, resetCategory = null } = useInventoryUnseenTracker();

    const maxBadgeCount = GetConfiguration<number>('user.badges.max.slots', 5);
    const isWearingBadge = (badgeCode: string) => (activeBadgeCodes.indexOf(badgeCode) >= 0);
    const canWearBadges = () => (activeBadgeCodes.length < maxBadgeCount);

    const toggleBadge = (badgeCode: string) =>
    {
        setActiveBadgeCodes(prevValue =>
        {
            const newValue = [ ...prevValue ];

            const index = newValue.indexOf(badgeCode);

            if(index === -1)
            {
                if(!canWearBadges()) return prevValue;

                newValue.push(badgeCode);
            }
            else
            {
                newValue.splice(index, 1);
            }

            const composer = new SetActivatedBadgesComposer();

            for(let i = 0; i < maxBadgeCount; i++) composer.addActivatedBadge(newValue[i] ?? '');

            SendMessageComposer(composer);

            try {
                window.dispatchEvent(new CustomEvent('nitro-own-badges-updated', { detail: newValue }));
            } catch(e) {}

            return newValue;
        });
    }

    const getBadgeId = (badgeCode: string) =>
    {
        const index = badgeCodes.indexOf(badgeCode);

        if(index === -1) return 0;

        return (badgeIds.get(badgeCode) ?? 0);
    }

    const focusBadge = useCallback((badgeCode: string) =>
    {
        const target = (badgeCode || '').trim();
        if(!target) return;

        pendingSelectBadgeRef.current = target;
        setSelectedBadgeCode(target);
        SendMessageComposer(new RequestBadgesComposer());
    }, []);

    useMessageEvent<BadgesEvent>(BadgesEvent, event =>
    {
        const parser = event.getParser();
        const incomingCodes = parser.getAllBadgeCodes();

        setBadgeIds(prevValue =>
        {
            const newValue = new Map(prevValue);

            incomingCodes.forEach(code =>
            {
                const badgeId = parser.getBadgeId(code);
                newValue.set(code, badgeId);
            });
            
            return newValue;
        });

        setActiveBadgeCodes(parser.getActiveBadgeCodes());
        setBadgeCodes(prev =>
        {
            const existing = new Set(prev);
            const badgesToAdd = incomingCodes.filter(code => !existing.has(code));
            return badgesToAdd.length ? [ ...prev, ...badgesToAdd ] : prev;
        });
    });

    useMessageEvent<BadgeReceivedEvent>(BadgeReceivedEvent, event =>
    {
        const parser = event.getParser();
        const unseen = isUnseen(UnseenItemCategory.BADGE, parser.badgeId);

        setBadgeCodes(prevValue =>
        {
            const newValue = prevValue.filter(code => code !== parser.badgeCode);

            if(unseen) newValue.unshift(parser.badgeCode);
            else newValue.push(parser.badgeCode);

            return newValue;
        });

        setBadgeIds(prevValue =>
        {
            const newValue = new Map(prevValue);

            newValue.set(parser.badgeCode, parser.badgeId);

            return newValue;
        });

        if(pendingSelectBadgeRef.current === parser.badgeCode)
        {
            setSelectedBadgeCode(parser.badgeCode);
            pendingSelectBadgeRef.current = null;
        }
    });

    useEffect(() =>
    {
        if(!badgeCodes || !badgeCodes.length) return;

        const pendingTarget = pendingSelectBadgeRef.current;
        if(pendingTarget && (badgeCodes.indexOf(pendingTarget) >= 0))
        {
            setSelectedBadgeCode(pendingTarget);
            pendingSelectBadgeRef.current = null;
            return;
        }

        setSelectedBadgeCode(prevValue =>
        {
            let newValue = prevValue;

            if(newValue && (badgeCodes.indexOf(newValue) === -1) && (newValue !== pendingTarget)) newValue = null;

            if(!newValue) newValue = badgeCodes[0];

            return newValue;
        });
    }, [ badgeCodes ]);

    useEffect(() =>
    {
        if(!isVisible) return;

        return () =>
        {
            resetCategory(UnseenItemCategory.BADGE);
        }
    }, [ isVisible, resetCategory ]);

    useEffect(() =>
    {
        if(!isVisible || !needsUpdate) return;

        SendMessageComposer(new RequestBadgesComposer());

        setNeedsUpdate(false);
    }, [ isVisible, needsUpdate ]);

    return { badgeCodes, activeBadgeCodes, selectedBadgeCode, setSelectedBadgeCode, focusBadge, isWearingBadge, canWearBadges, toggleBadge, getBadgeId, activate, deactivate };
}

export const useInventoryBadges = () => useBetween(useInventoryBadgesState);
