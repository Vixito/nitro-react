import { NitroConfiguration } from '@nitrots/nitro-renderer';

export function GetConfiguration<T>(key: string, value: T = null): T
{
    if(key === 'hc.disabled')
    {
        try
        {
            const params = new URLSearchParams(window.location.search);
            if(params.get('mode') === 'rp' || params.get('rp') === '1' || window.location.pathname.includes('rp_client'))
            {
                return true as unknown as T;
            }
        }
        catch (_) {}
    }

    return NitroConfiguration.getValue(key, value);
}
