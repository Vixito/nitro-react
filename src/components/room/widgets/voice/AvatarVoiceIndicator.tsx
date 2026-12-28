import { FC } from 'react';
import { UserLocationView } from '../user-location/UserLocationView';

export interface AvatarVoiceIndicatorProps
{
    userId: number;
    muted: boolean;
    speaking: boolean;
    /** 0..8 integer pixel rows representing current voice loudness */
    levelSteps: number;
    dimmed?: boolean;
    roomMuted?: boolean;
}

export const AvatarVoiceIndicator: FC<AvatarVoiceIndicatorProps> = ({
    userId,
    muted,
    speaking,
    levelSteps,
    dimmed = false,
    roomMuted = false
}) =>
{
    if(!userId || userId <= 0) return null;

    const clampedSteps = muted ? 0 : Math.max(0, Math.min(8, Math.round(levelSteps)));
    const activeSpeaking = !muted && (speaking || clampedSteps > 0);
    const fillRows = activeSpeaking ? Math.max(2, clampedSteps) : 0;
    const fillY = 14 - fillRows;

    const showInnerWave = activeSpeaking && clampedSteps >= 2;
    const showOuterWave = activeSpeaking && clampedSteps >= 5;

    const stateClass = roomMuted
        ? 'is-room-muted'
        : (muted
            ? 'is-muted'
            : (activeSpeaking ? 'is-speaking' : 'is-open'));

    return (
        <UserLocationView
            userId={ userId }
            classNames={ [ 'habbten-avatar-voice-anchor', stateClass, dimmed ? 'is-dimmed' : '' ].filter(Boolean) }
        >
            <div className="habbten-avatar-voice-sprite" aria-hidden="true">
                <svg
                    viewBox="0 0 28 30"
                    width="28"
                    height="30"
                    shapeRendering="crispEdges"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* Stepped pixel black outline of Habbo speech-badge + bottom pointer tail */}
                    <rect x="4" y="1" width="20" height="1" fill="#000000" />
                    <rect x="3" y="2" width="1" height="1" fill="#000000" />
                    <rect x="24" y="2" width="1" height="1" fill="#000000" />
                    <rect x="2" y="3" width="1" height="19" fill="#000000" />
                    <rect x="25" y="3" width="1" height="19" fill="#000000" />
                    <rect x="3" y="22" width="1" height="1" fill="#000000" />
                    <rect x="24" y="22" width="1" height="1" fill="#000000" />
                    <rect x="4" y="23" width="8" height="1" fill="#000000" />
                    <rect x="16" y="23" width="8" height="1" fill="#000000" />
                    <rect x="11" y="24" width="1" height="1" fill="#000000" />
                    <rect x="16" y="24" width="1" height="1" fill="#000000" />
                    <rect x="12" y="25" width="1" height="1" fill="#000000" />
                    <rect x="15" y="25" width="1" height="1" fill="#000000" />
                    <rect x="13" y="26" width="2" height="1" fill="#000000" />

                    {/* Interior pixel fill + bevel shading (themed via CSS variables per era/state) */}
                    <rect x="4" y="2" width="20" height="1" className="voice-bg-hi" />
                    <rect x="3" y="3" width="22" height="19" className="voice-bg-main" />
                    <rect x="4" y="22" width="20" height="1" className="voice-bg-shade" />
                    <rect x="24" y="3" width="1" height="19" className="voice-bg-shade" />
                    <rect x="12" y="23" width="4" height="2" className="voice-bg-main" />
                    <rect x="13" y="25" width="2" height="1" className="voice-bg-shade" />

                    {/* Pixel soundwave arcs when actively speaking */}
                    { showInnerWave && (
                        <>
                            <rect x="8" y="7" width="1" height="1" fill="#16a34a" />
                            <rect x="7" y="8" width="1" height="4" fill="#22c55e" />
                            <rect x="8" y="12" width="1" height="1" fill="#16a34a" />
                            <rect x="19" y="7" width="1" height="1" fill="#16a34a" />
                            <rect x="20" y="8" width="1" height="4" fill="#22c55e" />
                            <rect x="19" y="12" width="1" height="1" fill="#16a34a" />
                        </>
                    ) }
                    { showOuterWave && (
                        <>
                            <rect x="6" y="6" width="1" height="1" fill="#4ade80" />
                            <rect x="5" y="7" width="1" height="6" fill="#22c55e" />
                            <rect x="6" y="13" width="1" height="1" fill="#4ade80" />
                            <rect x="21" y="6" width="1" height="1" fill="#4ade80" />
                            <rect x="22" y="7" width="1" height="6" fill="#22c55e" />
                            <rect x="21" y="13" width="1" height="1" fill="#4ade80" />
                        </>
                    ) }

                    {/* Studio Microphone Capsule Outline */}
                    <rect x="12" y="5" width="4" height="1" fill="#000000" />
                    <rect x="11" y="6" width="1" height="8" fill="#000000" />
                    <rect x="16" y="6" width="1" height="8" fill="#000000" />
                    <rect x="12" y="14" width="4" height="1" fill="#000000" />

                    {/* Capsule background (empty level) */}
                    <rect x="12" y="6" width="4" height="8" fill={ muted ? '#94a3b8' : '#cbd5e1' } />
                    <rect x="12" y="6" width="1" height="8" fill={ muted ? '#cbd5e1' : '#f1f5f9' } />

                    {/* Dynamic real-time bottom-to-top green audio volume fill */}
                    { fillRows > 0 && (
                        <>
                            <rect x="12" y={ fillY } width="4" height={ fillRows } fill="#22c55e" />
                            <rect x="12" y={ fillY } width="1" height={ fillRows } fill="#86efac" />
                            <rect x="15" y={ fillY } width="1" height={ fillRows } fill="#15803d" />
                        </>
                    ) }

                    {/* Subtle pixel mic grille lines */}
                    <rect x="13" y="8" width="2" height="1" fill="#000000" fillOpacity="0.22" />
                    <rect x="13" y="10" width="2" height="1" fill="#000000" fillOpacity="0.22" />
                    <rect x="13" y="12" width="2" height="1" fill="#000000" fillOpacity="0.22" />

                    {/* Microphone U-cradle, stem and stand */}
                    <rect x="9" y="11" width="1" height="4" fill="#1e293b" />
                    <rect x="18" y="11" width="1" height="4" fill="#1e293b" />
                    <rect x="10" y="15" width="1" height="1" fill="#1e293b" />
                    <rect x="17" y="15" width="1" height="1" fill="#1e293b" />
                    <rect x="11" y="16" width="6" height="1" fill="#1e293b" />
                    <rect x="13" y="17" width="2" height="2" fill="#1e293b" />
                    <rect x="11" y="19" width="6" height="1" fill="#1e293b" />

                    {/* Crisp pixel red slash when muted */}
                    { muted && (
                        <>
                            {/* White contrast halo */}
                            <rect x="7" y="19" width="2" height="1" fill="#ffffff" />
                            <rect x="8" y="18" width="2" height="1" fill="#ffffff" />
                            <rect x="9" y="17" width="2" height="1" fill="#ffffff" />
                            <rect x="10" y="16" width="2" height="1" fill="#ffffff" />
                            <rect x="11" y="15" width="2" height="1" fill="#ffffff" />
                            <rect x="12" y="14" width="2" height="1" fill="#ffffff" />
                            <rect x="13" y="13" width="2" height="1" fill="#ffffff" />
                            <rect x="14" y="12" width="2" height="1" fill="#ffffff" />
                            <rect x="15" y="11" width="2" height="1" fill="#ffffff" />
                            <rect x="16" y="10" width="2" height="1" fill="#ffffff" />
                            <rect x="17" y="9" width="2" height="1" fill="#ffffff" />
                            <rect x="18" y="8" width="2" height="1" fill="#ffffff" />
                            <rect x="19" y="7" width="2" height="1" fill="#ffffff" />
                            <rect x="20" y="6" width="2" height="1" fill="#ffffff" />
                            {/* Red stepped diagonal pixel slash */}
                            <rect x="6" y="18" width="2" height="1" fill="#dc2626" />
                            <rect x="7" y="17" width="2" height="1" fill="#dc2626" />
                            <rect x="8" y="16" width="2" height="1" fill="#dc2626" />
                            <rect x="9" y="15" width="2" height="1" fill="#dc2626" />
                            <rect x="10" y="14" width="2" height="1" fill="#dc2626" />
                            <rect x="11" y="13" width="2" height="1" fill="#dc2626" />
                            <rect x="12" y="12" width="2" height="1" fill="#dc2626" />
                            <rect x="13" y="11" width="2" height="1" fill="#dc2626" />
                            <rect x="14" y="10" width="2" height="1" fill="#dc2626" />
                            <rect x="15" y="9" width="2" height="1" fill="#dc2626" />
                            <rect x="16" y="8" width="2" height="1" fill="#dc2626" />
                            <rect x="17" y="7" width="2" height="1" fill="#dc2626" />
                            <rect x="18" y="6" width="2" height="1" fill="#dc2626" />
                            <rect x="19" y="5" width="2" height="1" fill="#dc2626" />
                        </>
                    ) }
                </svg>
            </div>
        </UserLocationView>
    );
};
