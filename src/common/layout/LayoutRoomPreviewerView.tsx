import { ColorConverter, GetTicker, RoomPreviewer, TextureUtils } from '@nitrots/nitro-renderer';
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
            width: Math.max(1, element.clientWidth),
            height: Math.max(1, element.clientHeight || height)
        });

        const draw = (force: boolean) =>
        {
            const renderingCanvas = roomPreviewer.getRenderingCanvas();

            if(!renderingCanvas) return;

            roomPreviewer.updatePreviewRoomView();

            if(!force && !renderingCanvas.canvasUpdated) return;

            const dest = canvasRef.current;

            if(!dest) return;

            const source = TextureUtils.generateCanvas(renderingCanvas.master);

            if(!source) return;

            // El canvas interno siempre coincide con el contenedor para evitar escalados y deformaciones entre versiones
            if(dest.width !== source.width || dest.height !== source.height)
            {
                dest.width = source.width;
                dest.height = source.height;
            }

            const ctx = dest.getContext('2d');

            if(!ctx) return;

            ctx.clearRect(0, 0, dest.width, dest.height);
            ctx.drawImage(source, 0, 0);

            renderingCanvas.canvasUpdated = false;
        }

        const computed = document.defaultView.getComputedStyle(element, null);
        const backgroundColor = ColorConverter.rgbStringToHex(computed.backgroundColor).replace('#', '0x');

        roomPreviewer.backgroundColor = parseInt(backgroundColor, 16);

        const size = getSize();

        roomPreviewer.getRoomCanvas(size.width, size.height);
        roomPreviewer.modifyRoomCanvas(size.width, size.height);

        const initialCanvas = roomPreviewer.getRenderingCanvas();

        if(initialCanvas) initialCanvas.canvasUpdated = true;

        draw(true);

        const onTick = () => draw(false);
        const onRefresh = () =>
        {
            const renderingCanvas = roomPreviewer.getRenderingCanvas();

            if(!renderingCanvas) return;

            // Renderiza un frame completo al instante para que los giros se vean sin esperar al siguiente tick
            renderingCanvas.render(-1, true);
            renderingCanvas.canvasUpdated = true;

            draw(true);
        }

        GetTicker().add(onTick);
        window.addEventListener(ROOM_PREVIEW_REFRESH_EVENT, onRefresh);

        const resizeObserver = new ResizeObserver(() =>
        {
            const next = getSize();

            roomPreviewer.modifyRoomCanvas(next.width, next.height);

            const renderingCanvas = roomPreviewer.getRenderingCanvas();

            if(renderingCanvas) renderingCanvas.canvasUpdated = true;

            draw(true);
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
                <canvas ref={ canvasRef } style={ { display: 'block', width: '100%', height: '100%', pointerEvents: 'none' } } />
            </div>
            { children }
        </div>
    );
}
