import { ColorConverter, GetTicker, GetTickerTime, NitroRectangle, RoomPreviewer, TextureUtils } from '@nitrots/nitro-renderer';
import { FC, MouseEvent, ReactNode, useEffect, useRef } from 'react';

export const ROOM_PREVIEW_REFRESH_EVENT = 'habbten-room-preview-refresh';

export interface LayoutRoomPreviewerViewProps
{
    roomPreviewer: RoomPreviewer;
    height?: number;
    children?: ReactNode;
}

export const LayoutRoomPreviewerView: FC<LayoutRoomPreviewerViewProps> = props =>
{
    const { roomPreviewer = null, height = 0, children = null } = props;
    const elementRef = useRef<HTMLDivElement>();
    const canvasRef = useRef<HTMLCanvasElement>();

    const onClick = (event: MouseEvent<HTMLDivElement>) =>
    {
        if(!roomPreviewer) return;

        if(event.shiftKey) roomPreviewer.changeRoomObjectDirection();
        else roomPreviewer.changeRoomObjectState();
    }

    useEffect(() =>
    {
        const element = elementRef.current;

        if(!roomPreviewer || !element) return;

        const getSize = () => ({
            width: Math.max(1, Math.round(element.clientWidth)),
            height: Math.max(1, Math.round(element.clientHeight || height))
        });

        const getBgColor = () =>
        {
            const computed = document.defaultView.getComputedStyle(element, null);
            const hex = ColorConverter.rgbStringToHex(computed.backgroundColor).replace('#', '0x');
            const parsed = parseInt(hex, 16);

            return Number.isFinite(parsed) ? parsed : 0xEFEFEF;
        };

        // RoomPreviewer.getRoomCanvas() en @nitrots/nitro-renderer nunca asigna this._backgroundSprite y agrega
        // un NitroSprite nuevo en master en cada montaje. Al pasar por 2006 (alto 180px), quedaba un sprite
        // huérfano más alto que 2012/Moderno y Pixi.Extract devolvía un canvas deformado permanentemente.
        const syncBackgroundSprites = (width: number, canvasHeight: number, bgColor: number) =>
        {
            const previewer = roomPreviewer as any;
            const renderingCanvas = roomPreviewer.getRenderingCanvas() as any;
            const master = renderingCanvas?.master;

            if(!master || !Array.isArray(master.children)) return;

            const display = renderingCanvas.display || renderingCanvas._display;
            const mask = renderingCanvas._mask;
            const bgSprites = master.children.filter((child: any) => child && child !== display && child !== mask);

            if(bgSprites.length > 0)
            {
                const keeper = bgSprites[0];

                for(let i = 1; i < bgSprites.length; i++)
                {
                    master.removeChild(bgSprites[i]);
                    if(typeof bgSprites[i].destroy === 'function') bgSprites[i].destroy();
                }

                keeper.x = 0;
                keeper.y = 0;
                keeper.width = width;
                keeper.height = canvasHeight;
                keeper.tint = bgColor;
                previewer._backgroundSprite = keeper;
            }
        };

        // RoomSpriteCanvas omite render() si _totalTimeRunning === _renderTimestamp y omite visualization.update()
        // si _lastFrame === frame. Reiniciar ambos fuerza la actualización visual inmediata en el mismo frame.
        const forceRenderFrame = () =>
        {
            const renderingCanvas = roomPreviewer.getRenderingCanvas() as any;

            if(!renderingCanvas) return;

            renderingCanvas._renderTimestamp = -1;
            renderingCanvas._lastFrame = -1;
            renderingCanvas.render(GetTickerTime(), true);
        };

        const resetZoomState = () =>
        {
            const previewer = roomPreviewer as any;

            previewer._currentPreviewNeedsZoomOut = false;
            previewer._currentPreviewRectangle = null;

            roomPreviewer.zoomIn();
        };

        // Encuadra el furni al instante deteniéndose en cuanto la cámara llega al centro exacto
        const settleCamera = (maxSteps: number) =>
        {
            const renderingCanvas = roomPreviewer.getRenderingCanvas() as any;

            if(!renderingCanvas) return;

            for(let i = 0; i < maxSteps; i++)
            {
                const prevX = renderingCanvas.screenOffsetX;
                const prevY = renderingCanvas.screenOffsetY;

                forceRenderFrame();
                roomPreviewer.updatePreviewRoomView();

                if(i > 0 && renderingCanvas.screenOffsetX === prevX && renderingCanvas.screenOffsetY === prevY) break;
            }

            forceRenderFrame();
        };

        const draw = (force: boolean) =>
        {
            const renderingCanvas = roomPreviewer.getRenderingCanvas();

            if(!renderingCanvas) return;

            roomPreviewer.updatePreviewRoomView();

            if(!force && !renderingCanvas.canvasUpdated) return;

            const dest = canvasRef.current;

            if(!dest) return;

            const { width, height: canvasHeight } = getSize();
            const renderTexture = TextureUtils.generateTexture(renderingCanvas.master, new NitroRectangle(0, 0, width, canvasHeight));

            if(!renderTexture) return;

            const source = TextureUtils.generateCanvas(renderTexture);

            renderTexture.destroy(true);

            if(!source) return;

            // El buffer interno siempre coincide 1:1 con el tamaño del contenedor (sin estirar la relación de aspecto)
            if(dest.width !== width || dest.height !== canvasHeight)
            {
                dest.width = width;
                dest.height = canvasHeight;
            }

            const ctx = dest.getContext('2d');

            if(!ctx) return;

            ctx.clearRect(0, 0, dest.width, dest.height);
            ctx.drawImage(source, 0, 0);

            renderingCanvas.canvasUpdated = false;
        };

        const syncCanvasSize = (width: number, canvasHeight: number, settleSteps: number) =>
        {
            const bgColor = getBgColor();

            roomPreviewer.backgroundColor = bgColor;
            roomPreviewer.modifyRoomCanvas(width, canvasHeight);
            syncBackgroundSprites(width, canvasHeight, bgColor);
            resetZoomState();
            settleCamera(settleSteps);

            const renderingCanvas = roomPreviewer.getRenderingCanvas();

            if(renderingCanvas) renderingCanvas.canvasUpdated = true;

            draw(true);
        };

        const initialBg = getBgColor();
        const initialSize = getSize();

        roomPreviewer.backgroundColor = initialBg;
        roomPreviewer.getRoomCanvas(initialSize.width, initialSize.height);
        syncCanvasSize(initialSize.width, initialSize.height, 14);

        let lastWidth = initialSize.width;
        let lastHeight = initialSize.height;

        const onTick = () => draw(false);
        const onRefresh = () =>
        {
            const renderingCanvas = roomPreviewer.getRenderingCanvas();

            if(!renderingCanvas) return;

            settleCamera(6);
            renderingCanvas.canvasUpdated = true;
            draw(true);
        };

        GetTicker().add(onTick);
        window.addEventListener(ROOM_PREVIEW_REFRESH_EVENT, onRefresh);

        const resizeObserver = new ResizeObserver(() =>
        {
            const next = getSize();

            if(next.width === lastWidth && next.height === lastHeight) return;

            lastWidth = next.width;
            lastHeight = next.height;

            syncCanvasSize(next.width, next.height, 14);
        });

        resizeObserver.observe(element);

        return () =>
        {
            resizeObserver.disconnect();
            window.removeEventListener(ROOM_PREVIEW_REFRESH_EVENT, onRefresh);
            GetTicker().remove(onTick);
        }
    }, [ roomPreviewer, height ]);

    return (
        <div className="room-preview-container">
            <div ref={ elementRef } className="room-preview-image" style={ { height } } onClick={ onClick }>
                <canvas ref={ canvasRef } style={ { display: 'block', pointerEvents: 'none' } } />
            </div>
            { children }
        </div>
    );
}
