import { FC } from 'react';
import furniIntroVixis from '@/assets/images/catalog/furni_intro_vixis.png';
import wiredFrontpageTower from '@/assets/images/catalog/wired_frontpage_tower.png';
import economyTeaserImg from '@/assets/images/catalog/frontpage_economy_teaser.gif';
import { Base } from '../../../../../common/Base';
import { Column } from '../../../../../common/Column';
import { Flex } from '../../../../../common/Flex';
import { CatalogLayoutProps } from './CatalogLayout.types';

export const CatalogLayoutPets3View: FC<CatalogLayoutProps> = props =>
{
    const { page = null } = props;

    const imageUrl = page.localization.getImage(1);
    const isEconomyIntro = page.layoutCode === 'economy_intro';
    const isFurniIntro = page.layoutCode === 'furni_intro' || (page.localization.getImage(1) || '').toLowerCase().includes('furni_intro');
    const isWiredIntro = page.pageId === 218 || (imageUrl || '').toLowerCase().includes('ctlg_pic_teaser_wired');

    if(isEconomyIntro)
    {
        return (
            <Column grow className="bg-muted rounded text-black p-3" overflow="auto" style={ { fontSize: '12px', lineHeight: '1.44' } }>
                <div style={ { position: 'relative' } }>
                    <img
                        src={ economyTeaserImg }
                        alt="Economía Habbten"
                        style={ {
                            float: 'right',
                            marginLeft: '10px',
                            marginBottom: '6px',
                            marginTop: '2px',
                            width: '108px',
                            height: 'auto',
                            imageRendering: 'pixelated'
                        } }
                    />
                    <div style={ { color: '#1b6e94', fontSize: '16px', fontWeight: 700, fontStyle: 'italic', marginBottom: '6px' } }>
                        ¡Bienvenid@ a la Economía!
                    </div>
                    <p style={ { marginBottom: '12px' } }>
                        En Habbten, la <strong>economía</strong> gira en torno a Créditos, Duckets y Diamantes. Aquí encontrarás artículos exclusivos como <strong>Furnis de Crédito, Raros, Habbten VIP, Placas</strong> y mucho más. Así es como puedes conseguir cada moneda dentro del hotel:
                    </p>
                    <div style={ { color: '#1b6e94', fontSize: '15px', fontWeight: 700, fontStyle: 'italic', marginBottom: '4px' } }>
                        ¿Cómo conseguir diamantes?
                    </div>
                    <p style={ { marginBottom: '12px' } }>
                        Puedes obtenerlos manteniendo tu <strong>Racha diaria</strong>, abriendo recompensas del <strong>Calendario de Adviento</strong>, avanzando en el <strong>Pase de Batalla</strong>, participando en <strong>eventos oficiales del Staff</strong> o apoyando al hotel en la <strong>Tienda oficial</strong>.
                    </p>
                    <div style={ { color: '#1b6e94', fontSize: '15px', fontWeight: 700, fontStyle: 'italic', marginBottom: '4px' } }>
                        ¿Cómo conseguir duckets?
                    </div>
                    <p style={ { marginBottom: '4px' } }>
                        Los ganas jugando en el <strong>Game Center</strong> (SnowStorm, Battle Ball, Wobble Squabble, FastFood y Habbten Speedway), completando <strong>logros y recompensas</strong>, abriendo premios del <strong>Pase de Batalla</strong> y manteniéndote activo en el hotel.
                    </p>
                </div>
            </Column>
        );
    }

    if(isFurniIntro)
    {
        return (
            <Column grow className="bg-muted rounded text-black p-3" overflow="auto" style={{ fontSize: '12px', lineHeight: '1.42' }}>
                <div style={{ position: 'relative' }}>
                    <img
                        src={ furniIntroVixis }
                        alt="Mobiliario Habbten"
                        style={{
                            float: 'right',
                            marginLeft: '10px',
                            marginBottom: '6px',
                            marginTop: '2px',
                            maxWidth: '104px',
                            height: 'auto',
                            imageRendering: 'pixelated'
                        }}
                    />
                    <div style={{ color: '#1b6e94', fontSize: '16px', fontWeight: 700, fontStyle: 'italic', marginBottom: '6px' }}>
                        ¡Bienvenid@ al Mobiliario!
                    </div>
                    <p style={{ marginBottom: '12px' }}>
                        Los Furni del <strong>Mobiliario</strong> son la base perfecta para diseñar y construir tus salas desde cero. Puedes crear estructuras sólidas, estéticas y funcionales que harán destacar tus espacios en Habbten. Desde paredes y suelos hasta techos y detalles decorativos, estos furnis están diseñados para adaptarse a cualquier estilo y dar forma a tus ideas arquitectónicas más ambiciosas.
                    </p>
                    <div style={{ color: '#1b6e94', fontSize: '15px', fontWeight: 700, fontStyle: 'italic', marginBottom: '4px' }}>
                        ¿Cómo funcionan?
                    </div>
                    <p style={{ marginBottom: '8px' }}>
                        Transforma tu sala con estos prácticos consejos para el <strong>Mobiliario</strong>:
                    </p>
                    <p style={{ marginBottom: '6px' }}>
                        <strong>Diseña la base:</strong> Empieza con paredes, suelos y techos para definir la estructura de tu sala.
                    </p>
                    <p style={{ marginBottom: '6px' }}>
                        <strong>Agrega detalles:</strong> Usa columnas, ventanas y puertas para dar un toque realista y funcional a tu construcción.
                    </p>
                    <p style={{ marginBottom: '4px' }}>
                        <strong>Combina elementos:</strong> Mezcla diferentes furnis de construcción para crear espacios únicos y bien definidos.
                    </p>
                </div>
            </Column>
        );
    }

    if(isWiredIntro)
    {
        return (
            <Column grow className="bg-muted rounded text-black p-3" overflow="auto" style={{ fontSize: '12px', lineHeight: '1.42' }}>
                <div style={{ position: 'relative' }}>
                    <img
                        src={ wiredFrontpageTower }
                        alt="Torre Wired"
                        style={{
                            float: 'right',
                            marginLeft: '10px',
                            marginBottom: '6px',
                            marginTop: '2px',
                            maxWidth: '132px',
                            height: 'auto',
                            imageRendering: 'pixelated'
                        }}
                    />
                    <div style={{ color: '#1b6e94', fontSize: '16px', fontWeight: 700, fontStyle: 'italic', marginBottom: '6px' }}>
                        ¡Bienvenid@ al catálogo Wired!
                    </div>
                    <p style={{ marginBottom: '10px' }}>
                        Los Furni <strong>Wired</strong> te dan posibilidades casi infinitas. Podrás hacer que tus Furni hagan prácticamente de todo si aprendes cómo utilizar los Causantes, Efectos y Condiciones.
                    </p>
                    <p style={{ marginBottom: '12px' }}>
                        Cada uno de ellos puede ser programado por separado. Apila tu Causante, Efecto y Condición uno encima de otro, ¡y trabajarán en conjunto!
                    </p>
                    <div style={{ color: '#1b6e94', fontSize: '15px', fontWeight: 700, fontStyle: 'italic', marginBottom: '4px' }}>
                        ¿Cómo funcionan?
                    </div>
                    <p style={{ marginBottom: '6px' }}>
                        Para conseguir un resultado Wired completo necesitas tres tipos de Furni:
                    </p>
                    <ol style={{ paddingLeft: '20px', marginBottom: '14px' }}>
                        <li style={{ marginBottom: '4px' }}>
                            <strong>Causantes:</strong> Cosas que necesitas hacer para que tenga lugar un Efecto.
                        </li>
                        <li style={{ marginBottom: '4px' }}>
                            <strong>Efectos:</strong> Lo que sucede una vez has activado un Causante.
                        </li>
                        <li style={{ marginBottom: '4px' }}>
                            <strong>Condiciones (opcional):</strong> Condiciones que deben darse antes de que el Causante se ponga en marcha.
                        </li>
                    </ol>
                    <div style={{ clear: 'both', paddingTop: '4px', fontSize: '12.5px' }}>
                        Con todo, Causante <em>más</em> Efecto <em>más</em> Condición = <strong>Wired</strong>
                    </div>
                </div>
            </Column>
        );
    }

    return (
        <Column grow className="bg-muted rounded text-black p-2" overflow="hidden">
            <Flex alignItems="center" gap={ 2 }>
                { imageUrl && <img alt="" src={ imageUrl } /> }
                <Base className="fs-5" dangerouslySetInnerHTML={ { __html: page.localization.getText(1) } } />
            </Flex>
            <Column grow alignItems="center" overflow="auto">
                <Base dangerouslySetInnerHTML={ { __html: page.localization.getText(2) } } />
            </Column>
            <Flex alignItems="center">
                <Base className="fw-bold" dangerouslySetInnerHTML={ { __html: page.localization.getText(3) } } />
            </Flex>
        </Column>
    );
}
