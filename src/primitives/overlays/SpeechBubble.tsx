import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS} from '../../tokens';

/** Hamoudi's reply bubble («أبشر»). Teal border = Hamoudi speaking. Tail points toward Hamoudi. */
export const SpeechBubble: React.FC<{text: string; startFrame?: number; tail?: 'left' | 'right' | 'down'; fontSize?: number; style?: React.CSSProperties}> = ({text, startFrame = 0, tail = 'left', fontSize = 72, style}) => {
	const f = useCurrentFrame() - startFrame;
	const {fps} = useVideoConfig();
	const s = spring({frame: f, fps, config: {damping: 10, stiffness: 200}});
	return (
		<div
			dir="rtl"
			data-qa-text="speech-bubble"
			style={{
				position: 'relative',
				display: 'inline-block',
				padding: '18px 40px',
				borderRadius: RADIUS.lg,
				background: COLORS.surface,
				border: `4px solid ${COLORS.accent}`,
				color: COLORS.text,
				fontFamily: FONT_FAMILY,
				fontWeight: 900,
				fontSize,
				lineHeight: 1.2,
				scale: String(interpolate(s, [0, 1], [0.4, 1])),
				opacity: interpolate(f, [0, 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
				transformOrigin: tail === 'left' ? '0% 100%' : tail === 'right' ? '100% 100%' : '50% 100%',
				...style,
			}}
		>
			{text}
			<div
				style={{
					position: 'absolute',
					width: 34,
					height: 34,
					background: COLORS.surface,
					borderRight: `4px solid ${COLORS.accent}`,
					borderBottom: `4px solid ${COLORS.accent}`,
					bottom: -19,
					left: tail === 'left' ? 46 : tail === 'down' ? 'calc(50% - 17px)' : undefined,
					right: tail === 'right' ? 46 : undefined,
					rotate: '45deg',
				}}
			/>
		</div>
	);
};
