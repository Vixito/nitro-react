import { FC } from 'react';
import { Column, Grid, GridProps, Text } from '../../../common';

export interface InventoryCategoryEmptyViewProps extends GridProps
{
    title: string;
    desc: string;
}

export const InventoryCategoryEmptyView: FC<InventoryCategoryEmptyViewProps> = props =>
{
    const { title = '', desc = '', children = null, ...rest } = props;
    
    return (
        <Grid className="inventory-category-empty" { ...rest }>
            <Column center size={ 5 } overflow="hidden">
                <div className="empty-image" />
            </Column>
            <Column justifyContent="center" size={ 7 } overflow="auto" gap={ 1 }>
                <Text fontWeight="bold" fontSize={ 5 } wrap className="inventory-empty-title">{ title }</Text>
                <Text wrap className="inventory-empty-desc">{ desc }</Text>
            </Column>
            { children }
        </Grid>
    );
}
