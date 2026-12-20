import { HighScoreDataType, RoomObjectCategory } from '@nitrots/nitro-renderer';
import { FC, useEffect, useMemo, useState } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { LocalizeText } from '../../../../api';
import { useFurnitureHighScoreWidget } from '../../../../hooks';
import { ObjectLocationView } from '../object-location/ObjectLocationView';

const PAGE_SIZE = 10;

const SILHOUETTE_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22' shape-rendering='crispEdges'%3E%3Crect x='7' y='3' width='7' height='2' fill='%23d4d4d4'/%3E%3Crect x='5' y='5' width='11' height='8' fill='%23dcdcdc'/%3E%3Crect x='6' y='13' width='9' height='3' fill='%23c8c8c8'/%3E%3Crect x='8' y='16' width='6' height='2' fill='%23b5b5b5'/%3E%3C/svg%3E";

interface HighScoreCardProps
{
    objectId: number;
    stuffData: HighScoreDataType;
    title: string;
}

const HighScoreBoardCard: FC<HighScoreCardProps> = ({ objectId, stuffData, title }) =>
{
    const [ page, setPage ] = useState(1);
    const [ lookMap, setLookMap ] = useState<Record<string, string>>({});

    const entries = stuffData.entries || [];
    const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);

    useEffect(() =>
    {
        setPage(1);
    }, [ objectId, entries.length ]);

    const pageEntries = useMemo(() =>
    {
        const start = (safePage - 1) * PAGE_SIZE;
        return entries.slice(start, start + PAGE_SIZE);
    }, [ entries, safePage ]);

    useEffect(() =>
    {
        const names = Array.from(new Set(
            pageEntries
                .map(e => (e.users && e.users.length === 1 ? String(e.users[0] || '').trim() : ''))
                .filter(Boolean)
        ));

        if(!names.length) return;

        let cancelled = false;
        fetch(`/api/client/avatar-looks?users=${ encodeURIComponent(names.join(',')) }`, { credentials: 'include' })
            .then(r => r.ok ? r.json() : null)
            .then(data =>
            {
                if(!cancelled && data?.success && data.looks)
                {
                    setLookMap(prev => ({ ...prev, ...data.looks }));
                }
            })
            .catch(() => {});

        return () => { cancelled = true; };
    }, [ pageEntries ]);

    return (
        <ObjectLocationView objectId={ objectId } category={ RoomObjectCategory.FLOOR }>
            <div className="nitro-widget-high-score hs-modern-board" onClick={ e => e.stopPropagation() }>
                <div className="hs-board-title">{ title }</div>
                <div className="hs-board-frame">
                    <div className="hs-board-head">
                        <span className="hs-col-rank">#</span>
                        <span className="hs-col-user">{ LocalizeText('high.score.display.users.header') || 'Usuario' }</span>
                        <span className="hs-col-val">{ LocalizeText('high.score.display.score.header') || 'Valor' }</span>
                    </div>

                    <div className="hs-board-rows">
                        { pageEntries.length === 0 && (
                            <div className="hs-board-empty">Sin registros todavía</div>
                        ) }
                        { pageEntries.map((entry, idx) =>
                        {
                            const rank = ((safePage - 1) * PAGE_SIZE) + idx + 1;
                            const displayName = (entry.users || []).join(', ');
                            const primaryUser = (entry.users && entry.users.length === 1) ? String(entry.users[0] || '').trim() : '';
                            const figure = primaryUser ? lookMap[primaryUser.toLowerCase()] : null;
                            const headSrc = figure
                                ? `/habbo-imaging/avatarimage?figure=${ encodeURIComponent(figure) }&size=s&headonly=1&direction=2&head_direction=2`
                                : SILHOUETTE_SVG;

                            return (
                                <div key={ `${ rank }-${ displayName }` } className={ `hs-board-row ${ idx % 2 === 1 ? 'is-alt' : '' }` }>
                                    <span className="hs-col-rank">{ rank }</span>
                                    <span className="hs-col-user">
                                        <img
                                            src={ headSrc }
                                            alt=""
                                            className={ `hs-row-head ${ figure ? '' : 'is-placeholder' }` }
                                            onError={ e => { (e.currentTarget as HTMLImageElement).src = SILHOUETTE_SVG; } }
                                        />
                                        <span className="hs-row-name" title={ displayName }>{ displayName }</span>
                                    </span>
                                    <span className="hs-col-val">{ entry.score }</span>
                                </div>
                            );
                        }) }
                    </div>

                    <div className="hs-board-pager">
                        <button
                            type="button"
                            className="hs-pager-btn"
                            disabled={ safePage <= 1 }
                            onClick={ () => setPage(p => Math.max(1, p - 1)) }
                            aria-label="Página anterior"
                        >
                            <FaArrowLeft />
                        </button>
                        <span className="hs-pager-label">Página { safePage } / { totalPages }</span>
                        <button
                            type="button"
                            className="hs-pager-btn"
                            disabled={ safePage >= totalPages }
                            onClick={ () => setPage(p => Math.min(totalPages, p + 1)) }
                            aria-label="Página siguiente"
                        >
                            <FaArrowRight />
                        </button>
                    </div>
                </div>
            </div>
        </ObjectLocationView>
    );
};

export const FurnitureHighScoreView: FC<{}> = props =>
{
    const { stuffDatas = null, getScoreType = null, getClearType = null } = useFurnitureHighScoreWidget();

    if(!stuffDatas || !stuffDatas.size) return null;

    return (
        <>
            { Array.from(stuffDatas.entries()).map(([ objectId, stuffData ]) =>
            {
                const scoreLabel = LocalizeText(`high.score.display.scoretype.${ getScoreType(stuffData.scoreType) }`);
                const clearLabel = LocalizeText(`high.score.display.cleartype.${ getClearType(stuffData.clearType) }`);
                const caption = LocalizeText('high.score.display.caption', [ 'scoretype', 'cleartype' ], [ scoreLabel, clearLabel ]);

                return (
                    <HighScoreBoardCard
                        key={ objectId }
                        objectId={ objectId }
                        stuffData={ stuffData }
                        title={ caption || scoreLabel || 'Clasificación' }
                    />
                );
            }) }
        </>
    );
}
