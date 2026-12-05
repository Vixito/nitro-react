import { FC } from 'react';
import { DraggableWindowPosition, NitroCardContentView, NitroCardHeaderView, NitroCardView } from '../../../common';

interface NavigatorHelpViewProps
{
    onCloseClick: () => void;
}

const HELP_SECTIONS: { title: string; body: string }[] = [
    {
        title: 'Encontrar salas',
        body: '¡Usa el navegador para explorar el maravilloso mundo de Habbten! Busca fácilmente salas específicas con filtros como nombre de sala, propietario de sala, nombre del grupo o etiquetas.'
    },
    {
        title: 'Las Cuatro Vistas',
        body: 'Estas cuatro pestañas te facilitan cuatro opciones principales a la hora de decidir dónde ir en el Hotel: recomendadas, populares, eventos y mi mundo. Cada ventana te enseñará algo diferente.'
    },
    {
        title: 'Recomendado',
        body: 'Estas son salas que el equipo staff ha seleccionado porque tienen algo interesante. Incluye tanto salas oficiales como salas hechas por los usuarios de Habbten.'
    },
    {
        title: 'Todas las Salas',
        body: 'Podrás buscar cualquier sala en esta vista, ¡siempre que la sala no esté invisible, claro! Los resultados se mostrarán de acuerdo a su categoría.'
    },
    {
        title: 'Eventos',
        body: 'En la pestaña Eventos encontrarás salas donde se alojan eventos especiales. Los resultados están ordenados según el estilo de los eventos que se están llevando a cabo.'
    },
    {
        title: 'Mi Mundo',
        body: 'En esta pestaña encontrarás tus salas, las salas que has marcado como favoritas, tu historial de visitas, las salas en las que están tus amigos, las salas que más frecuentas y las salas que son de tus amigos.'
    },
    {
        title: 'Buscar',
        body: 'Elige esta pestaña y después selecciona los criterios por los que quieres filtrar la búsqueda. Finalmente introduce en el campo el texto por el que quieres buscar y presiona enter. Los resultados que deseas deberían aparecer al instante.'
    },
    {
        title: 'Regresar',
        body: 'Puedes volver a tus resultados de búsqueda en cualquier momento utilizando el botón de la esquina superior izquierda.'
    }
];

export const NavigatorHelpView: FC<NavigatorHelpViewProps> = ({ onCloseClick }) =>
{
    return (
        <NitroCardView
            uniqueKey="navigator-help"
            className="nitro-navigator-help no-resize"
            theme="primary-slim"
            windowPosition={ DraggableWindowPosition.CENTER }
        >
            <NitroCardHeaderView headerText="Navega por las salas" onCloseClick={ onCloseClick } />
            <NitroCardContentView className="navigator-help-content" overflow="auto">
                <div className="navigator-help-sheet">
                    { HELP_SECTIONS.map(section => (
                        <div key={ section.title } className="navigator-help-section">
                            <h3 className="navigator-help-heading">{ section.title }</h3>
                            <p className="navigator-help-text">{ section.body }</p>
                        </div>
                    )) }
                </div>
            </NitroCardContentView>
        </NitroCardView>
    );
};
