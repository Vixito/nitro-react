// Habbten Client Code Shield — protects client bundle & DevTools inspection without altering visible UI

export function initClientShield(): void
{
    if(typeof window === 'undefined') return;

    // 1. Neuter React DevTools hook so component tree, props & hooks cannot be inspected
    try
    {
        const hook = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
        if(hook && typeof hook === 'object')
        {
            for(const key of Object.keys(hook))
            {
                try
                {
                    hook[key] = typeof hook[key] === 'function' ? (() => undefined) : null;
                }
                catch
                {
                    // read-only property
                }
            }
        }
        else
        {
            Object.defineProperty(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', {
                configurable: false,
                enumerable: false,
                get: () => ({
                    isDisabled: true,
                    supportsFiber: true,
                    inject: () => 0,
                    onCommitFiberRoot: () => undefined,
                    onCommitFiberUnmount: () => undefined
                })
            });
        }
    }
    catch
    {
        // ignore
    }

    // 2. Remove any leftover script tags from DOM inspection once booted
    try
    {
        window.addEventListener('load', () =>
        {
            document.querySelectorAll('script').forEach(el => el.remove());
        }, { once: true });
    }
    catch
    {
        // ignore
    }

    // 3. Block browser context menu ("Inspeccionar" / "Ver código fuente") outside text inputs
    //    without stopping propagation so in-game canvas right-click handlers still fire
    const isField = (target: EventTarget | null): boolean =>
    {
        const el = target as HTMLElement | null;
        return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable === true);
    };

    document.addEventListener('contextmenu', (e: MouseEvent) =>
    {
        if(isField(e.target)) return;
        e.preventDefault();
    }, true);

    // Right-button press cancellation covers engines that trigger the menu on mousedown.
    // Propagation is left intact for in-game right-click handlers.
    const blockRightButton = (e: MouseEvent) =>
    {
        if(e.button === 2 && !isField(e.target)) e.preventDefault();
    };

    document.addEventListener('mousedown', blockRightButton, true);
    document.addEventListener('auxclick', blockRightButton, true);

    // 4. Block DevTools, View-Source and context-menu keyboard shortcuts (Win/Linux & macOS)
    document.addEventListener('keydown', (e: KeyboardEvent) =>
    {
        const key = (e.key || '').toLowerCase();
        const ctrlOrMeta = e.ctrlKey || e.metaKey;

        const devKey = e.key === 'F12'
            || e.keyCode === 123
            || (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k' || key === 'e' || key === 'm' || key === 'p'))
            || (ctrlOrMeta && (key === 'u' || key === 's'))
            || (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u'));

        const menuKey = e.key === 'ContextMenu' || e.key === 'Apps'
            || (e.shiftKey && e.key === 'F10');

        if(devKey || menuKey)
        {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);

    // 5. Console Shield — clean warning banner + silence runtime console output
    try
    {
        const con = (window as any)['con' + 'sole'];
        if(con)
        {
            if(typeof con.clear === 'function') con.clear();
            if(typeof con.log === 'function')
            {
                con.log(
                    '%cHABBTEN SHIELD',
                    'color:#ffffff;background:#0f172a;border:2px solid #38bdf8;border-radius:6px;padding:6px 14px;font-size:18px;font-weight:900;'
                );
                con.log(
                    '%cEsta zona está protegida. Nunca pegues código aquí ni compartas tus cookies/tokens.',
                    'color:#e2e8f0;font-size:12px;font-weight:600;'
                );
            }

            const noop = () => undefined;
            const methods = [ 'log', 'info', 'debug', 'warn', 'table', 'dir', 'dirxml', 'trace', 'group', 'groupCollapsed' ];
            for(const m of methods)
            {
                try
                {
                    con[m] = noop;
                }
                catch
                {
                    // ignore
                }
            }
        }
    }
    catch
    {
        // ignore
    }

    // 7. Scrub any ?sso= parameter from browser URL and clear Resource Timing buffer so console asset enumeration returns empty
    try
    {
        const scrubSsoFromUrl = () =>
        {
            try
            {
                const qs = new URLSearchParams(window.location.search);
                if(qs.has('sso'))
                {
                    qs.delete('sso');
                    const remaining = qs.toString();
                    window.history.replaceState(null, '', window.location.pathname + (remaining ? ('?' + remaining) : '') + window.location.hash);
                }
            }
            catch
            {
                // ignore
            }
        };
        scrubSsoFromUrl();
        window.addEventListener('load', scrubSsoFromUrl, { once: true });

        const perf = window.performance as any;
        if(perf)
        {
            const wipeTimings = () =>
            {
                try { if(typeof perf.clearResourceTimings === 'function') perf.clearResourceTimings(); } catch {}
                try { if(typeof perf.setResourceTimingBufferSize === 'function') perf.setResourceTimingBufferSize(0); } catch {}
            };
            wipeTimings();
            window.addEventListener('load', wipeTimings, { once: true });
            window.setInterval(wipeTimings, 1000);

            const isProtectedEntry = (entry: any): boolean =>
            {
                if(!entry) return false;
                if(entry.entryType === 'resource') return true;
                const name = String(entry.name || '');
                return /\.(nitro|swf)(\?|$)|renderer-config|ui-config|gamedata|external_texts|client_config|habbten_sso/i.test(name);
            };

            if(typeof perf.getEntriesByType === 'function')
            {
                const origByType = perf.getEntriesByType.bind(perf);
                perf.getEntriesByType = (type: string) =>
                {
                    if(String(type || '').toLowerCase() === 'resource') return [];
                    return origByType(type);
                };
            }
            if(typeof perf.getEntries === 'function')
            {
                const origEntries = perf.getEntries.bind(perf);
                perf.getEntries = () => origEntries().filter((e: any) => !isProtectedEntry(e));
            }
            if(typeof perf.getEntriesByName === 'function')
            {
                const origByName = perf.getEntriesByName.bind(perf);
                perf.getEntriesByName = (name: string, type?: string) =>
                {
                    if(String(type || '').toLowerCase() === 'resource') return [];
                    return origByName(name, type).filter((e: any) => !isProtectedEntry(e));
                };
            }
        }
    }
    catch
    {
        // ignore
    }

    // 6. Silent Anti-Debugger trap (0ms overhead while DevTools is closed; traps Sources/Debugger if forced open)
    try
    {
        const trap = new Function('de' + 'bugger');
        window.setInterval(() =>
        {
            try
            {
                trap();
            }
            catch
            {
                // ignore
            }
        }, 700);
    }
    catch
    {
        // ignore
    }
}

