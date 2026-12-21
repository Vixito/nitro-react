import { FC, useMemo, useRef, useState } from 'react';
import { Overlay, Popover } from 'react-bootstrap';
import { CLASSIC_HABBO_FONT_SYMBOLS, CLASSIC_HABBO_SYMBOLS, GetAltCodeForCharacter } from '../../../../api';
import habbtenEmotesList from '../../../../api/utils/habbtenEmotes.json';
import { Base, Flex } from '../../../../common';

export interface ChatInputEmojiPickerViewProps
{
    onSelectEmoji: (emoji: string) => void;
    forceOpen?: boolean;
    onClose?: () => void;
    customTarget?: HTMLElement | null;
}

interface HabbtenShortcut
{
    code: string;
    label: string;
    emoji: string;
}

const HABBTEN_COMMAND_SHORTCUTS: HabbtenShortcut[] = [
    { code: ':emoji 1  o  :emoji sonrisa', label: 'Sonrisa', emoji: '😀' },
    { code: ':emoji 2  o  :emoji risa', label: 'Risa', emoji: '😂' },
    { code: ':emoji 3  o  :emoji corazon', label: 'Corazón', emoji: '❤️' },
    { code: ':emoji 4  o  :emoji fuego', label: 'Fuego', emoji: '🔥' },
    { code: ':emoji 5  o  :emoji megusta', label: 'Me gusta', emoji: '👍' },
    { code: ':emoji 6  o  :emoji nomegusta', label: 'No me gusta', emoji: '👎' },
    { code: ':emoji 7  o  :emoji calavera', label: 'Calavera', emoji: '💀' },
    { code: ':emoji 8  o  :emoji corona', label: 'Corona', emoji: '👑' },
    { code: ':emoji 9  o  :emoji estrella', label: 'Estrella', emoji: '⭐' },
    { code: ':emoji 10 o  :emoji diamante', label: 'Diamante', emoji: '💎' },
    { code: ':emoji 11 o  :emoji caca', label: 'Caca', emoji: '💩' },
    { code: ':emoji 12 o  :emoji fiesta', label: 'Fiesta', emoji: '🎉' },
    { code: ':emoji 13 o  :emoji gafas', label: 'Gafas', emoji: '😎' },
    { code: ':emoji 14 o  :emoji llanto', label: 'Triste', emoji: '😭' },
    { code: ':emoji 15 o  :emoji enojado', label: 'Enojado', emoji: '😡' },
    { code: ':emoji 16 o  :emoji aplausos', label: 'Aplausos', emoji: '👏' },
    { code: ':emoji 17 o  :emoji 100', label: '100', emoji: '💯' },
    { code: ':emoji 18 o  :emoji ojos', label: 'Ojos', emoji: '👀' },
    { code: ':emoji 19 o  :emoji pizza', label: 'Pizza', emoji: '🍕' },
    { code: ':emoji 20 o  :emoji cafe', label: 'Café', emoji: '☕' }
];

const EMOJI_CATEGORIES = [
    {
        id: 'emotes',
        name: 'Emotes',
        emojis: [] as string[]
    },
    {
        id: 'smileys',
        name: 'Caras',
        emojis: [
            '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇',
            '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗',
            '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥',
            '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶',
            '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐', '😕', '😟', '🙁', '😮',
            '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖',
            '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀',
            '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖'
        ]
    },
    {
        id: 'gestures',
        name: 'Gestos',
        emojis: [
            '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘',
            '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '🫵', '👍', '👎', '✊', '👊', '🤛',
            '🤜', '👏', '🙌', '🫶', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾',
            '👀', '👁️', '👅', '👄', '🫦', '🧠', '👑', '🧢', '🎩', '💎'
        ]
    },
    {
        id: 'symbols',
        name: 'Símbolos',
        emojis: [
            '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💖',
            '💗', '💓', '💞', '💕', '💌', '💘', '💝', '💟', '💯', '🔥', '✨', '🌟', '⭐',
            '💥', '⚡', '💣', '🎈', '🎉', '🎊', '🏆', '🥇', '🥈', '🥉', '⚽', '🏀', '🎮',
            '🎲', '🎯', '🎳', '🎸', '🎹', '💸', '💵', '💰', '🪙', '💳', '⚠️', '⛔', '🚫',
            '✅', '❌', '❓', '❗'
        ]
    },
    {
        id: 'classic',
        name: 'Clásicos',
        emojis: CLASSIC_HABBO_SYMBOLS
    },
    {
        id: 'commands',
        name: 'Comandos :emoji',
        emojis: []
    }
];

export const ChatInputEmojiPickerView: FC<ChatInputEmojiPickerViewProps> = ({ onSelectEmoji, forceOpen = false, onClose = null, customTarget = null }) =>
{
    const [ visible, setVisible ] = useState(false);
    const [ activeCategory, setActiveCategory ] = useState('emotes');
    const buttonRef = useRef<HTMLDivElement>(null);

    const isShown = forceOpen || visible;

    const handleClose = () =>
    {
        setVisible(false);
        if(onClose) onClose();
    };

    const filteredEmojis = useMemo(() =>
    {
        if(activeCategory === 'commands' || activeCategory === 'emotes') return [];

        const cat = EMOJI_CATEGORIES.find(c => c.id === activeCategory);
        if(!cat) return [];

        return cat.emojis;
    }, [ activeCategory ]);

    const handleSelect = (emoji: string) =>
    {
        onSelectEmoji(emoji);
        handleClose();
    };

    return (
        <>
            <Base
                innerRef={ buttonRef }
                pointer
                title="Emojis"
                className="icon chat-emoji-icon"
                onClick={ () => setVisible(prev => !prev) }
            />

            <Overlay
                show={ isShown }
                target={ (forceOpen && customTarget) ? customTarget : buttonRef.current }
                placement="top"
                rootClose={ true }
                onHide={ handleClose }
                transition={ false }
            >
                <Popover id="nitro-chat-emoji-popover" style={ { width: '440px', maxWidth: 'none' } } className="nitro-chat-popover nitro-chat-emoji-popover">
                    <div className="popover-header-custom d-flex align-items-center justify-content-between px-2 py-1">
                        <span className="fw-bold text-white" style={ { fontSize: '13px' } }>Selector de Emojis (HabMoji)</span>
                        <div className="btn-close-popover" onClick={ handleClose }>✕</div>
                    </div>

                    <div className="popover-tabs d-flex px-2 py-1 gap-1 border-bottom border-secondary">
                        { EMOJI_CATEGORIES.map(cat => (
                            <button
                                key={ cat.id }
                                type="button"
                                className={ `tab-btn ${ activeCategory === cat.id ? 'active' : '' }` }
                                onClick={ () => setActiveCategory(cat.id) }
                                title={ cat.name }
                            >
                                <span style={ { fontSize: '13px' } }>{ cat.name }</span>
                            </button>
                        )) }
                    </div>

                    <div className="popover-body-custom p-2">
                        { activeCategory === 'emotes' ? (
                            <div
                                className="emoji-grid"
                                style={ {
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(46px, 1fr))',
                                    gap: '6px',
                                    maxHeight: '240px',
                                    overflowY: 'auto'
                                } }
                            >
                                { (habbtenEmotesList as { code: string; title: string; file: string }[]).map(em => (
                                    <button
                                        key={ em.code }
                                        type="button"
                                        className="emoji-item btn btn-link p-0 text-decoration-none d-flex align-items-center justify-content-center"
                                        style={ { width: '44px', height: '44px', minWidth: '44px', minHeight: '44px' } }
                                        title={ em.title }
                                        onClick={ () => handleSelect(`[e:${ em.code }]`) }
                                    >
                                        <img
                                            src={ `/img/emotes/${ em.file }` }
                                            alt={ em.title }
                                            style={ { maxWidth: 38, maxHeight: 38, width: 'auto', height: 'auto', objectFit: 'contain' } }
                                            loading="lazy"
                                        />
                                    </button>
                                )) }
                            </div>
                        ) : activeCategory === 'commands' ? (
                            <div className="habbten-shortcuts-grid">
                                <div className="mb-2 habbten-shortcuts-instruction" style={ { fontSize: '13px' } }>
                                    Escribe en el chat <strong className="shortcuts-highlight" style={ { color: '#c46200' } }>:emoji &lt;número o texto&gt;</strong> o haz clic para enviar:
                                </div>
                                { HABBTEN_COMMAND_SHORTCUTS.map(s => (
                                    <div
                                        key={ s.code }
                                        className="habbten-shortcut-item d-flex align-items-center justify-content-between rounded mb-1 cursor-pointer"
                                        onClick={ () => handleSelect(s.emoji) }
                                        title={ `Haz clic para insertar ${ s.emoji }` }
                                    >
                                        <div className="d-flex align-items-center gap-2 min-w-0">
                                            <span className="shortcut-preview">{ s.emoji }</span>
                                            <span className="shortcut-code badge bg-dark text-warning font-monospace">{ s.code }</span>
                                        </div>
                                        <span className="shortcut-label ms-2 text-nowrap flex-shrink-0">{ s.label }</span>
                                    </div>
                                )) }
                            </div>
                        ) : activeCategory === 'classic' ? (
                            <div className="emoji-classic-section">
                                <div className="mb-1" style={ { fontSize: '12px', color: '#cbd5e1' } }>
                                    <strong>Íconos clásicos de Habbten</strong> (también con <strong>ALT + Numpad</strong> en chat y salas):
                                </div>
                                <div className="emoji-grid mb-2">
                                    { CLASSIC_HABBO_FONT_SYMBOLS.map(item => (
                                        <button
                                            key={ item.char }
                                            type="button"
                                            className="emoji-item emoji-item-habbo-classic btn btn-link p-0 text-decoration-none"
                                            title={ `${ item.label } (${ item.altCode })` }
                                            onClick={ () => handleSelect(item.char) }
                                        >
                                            { item.char }
                                        </button>
                                    )) }
                                </div>
                                <div className="mb-1" style={ { fontSize: '11.5px', color: '#94a3b8' } }>
                                    Otros símbolos y flechas:
                                </div>
                                <div className="emoji-grid">
                                    { CLASSIC_HABBO_SYMBOLS.map((emoji, idx) => (
                                        <button
                                            key={ idx }
                                            type="button"
                                            className="emoji-item emoji-item-habbo-classic btn btn-link p-0 text-decoration-none"
                                            title={ (GetAltCodeForCharacter(emoji) > 0) ? `ALT + ${ GetAltCodeForCharacter(emoji) }` : undefined }
                                            onClick={ () => handleSelect(emoji) }
                                        >
                                            { emoji }
                                        </button>
                                    )) }
                                </div>
                            </div>
                        ) : (
                            <div className="emoji-grid">
                                { filteredEmojis.map((emoji, idx) => (
                                    <button
                                        key={ idx }
                                        type="button"
                                        className="emoji-item btn btn-link p-0 text-decoration-none"
                                        title={ (GetAltCodeForCharacter(emoji) > 0) ? `ALT + ${ GetAltCodeForCharacter(emoji) }` : undefined }
                                        onClick={ () => handleSelect(emoji) }
                                    >
                                        { emoji }
                                    </button>
                                )) }
                            </div>
                        ) }
                    </div>
                </Popover>
            </Overlay>
        </>
    );
};
