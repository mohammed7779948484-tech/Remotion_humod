import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE, ease} from '../../brand';

/** Teal glow ring that blooms once at `atFrame` then settles to a soft rest level (for badges, buttons, the accent card). */
export const glowShadow = (frame: number, atFrame: number, color = '45,212,191', rest = 0.18, peak = 0.55, radius = 40) => {
	const up = ease(frame, atFrame, 8, EASE.snap);
	const down = ease(frame, atFrame + 8, 22, EASE.out);
	const a = rest + (peak - rest) * up * (1 - down);
	return `0 0 ${radius}px rgba(${color},${a.toFixed(3)}), 0 0 0 ${Math.round(2 + 6 * up * (1 - down))}px rgba(${color},${(a * 0.5).toFixed(3)})`;
};

export const Glow: React.FC<{atFrame?: number; children: React.ReactNode; style?: React.CSSProperties; radius?: number}> = ({atFrame = 0, children, style, radius}) => {
	const f = useCurrentFrame();
	return <div style={{boxShadow: glowShadow(f, atFrame, undefined, undefined, undefined, radius), ...style}}>{children}</div>;
};
