import { FC } from 'react';

interface PixelMicIconProps
{
    state?: 'idle' | 'connected' | 'speaking' | 'muted';
    size?: number;
    className?: string;
}

/**
 * 29x29 Habbo-style isometric pixel-art broadcast microphone sprite
 * matching the 1px black outline and gold/chrome shading of RP & Mobile icons.
 */
export const PixelMicIcon: FC<PixelMicIconProps> = ({
    state = 'idle',
    size = 29,
    className = ''
}) =>
{
    const isSpeaking = state === 'speaking';
    const isConnected = state === 'connected' || isSpeaking;
    const isMuted = state === 'muted';

    return (
        <svg
            viewBox="0 0 29 29"
            width={ size }
            height={ size }
            shapeRendering="crispEdges"
            className={ className }
            style={ { imageRendering: 'pixelated', display: 'block' } }
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* Soundwaves when speaking (Habbo green/gold pixel arcs) */}
            { isSpeaking && (
                <>
                    <rect x="4" y="6" width="1" height="1" fill="#000000" />
                    <rect x="3" y="7" width="1" height="6" fill="#000000" />
                    <rect x="4" y="13" width="1" height="1" fill="#000000" />
                    <rect x="5" y="7" width="1" height="1" fill="#86efac" />
                    <rect x="4" y="8" width="1" height="4" fill="#22c55e" />
                    <rect x="5" y="12" width="1" height="1" fill="#16a34a" />

                    <rect x="24" y="6" width="1" height="1" fill="#000000" />
                    <rect x="25" y="7" width="1" height="6" fill="#000000" />
                    <rect x="24" y="13" width="1" height="1" fill="#000000" />
                    <rect x="23" y="7" width="1" height="1" fill="#86efac" />
                    <rect x="24" y="8" width="1" height="4" fill="#22c55e" />
                    <rect x="23" y="12" width="1" height="1" fill="#16a34a" />
                </>
            ) }

            {/* Microphone Capsule Outer Black Outline (x:10..18, y:2..16) */}
            <rect x="12" y="2" width="5" height="1" fill="#000000" />
            <rect x="11" y="3" width="1" height="1" fill="#000000" />
            <rect x="17" y="3" width="1" height="1" fill="#000000" />
            <rect x="10" y="4" width="1" height="11" fill="#000000" />
            <rect x="18" y="4" width="1" height="11" fill="#000000" />
            <rect x="11" y="15" width="1" height="1" fill="#000000" />
            <rect x="17" y="15" width="1" height="1" fill="#000000" />
            <rect x="12" y="16" width="5" height="1" fill="#000000" />

            {/* Chrome / Metallic Capsule Body with Habbo 3D Pixel Shading */}
            <rect x="12" y="3" width="5" height="1" fill={ isSpeaking ? '#bbf7d0' : '#f8fafc' } />
            <rect x="11" y="4" width="7" height="11" fill={ isSpeaking ? '#4ade80' : '#cbd5e1' } />
            <rect x="12" y="15" width="5" height="1" fill={ isSpeaking ? '#15803d' : '#64748b' } />
            {/* Left specular highlight column */}
            <rect x="11" y="4" width="2" height="10" fill={ isSpeaking ? '#86efac' : '#f1f5f9' } />
            <rect x="12" y="4" width="1" height="9" fill="#ffffff" fillOpacity={ isSpeaking ? '0.65' : '0.85' } />
            {/* Right shadow column */}
            <rect x="16" y="4" width="2" height="11" fill={ isSpeaking ? '#16a34a' : '#94a3b8' } />
            <rect x="17" y="4" width="1" height="11" fill={ isSpeaking ? '#15803d' : '#64748b' } />

            {/* Retro Studio Grille Slots */}
            <rect x="12" y="5" width="5" height="1" fill="#1e293b" fillOpacity="0.45" />
            <rect x="11" y="7" width="7" height="1" fill="#1e293b" fillOpacity="0.45" />
            <rect x="11" y="9" width="7" height="1" fill="#1e293b" fillOpacity="0.45" />

            {/* Habbo Gold / Amber Collar Band (matches helmet & ??? gold palette) */}
            <rect x="11" y="11" width="7" height="1" fill="#000000" />
            <rect x="11" y="12" width="2" height="2" fill="#fde047" />
            <rect x="13" y="12" width="3" height="2" fill="#f59e0b" />
            <rect x="16" y="12" width="2" height="2" fill="#b45309" />
            <rect x="11" y="14" width="7" height="1" fill="#78350f" />

            {/* U-Shaped Gold/Brass Cradle + Side Bolts (x:7..21, y:10..20) */}
            {/* Left arm outline + gold fill */}
            <rect x="7" y="10" width="3" height="1" fill="#000000" />
            <rect x="6" y="11" width="1" height="6" fill="#000000" />
            <rect x="9" y="11" width="1" height="5" fill="#000000" />
            <rect x="7" y="11" width="1" height="6" fill="#fde047" />
            <rect x="8" y="11" width="1" height="6" fill="#f59e0b" />
            {/* Right arm outline + gold fill */}
            <rect x="19" y="10" width="3" height="1" fill="#000000" />
            <rect x="22" y="11" width="1" height="6" fill="#000000" />
            <rect x="19" y="11" width="1" height="5" fill="#000000" />
            <rect x="20" y="11" width="1" height="6" fill="#f59e0b" />
            <rect x="21" y="11" width="1" height="6" fill="#b45309" />

            {/* Cradle Bottom Arc */}
            <rect x="7" y="17" width="1" height="1" fill="#000000" />
            <rect x="21" y="17" width="1" height="1" fill="#000000" />
            <rect x="8" y="18" width="2" height="1" fill="#000000" />
            <rect x="19" y="18" width="2" height="1" fill="#000000" />
            <rect x="10" y="19" width="9" height="1" fill="#000000" />
            <rect x="8" y="17" width="2" height="1" fill="#f59e0b" />
            <rect x="19" y="17" width="2" height="1" fill="#b45309" />
            <rect x="10" y="17" width="9" height="1" fill="#000000" />
            <rect x="10" y="18" width="4" height="1" fill="#fde047" />
            <rect x="14" y="18" width="3" height="1" fill="#f59e0b" />
            <rect x="17" y="18" width="2" height="1" fill="#b45309" />

            {/* Stem (x:13..15, y:20..22) */}
            <rect x="12" y="20" width="1" height="3" fill="#000000" />
            <rect x="16" y="20" width="1" height="3" fill="#000000" />
            <rect x="13" y="20" width="1" height="3" fill="#e2e8f0" />
            <rect x="14" y="20" width="1" height="3" fill="#94a3b8" />
            <rect x="15" y="20" width="1" height="3" fill="#475569" />

            {/* Heavy Isometric Studio Stand Base (x:8..20, y:23..26) */}
            <rect x="9" y="22" width="11" height="1" fill="#000000" />
            <rect x="8" y="23" width="1" height="3" fill="#000000" />
            <rect x="20" y="23" width="1" height="3" fill="#000000" />
            <rect x="9" y="26" width="11" height="1" fill="#000000" />
            {/* Base top bevel + dark slate body */}
            <rect x="9" y="23" width="11" height="1" fill="#94a3b8" />
            <rect x="9" y="24" width="11" height="1" fill="#475569" />
            <rect x="9" y="25" width="11" height="1" fill="#1e293b" />
            {/* Status LED gem in the center of the base */}
            <rect
                x="13"
                y="24"
                width="3"
                height="1"
                fill={ isSpeaking ? '#4ade80' : (isConnected ? '#22c55e' : (isMuted ? '#ef4444' : '#38bdf8')) }
            />

            {/* Optional Crisp Pixel Red Slash (only when explicitly muted) */}
            { isMuted && (
                <>
                    <rect x="5" y="22" width="2" height="1" fill="#000000" />
                    <rect x="6" y="21" width="2" height="1" fill="#000000" />
                    <rect x="7" y="20" width="2" height="1" fill="#000000" />
                    <rect x="8" y="19" width="2" height="1" fill="#000000" />
                    <rect x="9" y="18" width="2" height="1" fill="#000000" />
                    <rect x="10" y="17" width="2" height="1" fill="#000000" />
                    <rect x="11" y="16" width="2" height="1" fill="#000000" />
                    <rect x="12" y="15" width="2" height="1" fill="#000000" />
                    <rect x="13" y="14" width="2" height="1" fill="#000000" />
                    <rect x="14" y="13" width="2" height="1" fill="#000000" />
                    <rect x="15" y="12" width="2" height="1" fill="#000000" />
                    <rect x="16" y="11" width="2" height="1" fill="#000000" />
                    <rect x="17" y="10" width="2" height="1" fill="#000000" />
                    <rect x="18" y="9" width="2" height="1" fill="#000000" />
                    <rect x="19" y="8" width="2" height="1" fill="#000000" />
                    <rect x="20" y="7" width="2" height="1" fill="#000000" />
                    <rect x="21" y="6" width="2" height="1" fill="#000000" />

                    <rect x="6" y="21" width="2" height="1" fill="#ef4444" />
                    <rect x="7" y="20" width="2" height="1" fill="#ef4444" />
                    <rect x="8" y="19" width="2" height="1" fill="#ef4444" />
                    <rect x="9" y="18" width="2" height="1" fill="#ef4444" />
                    <rect x="10" y="17" width="2" height="1" fill="#ef4444" />
                    <rect x="11" y="16" width="2" height="1" fill="#ef4444" />
                    <rect x="12" y="15" width="2" height="1" fill="#ef4444" />
                    <rect x="13" y="14" width="2" height="1" fill="#ef4444" />
                    <rect x="14" y="13" width="2" height="1" fill="#ef4444" />
                    <rect x="15" y="12" width="2" height="1" fill="#ef4444" />
                    <rect x="16" y="11" width="2" height="1" fill="#ef4444" />
                    <rect x="17" y="10" width="2" height="1" fill="#ef4444" />
                    <rect x="18" y="9" width="2" height="1" fill="#ef4444" />
                    <rect x="19" y="8" width="2" height="1" fill="#ef4444" />
                    <rect x="20" y="7" width="2" height="1" fill="#ef4444" />
                    <rect x="21" y="6" width="2" height="1" fill="#fca5a5" />
                </>
            ) }
        </svg>
    );
};
