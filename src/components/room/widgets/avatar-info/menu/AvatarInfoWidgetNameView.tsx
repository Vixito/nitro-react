import { CSSProperties, FC, useMemo } from 'react';
import { AvatarInfoName, GetSessionDataManager } from '../../../../../api';
import { getProfileBannerDef, useUserProfileSkin } from '../../../../../api/profile/ProfileSkinService';
import { ContextMenuView } from '../../context-menu/ContextMenuView';

interface AvatarInfoWidgetNameViewProps
{
    nameInfo: AvatarInfoName;
    onClose: () => void;
}

export const AvatarInfoWidgetNameView: FC<AvatarInfoWidgetNameViewProps> = props =>
{
    const { nameInfo = null, onClose = null } = props;
    const profileSkin = useUserProfileSkin(nameInfo?.id);
    const banner = useMemo(() =>
    {
        if(!profileSkin.bannerId || profileSkin.bannerId === 'none') return null;
        return getProfileBannerDef(profileSkin.bannerId);
    }, [ profileSkin.bannerId ]);

    const getClassNames = useMemo(() =>
    {
        const newClassNames: string[] = [ 'name-only' ];

        if(nameInfo.isFriend) newClassNames.push('is-friend');
        if(banner) newClassNames.push('has-custom-banner');

        return newClassNames;
    }, [ nameInfo, banner ]);

    const bannerStyle: CSSProperties | undefined = banner ? ({
        backgroundColor: banner.bgColor,
        borderColor: banner.borderColor,
        color: banner.textColor,
        '--name-banner-bg': banner.bgColor,
        '--name-banner-border': banner.borderColor
    } as CSSProperties) : undefined;

    return (
        <ContextMenuView objectId={ nameInfo.roomIndex } category={ nameInfo.category } userType={ nameInfo.userType } fades={ (nameInfo.id !== GetSessionDataManager().userId) } classNames={ getClassNames } onClose={ onClose }>
            <div className={ `text-shadow ${ banner ? 'name-banner-inner' : '' }` } style={ bannerStyle }>
                { banner?.imageUrl && (
                    <img src={ banner.imageUrl } alt="" className="name-banner-top-art" />
                ) }
                <span>{ nameInfo.name }</span>
            </div>
        </ContextMenuView>
    );
}
