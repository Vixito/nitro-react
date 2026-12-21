import { AchievementNotificationMessageEvent, ActivityPointNotificationMessageEvent, BadgeReceivedEvent, ClubGiftNotificationEvent, ClubGiftSelectedEvent, ConnectionErrorEvent, HabboBroadcastMessageEvent, HotelClosedAndOpensEvent, HotelClosesAndWillOpenAtEvent, HotelWillCloseInMinutesEvent, InfoFeedEnableMessageEvent, MaintenanceStatusMessageEvent, ModeratorCautionEvent, ModeratorMessageEvent, MOTDNotificationEvent, NotificationDialogMessageEvent, PetLevelNotificationEvent, PetReceivedMessageEvent, RespectReceivedEvent, RoomEnterEffect, RoomEnterEvent, SimpleAlertMessageEvent, UserBannedMessageEvent, UserCreditsEvent, UserCurrencyEvent, Vector3d } from '@nitrots/nitro-renderer';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBetween } from 'use-between';
import { GetConfiguration, GetNitroInstance, GetRoomEngine, GetSessionDataManager, LocalizeBadgeName, LocalizeText, NotificationAlertItem, NotificationAlertType, NotificationBubbleItem, NotificationBubbleType, NotificationConfirmItem, PlaySound, ProductImageUtility, TradingNotificationType } from '../../api';
import { useMessageEvent } from '../events';
import { useGameCenter } from '../game-center';

const cleanText = (text: string) => (text && text.length) ? text.replace(/\\r/g, '\r') : '';

const getTimeZeroPadded = (time: number) =>
{
    const text = ('0' + time);

    return text.substr((text.length - 2), text.length);
}

let modDisclaimerTimeout: ReturnType<typeof setTimeout> = null;

const isShockwaveEra = () => (typeof document !== 'undefined') && (document.body?.dataset?.era === 'shockwave2006' || document.body?.classList?.contains('era-shockwave-2006'));
const isRpClient = () => (typeof document !== 'undefined') && document.body?.classList?.contains('habbten-rp-client');
const isClassicCurrencyNotice = (text?: string, type?: string, iconUrl?: string) => Boolean(
    (text && /(diamante|diamond|ducket|crédito|credito|credit|loyalty|pixel|habbo club|hc gift)/i.test(text)) ||
    (type && /(diamond|loyalty|ducket|credit|currency|club_gift|hc_gift)/i.test(type)) ||
    (iconUrl && /(currency|diamond|ducket|credit|loyalty|\/-1\.png|\/5\.png|\/0\.png)/i.test(iconUrl))
);

const formatCurrencyRewardText = (type: number, amount: number): string =>
{
    const absAmount = Math.round(amount);
    const formatted = absAmount.toLocaleString('es-ES');

    if(type === -1) return `¡Has recibido ${ formatted } ${ absAmount === 1 ? 'Crédito' : 'Créditos' }!`;
    if(type === 0) return `¡Has recibido ${ formatted } ${ absAmount === 1 ? 'Ducket' : 'Duckets' }!`;
    if(type === 5) return `¡Has recibido ${ formatted } ${ absAmount === 1 ? 'Diamante' : 'Diamantes' }!`;

    return `¡Has recibido ${ formatted } ${ absAmount === 1 ? 'Punto' : 'Puntos' }!`;
};

const getReadableBadgeLabel = (badgeCode: string): string =>
{
    if(!badgeCode) return '';

    const localized = LocalizeBadgeName(badgeCode);
    if(!localized || localized === `badge_name_${ badgeCode }` || localized === badgeCode) return badgeCode;

    return localized;
};

const useNotificationState = () =>
{
    const [ alerts, setAlerts ] = useState<NotificationAlertItem[]>([]);
    const [ bubbleAlerts, setBubbleAlerts ] = useState<NotificationBubbleItem[]>([]);
    const [ confirms, setConfirms ] = useState<NotificationConfirmItem[]>([]);
    const [ bubblesDisabled, setBubblesDisabled ] = useState(false);
    const [ modDisclaimerShown, setModDisclaimerShown ] = useState(false);
    const { isBattleBallPlaying = false, isSnowStormPlaying = false, isFastFoodPlaying = false, isWobbleSquabblePlaying = false } = useGameCenter();
    const isAnyMinigamePlaying = Boolean(isBattleBallPlaying || isSnowStormPlaying || isFastFoodPlaying || isWobbleSquabblePlaying);
    const isMinigameActiveRef = useRef(isAnyMinigamePlaying);
    const queuedGameBubblesRef = useRef<NotificationBubbleItem[]>([]);
    const lastCreditsRef = useRef<number | null>(null);
    const lastCurrenciesRef = useRef<Map<number, number> | null>(null);
    const recentBadgeAlertsRef = useRef<Map<string, number>>(new Map());
    const pendingBadgeTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
    const offlineRewardsFetchedRef = useRef(false);

    const getMainNotificationConfig = () => GetConfiguration<{ [key: string]: { delivery?: string, display?: string; title?: string; image?: string }}>('notification', {});

    const getNotificationConfig = (key: string) =>
    {
        const mainConfig = getMainNotificationConfig();

        if(!mainConfig) return null;

        return mainConfig[key];
    }

    const getNotificationPart = (options: Map<string, string>, type: string, key: string, localize: boolean) =>
    {
        if(options.has(key)) return options.get(key);

        const localizeKey = [ 'notification', type, key ].join('.');

        if(GetNitroInstance().localization.hasValue(localizeKey) || localize) return LocalizeText(localizeKey, Array.from(options.keys()), Array.from(options.values()));

        return null;
    }

    const getNotificationImageUrl = (options: Map<string, string>, type: string) =>
    {
        let imageUrl = options.get('image');

        if(!imageUrl) imageUrl = GetConfiguration<string>('image.library.notifications.url', '').replace('%image%', type.replace(/\./g, '_'));

        return LocalizeText(imageUrl);
    }

    const simpleAlert = useCallback((message: string, type: string = null, clickUrl: string = null, clickUrlText: string = null, title: string = null, imageUrl: string = null) =>
    {
        if(!title || !title.length) title = LocalizeText('notifications.broadcast.title');

        if(!type || !type.length) type = NotificationAlertType.DEFAULT;

        const alertItem = new NotificationAlertItem([ cleanText(message) ], type, clickUrl, clickUrlText, title, imageUrl);

        setAlerts(prevValue => [ alertItem, ...prevValue ]);
    }, []);

    const showNitroAlert = useCallback(() => simpleAlert(null, NotificationAlertType.NITRO), [ simpleAlert ]);

    const showSingleBubble = useCallback((message: string, type: string, imageUrl: string = null, internalLink: string = null, title: string = null) =>
    {
        if(bubblesDisabled) return;
        if(isRpClient() && isClassicCurrencyNotice(message, type, imageUrl)) return;

        const notificationItem = new NotificationBubbleItem(message, type, imageUrl, internalLink, title);

        if(isMinigameActiveRef.current)
        {
            queuedGameBubblesRef.current.push(notificationItem);
            return;
        }

        setBubbleAlerts(prevValue => [ notificationItem, ...prevValue ]);
    }, [ bubblesDisabled ]);

    useEffect(() =>
    {
        isMinigameActiveRef.current = isAnyMinigamePlaying;

        if(isAnyMinigamePlaying || !queuedGameBubblesRef.current.length) return;

        const pending = queuedGameBubblesRef.current.splice(0, queuedGameBubblesRef.current.length);
        const timers: ReturnType<typeof setTimeout>[] = [];

        pending.forEach((item, index) =>
        {
            const timer = setTimeout(() =>
            {
                if(isMinigameActiveRef.current)
                {
                    queuedGameBubblesRef.current.push(item);
                    return;
                }
                setBubbleAlerts(prevValue => [ item, ...prevValue ]);
            }, 250 + (index * 180));
            timers.push(timer);
        });

        return () => timers.forEach(t => clearTimeout(t));
    }, [ isAnyMinigamePlaying ]);

    const showNotification = (type: string, options: Map<string, string> = null) =>
    {
        if(!options) options = new Map();

        const configuration = getNotificationConfig(('notification.' + type));

        if(configuration) for(const key in configuration) options.set(key, configuration[key]);

        if (type === 'floorplan_editor.error') options.set('message', options.get('message').replace(/[^a-zA-Z._ ]/g, ''));

        const title = getNotificationPart(options, type, 'title', true);
        const message = getNotificationPart(options, type, 'message', true).replace(/\\r/g, '\r');
        const linkTitle = getNotificationPart(options, type, 'linkTitle', false);
        const linkUrl = getNotificationPart(options, type, 'linkUrl', false);
        const image = getNotificationImageUrl(options, type);

        if(isRpClient())
        {
            const combined = `${ type || '' } ${ title || '' } ${ message || '' }`.toLowerCase();
            if(isClassicCurrencyNotice(`${ title || '' } ${ message || '' }`, type, image)) return;
            if(combined.includes('battlepass') || combined.includes('pase de batalla')) return;
        }

        let resolvedLinkUrl = linkUrl;

        if(type === 'received.badge')
        {
            const badgeMatch = (image || '').match(/\/([^/]+?)\.gif(?:\?|$)/i);
            const matchedCode = badgeMatch ? badgeMatch[1] : null;
            if(matchedCode)
            {
                const pendingTimer = pendingBadgeTimersRef.current.get(matchedCode);
                if(pendingTimer)
                {
                    clearTimeout(pendingTimer);
                    pendingBadgeTimersRef.current.delete(matchedCode);
                }

                const lastNotifiedAt = recentBadgeAlertsRef.current.get(matchedCode) ?? 0;
                if((Date.now() - lastNotifiedAt) < 3500) return;
                recentBadgeAlertsRef.current.set(matchedCode, Date.now());

                if(!resolvedLinkUrl) resolvedLinkUrl = `inventory/badges/${ encodeURIComponent(matchedCode) }`;
            }
            else if(pendingBadgeTimersRef.current.size > 0)
            {
                return;
            }
        }

        const isShockwaveBubble = isShockwaveEra() && (type.toLowerCase().includes('event') || type.toLowerCase().includes('staff') || type.toLowerCase().includes('broadcast'));

        if(options.get('display') === 'BUBBLE' || type.toLowerCase().includes('battlepass') || type.toLowerCase().includes('quest') || type.toLowerCase().includes('reto') || isShockwaveBubble)
        {
            showSingleBubble(LocalizeText(message), NotificationBubbleType.INFO, image, resolvedLinkUrl, isShockwaveEra() ? LocalizeText(title) : null);
        }
        else
        {
            simpleAlert(LocalizeText(message), type, resolvedLinkUrl, linkTitle, title, image);
        }

        if(options.get('sound')) PlaySound(options.get('sound'));
    }

    const showConfirm = useCallback((message: string, onConfirm: () => void, onCancel: () => void, confirmText: string = null, cancelText: string = null, title: string = null, type: string = null) =>
    {
        if(!confirmText || !confirmText.length) confirmText = LocalizeText('generic.confirm');

        if(!cancelText || !cancelText.length) cancelText = LocalizeText('generic.cancel');

        if(!title || !title.length) title = LocalizeText('notifications.broadcast.title');

        const confirmItem = new NotificationConfirmItem(type, message, onConfirm, onCancel, confirmText, cancelText, title);

        setConfirms(prevValue => [ confirmItem, ...prevValue ]);
    }, []);

    const showModeratorMessage = (message: string, url: string = null, showHabboWay: boolean = true) =>
    {
        simpleAlert(message, NotificationAlertType.DEFAULT, url, LocalizeText('mod.alert.link'), LocalizeText('mod.alert.title'));
    }

    const showTradeAlert = useCallback((type: number, otherUsername: string = '') =>
    {
        switch(type)
        {
            case TradingNotificationType.ALERT_SCAM:
                simpleAlert(LocalizeText('inventory.trading.warning.other_not_offering'), null, null, null, LocalizeText('inventory.trading.notification.title'));
                return;
            case TradingNotificationType.HOTEL_TRADING_DISABLED:
            case TradingNotificationType.YOU_NOT_ALLOWED:
            case TradingNotificationType.THEY_NOT_ALLOWED:
            case TradingNotificationType.ROOM_DISABLED:
            case TradingNotificationType.YOU_OPEN:
            case TradingNotificationType.THEY_OPEN:
                simpleAlert(LocalizeText(`inventory.trading.openfail.${ type }`, [ 'otherusername' ], [ otherUsername ]), null, null, null, LocalizeText('inventory.trading.openfail.title'));
                return;
            case TradingNotificationType.ERROR_WHILE_COMMIT:
                simpleAlert(`${ LocalizeText('inventory.trading.notification.caption') }, ${ LocalizeText('inventory.trading.notification.commiterror.info') }`, null, null, null, LocalizeText('inventory.trading.notification.title'));
                return;
            case TradingNotificationType.THEY_CANCELLED:
                simpleAlert(LocalizeText('inventory.trading.info.closed'), null, null, null, LocalizeText('inventory.trading.notification.title'));
                return;
        }
    }, [ simpleAlert ]);

    const closeAlert = useCallback((alert: NotificationAlertItem) =>
    {
        setAlerts(prevValue =>
        {
            const newAlerts = [ ...prevValue ];
            const index = newAlerts.findIndex(value => (alert === value));

            if(index >= 0) newAlerts.splice(index, 1);

            return newAlerts;
        });
    }, []);

    const closeBubbleAlert = useCallback((item: NotificationBubbleItem) =>
    {
        setBubbleAlerts(prevValue =>
        {
            const newAlerts = [ ...prevValue ];
            const index = newAlerts.findIndex(value => (item === value));

            if(index >= 0) newAlerts.splice(index, 1);

            return newAlerts;
        })
    }, []);

    const closeConfirm = useCallback((item: NotificationConfirmItem) =>
    {
        setConfirms(prevValue =>
        {
            const newConfirms = [ ...prevValue ];
            const index = newConfirms.findIndex(value => (item === value));

            if(index >= 0) newConfirms.splice(index, 1);

            return newConfirms;
        })
    }, []);

    useMessageEvent<RespectReceivedEvent>(RespectReceivedEvent, event =>
    {
        const parser = event.getParser();

        if(parser.userId !== GetSessionDataManager().userId) return;

        const text1 = LocalizeText('notifications.text.respect.1');
        const text2 = LocalizeText('notifications.text.respect.2', [ 'count' ], [ parser.respectsReceived.toString() ]);

        showSingleBubble(text1, NotificationBubbleType.RESPECT);
        showSingleBubble(text2, NotificationBubbleType.RESPECT);
    });

    useMessageEvent<HabboBroadcastMessageEvent>(HabboBroadcastMessageEvent, event =>
    {
        const parser = event.getParser();
        const rawMessage = parser.message.replace(/\\r/g, '\r');

        if(isShockwaveEra())
        {
            let linkUrl: string = null;
            const urlMatch = rawMessage.match(/(https?:\/\/[^\s]+)/i);
            if(urlMatch)
            {
                linkUrl = urlMatch[0];
            }
            else
            {
                const roomMatch = rawMessage.match(/(?:sala|room|ir a)\s*:?\s*#?([0-9]+)/i);
                if(roomMatch)
                {
                    linkUrl = `navigator/goto/${ roomMatch[1] }`;
                }
            }

            showSingleBubble(rawMessage, NotificationBubbleType.INFO, null, linkUrl, LocalizeText('notifications.broadcast.title'));
            return;
        }

        simpleAlert(rawMessage, null, null, LocalizeText('notifications.broadcast.title'));
    });

    const showCurrencyRewardBubble = useCallback((type: number, amount: number) =>
    {
        if(isRpClient() || !Number.isFinite(amount) || (amount <= 0)) return;

        const imageUrl = GetConfiguration<string>('currency.asset.icon.url', '').replace('%type%', type.toString());
        showSingleBubble(formatCurrencyRewardText(type, amount), NotificationBubbleType.INFO, imageUrl, null, isShockwaveEra() ? '¡Recompensa!' : null);
    }, [ showSingleBubble ]);

    useMessageEvent<AchievementNotificationMessageEvent>(AchievementNotificationMessageEvent, event =>
    {
        const parser = event.getParser();
        const badgeCode = parser.data.badgeCode;

        if(badgeCode)
        {
            const pendingTimer = pendingBadgeTimersRef.current.get(badgeCode);
            if(pendingTimer)
            {
                clearTimeout(pendingTimer);
                pendingBadgeTimersRef.current.delete(badgeCode);
            }
            recentBadgeAlertsRef.current.set(badgeCode, Date.now());
        }

        const text1 = LocalizeText('achievements.levelup.desc');
        const badgeName = getReadableBadgeLabel(badgeCode) || LocalizeBadgeName(badgeCode);
        const badgeImage = GetSessionDataManager().getBadgeUrl(badgeCode);
        const internalLink = badgeCode ? `inventory/badges/${ encodeURIComponent(badgeCode) }` : ('questengine/achievements/' + parser.data.category);

        showSingleBubble((text1 + ' ' + badgeName), NotificationBubbleType.ACHIEVEMENT, badgeImage, internalLink, isShockwaveEra() ? '¡Placa Recibida!' : null);
    });

    useEffect(() =>
    {
        const onCustomBadgeUnlocked = (evt: Event) =>
        {
            if(isRpClient()) return;

            const detail = (evt as CustomEvent<{ badgeCode?: string; title?: string }>)?.detail;
            const badgeCode = (detail?.badgeCode || '').trim();
            if(!badgeCode) return;

            const lastNotifiedAt = recentBadgeAlertsRef.current.get(badgeCode) ?? 0;
            if((Date.now() - lastNotifiedAt) < 5000) return;

            recentBadgeAlertsRef.current.set(badgeCode, Date.now());

            const label = detail?.title?.trim() || getReadableBadgeLabel(badgeCode);
            const badgeImage = GetSessionDataManager().getBadgeUrl(badgeCode);
            const message = label ? `¡Has recibido la placa: ${ label }!` : '¡Has recibido una nueva placa!';

            showSingleBubble(message, NotificationBubbleType.INFO, badgeImage, `inventory/badges/${ encodeURIComponent(badgeCode) }`, isShockwaveEra() ? '¡Placa Recibida!' : null);
        };

        window.addEventListener('habbten-badge-unlocked', onCustomBadgeUnlocked);
        return () => window.removeEventListener('habbten-badge-unlocked', onCustomBadgeUnlocked);
    }, [ showSingleBubble ]);

    useMessageEvent<BadgeReceivedEvent>(BadgeReceivedEvent, event =>
    {
        if(isRpClient()) return;

        const parser = event.getParser();
        const badgeCode = parser.badgeCode;
        if(!badgeCode) return;

        const lastNotifiedAt = recentBadgeAlertsRef.current.get(badgeCode) ?? 0;
        if((Date.now() - lastNotifiedAt) < 3500) return;

        const existingTimer = pendingBadgeTimersRef.current.get(badgeCode);
        if(existingTimer) clearTimeout(existingTimer);

        const timer = setTimeout(() =>
        {
            pendingBadgeTimersRef.current.delete(badgeCode);

            const checkedAt = recentBadgeAlertsRef.current.get(badgeCode) ?? 0;
            if((Date.now() - checkedAt) < 3500) return;

            recentBadgeAlertsRef.current.set(badgeCode, Date.now());

            const label = getReadableBadgeLabel(badgeCode);
            const badgeImage = GetSessionDataManager().getBadgeUrl(badgeCode);
            const message = label ? `¡Has recibido la placa: ${ label }!` : '¡Has recibido una nueva placa!';

            showSingleBubble(message, NotificationBubbleType.INFO, badgeImage, `inventory/badges/${ encodeURIComponent(badgeCode) }`, isShockwaveEra() ? '¡Placa Recibida!' : null);
        }, 180);

        pendingBadgeTimersRef.current.set(badgeCode, timer);
    });

    useMessageEvent<ClubGiftNotificationEvent>(ClubGiftNotificationEvent, event =>
    {
        if(isRpClient()) return;

        const parser = event.getParser();

        if(parser.numGifts <= 0) return;

        showSingleBubble(parser.numGifts.toString(), NotificationBubbleType.CLUBGIFT, null, ('catalog/open/' + GetConfiguration('catalog.links')['hc.hc_gifts']));
    });

    useMessageEvent<ModeratorMessageEvent>(ModeratorMessageEvent, event =>
    {
        const parser = event.getParser();

        showModeratorMessage(parser.message, parser.url, false);
    });

    const fetchOfflineRewardBubbles = useCallback(() =>
    {
        if(offlineRewardsFetchedRef.current || isRpClient()) return;
        offlineRewardsFetchedRef.current = true;

        window.setTimeout(async () =>
        {
            if(isRpClient()) return;
            try
            {
                const res = await fetch('/api/client/pending-rewards', { credentials: 'include' });
                if(!res.ok) return;
                const data = await res.json();
                const rewards = Array.isArray(data?.rewards) ? data.rewards : [];
                rewards.forEach((item: { kind?: string; currencyType?: number; amount?: number; badgeCode?: string; message?: string }, idx: number) =>
                {
                    window.setTimeout(() =>
                    {
                        if(isRpClient()) return;
                        if(item.kind === 'currency' && typeof item.currencyType === 'number' && Number(item.amount) > 0)
                        {
                            showCurrencyRewardBubble(item.currencyType, Number(item.amount));
                        }
                        else if(item.kind === 'badge' && item.badgeCode)
                        {
                            const code = String(item.badgeCode).trim();
                            const label = getReadableBadgeLabel(code);
                            const badgeImage = GetSessionDataManager().getBadgeUrl(code);
                            const msg = item.message || (label ? `¡Has recibido la placa: ${ label }!` : '¡Has recibido una nueva placa!');
                            showSingleBubble(msg, NotificationBubbleType.INFO, badgeImage, `inventory/badges/${ encodeURIComponent(code) }`, isShockwaveEra() ? '¡Placa Recibida!' : null);
                        }
                        else if(item.kind === 'alert' && item.message)
                        {
                            simpleAlert(item.message, NotificationAlertType.DEFAULT, null, null, LocalizeText('notifications.broadcast.title'));
                        }
                        else if(item.message)
                        {
                            showSingleBubble(item.message, NotificationBubbleType.INFO, null, null, isShockwaveEra() ? '¡Recompensa!' : null);
                        }
                    }, idx * 350);
                });
            }
            catch
            {
                // Ignore transient network failures
            }
        }, 1200);
    }, [ showCurrencyRewardBubble, showSingleBubble, simpleAlert ]);

    useMessageEvent<UserCreditsEvent>(UserCreditsEvent, event =>
    {
        const parser = event.getParser();
        const nextCredits = parseFloat(parser.credits);
        if(!Number.isFinite(nextCredits)) return;

        if(lastCreditsRef.current === null)
        {
            fetchOfflineRewardBubbles();
        }
        else if(nextCredits > lastCreditsRef.current)
        {
            const delta = Math.round(nextCredits - lastCreditsRef.current);
            if(delta > 0) showCurrencyRewardBubble(-1, delta);
        }

        lastCreditsRef.current = nextCredits;
    });

    useMessageEvent<UserCurrencyEvent>(UserCurrencyEvent, event =>
    {
        const parser = event.getParser();
        const incomingCurrencies = parser.currencies;
        if(!incomingCurrencies) return;

        if(lastCurrenciesRef.current === null)
        {
            lastCurrenciesRef.current = new Map(incomingCurrencies);
            return;
        }

        incomingCurrencies.forEach((amount, type) =>
        {
            const prevAmount = lastCurrenciesRef.current.get(type) ?? 0;
            const delta = amount - prevAmount;

            if(delta > 0) showCurrencyRewardBubble(type, delta);

            lastCurrenciesRef.current.set(type, amount);
        });
    });

    useMessageEvent<ActivityPointNotificationMessageEvent>(ActivityPointNotificationMessageEvent, event =>
    {
        const parser = event.getParser();

        if(lastCurrenciesRef.current !== null)
        {
            lastCurrenciesRef.current.set(parser.type, parser.amount);
        }

        if(isRpClient() || (parser.amountChanged <= 0)) return;

        showCurrencyRewardBubble(parser.type, parser.amountChanged);
    });

    useMessageEvent<UserBannedMessageEvent>(UserBannedMessageEvent, event =>
    {
        const parser = event.getParser();

        showModeratorMessage(parser.message);
    });

    useMessageEvent<HotelClosesAndWillOpenAtEvent>(HotelClosesAndWillOpenAtEvent, event =>
    {
        const parser = event.getParser();

        simpleAlert( LocalizeText(('opening.hours.' + (parser.userThrowOutAtClose ? 'disconnected' : 'closed')), [ 'h', 'm' ], [ getTimeZeroPadded(parser.openHour), getTimeZeroPadded(parser.openMinute) ]), NotificationAlertType.DEFAULT, null, null, LocalizeText('opening.hours.title'));
    });

    useMessageEvent<PetReceivedMessageEvent>(PetReceivedMessageEvent, event =>
    {
        const parser = event.getParser();

        const text = LocalizeText('notifications.text.' + (parser.boughtAsGift ? 'petbought' : 'petreceived'));

        let imageUrl: string = null;

        const imageResult = GetRoomEngine().getRoomObjectPetImage(parser.pet.typeId, parser.pet.paletteId, parseInt(parser.pet.color, 16), new Vector3d(45 * 3), 64, null, true);

        if(imageResult) imageUrl = imageResult.getImage().src;

        showSingleBubble(text, NotificationBubbleType.PETLEVEL, imageUrl);
    });

    useMessageEvent<MOTDNotificationEvent>(MOTDNotificationEvent, event =>
    {
        const parser = event.getParser();

        const messages = parser.messages.map(message => cleanText(message));

        const alertItem = new NotificationAlertItem(messages, NotificationAlertType.MOTD, null, null, LocalizeText('notifications.motd.title'));

        setAlerts(prevValue => [ alertItem, ...prevValue ]);
    });

    useMessageEvent<PetLevelNotificationEvent>(PetLevelNotificationEvent, event =>
    {
        const parser = event.getParser();

        let imageUrl: string = null;

        const imageResult = GetRoomEngine().getRoomObjectPetImage(parser.figureData.typeId, parser.figureData.paletteId, parseInt(parser.figureData.color, 16), new Vector3d(45 * 3), 64, null, true);

        if(imageResult) imageUrl = imageResult.getImage().src;

        showSingleBubble(LocalizeText('notifications.text.petlevel', [ 'pet_name', 'level' ], [ parser.petName, parser.level.toString() ]), NotificationBubbleType.PETLEVEL, imageUrl);
    });

    useMessageEvent<InfoFeedEnableMessageEvent>(InfoFeedEnableMessageEvent, event =>
    {
        const parser = event.getParser();

        setBubblesDisabled(!parser.enabled);
    });

    useMessageEvent<ClubGiftSelectedEvent>(ClubGiftSelectedEvent, event =>
    {
        if(isRpClient()) return;

        const parser = event.getParser();

        if(!parser.products || !parser.products.length) return;

        const productData = parser.products[0];

        if(!productData) return;

        showSingleBubble(LocalizeText('notifications.text.club_gift.selected'), NotificationBubbleType.INFO, ProductImageUtility.getProductImageUrl(productData.productType, productData.furniClassId, productData.extraParam));
    });

    useMessageEvent<MaintenanceStatusMessageEvent>(MaintenanceStatusMessageEvent, event =>
    {
        const parser = event.getParser();

        simpleAlert(LocalizeText('maintenance.shutdown', [ 'm', 'd' ], [ parser.minutesUntilMaintenance.toString(), parser.duration.toString() ]), NotificationAlertType.DEFAULT, null, null, LocalizeText('opening.hours.title'));
    });

    useMessageEvent<ModeratorCautionEvent>(ModeratorCautionEvent, event =>
    {
        const parser = event.getParser();

        showModeratorMessage(parser.message, parser.url);
    });

    useMessageEvent<NotificationDialogMessageEvent>(NotificationDialogMessageEvent, event =>
    {
        const parser = event.getParser();
        const typeLower = (parser?.type || '').toLowerCase();
        if (typeLower === 'hotel.event.closed' || typeLower.startsWith('wired.')) return;

        showNotification(parser.type, parser.parameters);
    });

    useMessageEvent<HotelWillCloseInMinutesEvent>(HotelWillCloseInMinutesEvent, event =>
    {
        const parser = event.getParser();

        simpleAlert(LocalizeText('opening.hours.shutdown', [ 'm' ], [ parser.openMinute.toString() ]), NotificationAlertType.DEFAULT, null, null, LocalizeText('opening.hours.title'));
    });

    useMessageEvent<HotelClosedAndOpensEvent>(HotelClosedAndOpensEvent, event =>
    {
        const parser = event.getParser();

        simpleAlert(LocalizeText('opening.hours.disconnected', [ 'h', 'm' ], [ parser.openHour.toString(), parser.openMinute.toString() ]), NotificationAlertType.DEFAULT, null, null, LocalizeText('opening.hours.title'));
    });

    useMessageEvent<ConnectionErrorEvent>(ConnectionErrorEvent, event =>
    {
        const parser = event.getParser();

        switch(parser.errorCode)
        {
            default:
            case 0:
                simpleAlert(LocalizeText('connection.server.error.desc', [ 'errorCode' ], [ parser.errorCode.toString() ]), NotificationAlertType.ALERT, null, null, LocalizeText('connection.server.error.title'));
                break;
            case 1001:
            case 1002:
            case 1003:
            case 1004:
            case 1005:
            case 1006:
            case 1007:
            case 1008:
            case 1009:
            case 1010:
            case 1011:
            case 1012:
            case 1013:
            case 1014:
            case 1015:
            case 1016:
            case 1017:
            case 1018:
            case 1019:
                event.connection.dispose();
                break;
            case 4013:
                simpleAlert(LocalizeText('connection.room.maintenance.desc'), NotificationAlertType.ALERT, null, null, LocalizeText('connection.room.maintenance.title'));
                break;
        }
    });

    useMessageEvent<SimpleAlertMessageEvent>(SimpleAlertMessageEvent, event =>
    {
        const parser = event.getParser();
        const titleLower = parser.titleMessage ? parser.titleMessage.toLowerCase() : '';

        if (titleLower && (titleLower.includes('pase de batalla') || titleLower.includes('reto'))) {
            if (isRpClient()) return;
            showSingleBubble(LocalizeText(parser.alertMessage), NotificationBubbleType.INFO, null, null, isShockwaveEra() ? LocalizeText(parser.titleMessage) : null);
            return;
        }

        if (isShockwaveEra() && titleLower && (titleLower.includes('alerta') || titleLower.includes('evento') || titleLower.includes('staff') || titleLower.includes('hotel') || titleLower.includes('broadcast'))) {
            let linkUrl: string = null;
            const urlMatch = parser.alertMessage.match(/(https?:\/\/[^\s]+)/i);
            if(urlMatch)
            {
                linkUrl = urlMatch[0];
            }
            else
            {
                const roomMatch = parser.alertMessage.match(/(?:sala|room|ir a)\s*:?\s*#?([0-9]+)/i);
                if(roomMatch) linkUrl = `navigator/goto/${ roomMatch[1] }`;
            }
            showSingleBubble(LocalizeText(parser.alertMessage), NotificationBubbleType.INFO, null, linkUrl, LocalizeText(parser.titleMessage));
            return;
        }

        simpleAlert(LocalizeText(parser.alertMessage), NotificationAlertType.DEFAULT, null, null, LocalizeText(parser.titleMessage ? parser.titleMessage : 'notifications.broadcast.title'));
    });

    const onRoomEnterEvent = useCallback(() =>
    {
        if(modDisclaimerShown) return;

        if(RoomEnterEffect.isRunning())
        {
            if(modDisclaimerTimeout) return;

            modDisclaimerTimeout = setTimeout(() =>
            {
                onRoomEnterEvent();
            }, (RoomEnterEffect.totalRunningTime + 5000));
        }
        else
        {
            if(modDisclaimerTimeout)
            {
                clearTimeout(modDisclaimerTimeout);

                modDisclaimerTimeout = null;
            }

            showSingleBubble(LocalizeText('mod.chatdisclaimer'), NotificationBubbleType.INFO, null, null, isShockwaveEra() ? 'Aviso de Seguridad' : null);

            setModDisclaimerShown(true);
        }
    }, [ modDisclaimerShown, showSingleBubble ]);

    useMessageEvent<RoomEnterEvent>(RoomEnterEvent, onRoomEnterEvent);

    return { alerts, bubbleAlerts, confirms, simpleAlert, showNitroAlert, showTradeAlert, showConfirm, showSingleBubble, closeAlert, closeBubbleAlert, closeConfirm };
}

export const useNotification = () => useBetween(useNotificationState);
