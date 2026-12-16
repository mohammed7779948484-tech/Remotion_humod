import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, SAFE} from '../../tokens';

/**
 * The small corner counter «Skills 13/100» (philosophy: small, in the corner, during the hook).
 * Count-up easing reused from the official Remotion Element "Number Counter".
 * Positioned top-left (the RTL end side), inside the text safe area.
 */
export const SkillCounter: React.FC<{count: number; total: number; from?: number; startFrame?: number; countUpFrames?: number}> = ({count, total, from, startFrame = 0, countUpFrames = 18}) => {
	const f = useCurrentFrame() - startFrame;
	const start = from ?? count;
	const p = interpolate(f, [0, countUpFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.exp)});
	const shown = Math.round(start + (count - start) * p);
	return (
		<div
			data-qa-text="skill-counter"
			style={{
				position: 'absolute',
				top: SAFE.text.top,
				left: SAFE.text.left,
				display: 'flex',
				alignItems: 'center',
				gap: 10,
				padding: '10px 20px',
				borderRadius: RADIUS.pill,
				background: 'rgba(18, 35, 58, 0.85)',
				border: `2px solid ${COLORS.accentSoft}`,
				fontFamily: FONT_FAMILY,
				fontSize: 30,
				fontWeight: 800,
				color: COLORS.text,
				opacity: interpolate(f, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
				direction: 'ltr',
				fontVariantNumeric: 'tabular-nums',
			}}
		>
			<span style={{width: 14, height: 14, borderRadius: 4, background: COLORS.accent}} />
			<span>Skills</span>
			<span style={{color: COLORS.accent}}>{shown}</span>
			<span style={{color: COLORS.textMuted}}>/{total}</span>
		</div>
	);
};
