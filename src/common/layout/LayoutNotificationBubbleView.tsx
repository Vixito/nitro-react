import { FC, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flex, FlexProps } from '..';

export interface LayoutNotificationBubbleViewProps extends FlexProps
{
    fadesOut?: boolean;
    timeoutMs?: number;
    onClose: () => void;
}

const EXIT_ANIMATION_MS = 380;

export const LayoutNotificationBubbleView: FC<LayoutNotificationBubbleViewProps> = props =>
{
    const { fadesOut = true, timeoutMs = 8000, onClose = null, onClick = null, overflow = 'hidden', classNames = [], ...rest } = props;
    const [ isExiting, setIsExiting ] = useState(false);
    const closingRef = useRef(false);
    const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const triggerClose = useCallback(() =>
    {
        if(closingRef.current) return;
        closingRef.current = true;
        setIsExiting(true);

        exitTimerRef.current = setTimeout(() =>
        {
            if(onClose) onClose();
        }, EXIT_ANIMATION_MS);
    }, [ onClose ]);

    const handleClick = useCallback((event: MouseEvent<HTMLDivElement>) =>
    {
        if(onClick) onClick(event);
        triggerClose();
    }, [ onClick, triggerClose ]);

    const getClassNames = useMemo(() =>
    {
        const newClassNames: string[] = [ 'nitro-notification-bubble', 'rounded' ];

        if(isExiting) newClassNames.push('is-bubble-exiting');
        if(classNames.length) newClassNames.push(...classNames);

        return newClassNames;
    }, [ classNames, isExiting ]);

    useEffect(() =>
    {
        return () =>
        {
            if(exitTimerRef.current) clearTimeout(exitTimerRef.current);
        };
    }, []);

    useEffect(() =>
    {
        if(!fadesOut) return;

        const timeout = setTimeout(() =>
        {
            triggerClose();
        }, timeoutMs);

        return () => clearTimeout(timeout);
    }, [ fadesOut, timeoutMs, triggerClose ]);

    return (
        <Flex overflow={ overflow } classNames={ getClassNames } onClick={ handleClick } { ...rest } />
    );
}
