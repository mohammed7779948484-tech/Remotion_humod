import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../../tokens';

/**
 * Tap animation: a soft fingertip slides in, presses (scale down), a teal ripple expands.
 * Rendered INSIDE the target block (centred on it), so no DOM measuring is needed.
 */
export const TapFinger: React.FC<{atFrame: number}> = ({atFrame}) => {
	const f = useCurrentFrame() - atFrame;
	const travel = interpolate(f, [-14, 0], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	const press = interpolate(f, [0, 3, 8], [1, 0.82, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const ripple = interpolate(f, [0, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
	const visible = interpolate(f, [-14, -10, 26, 32], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none', opacity: visible, zIndex: 5}}>
			<div
				style={{
					position: 'absolute',
					width: 150,
					height: 150,
					left: -75,
					top: -75,
					borderRadius: 999,
					border: `5px solid ${COLORS.accent}`,
					opacity: f >= 0 ? 1 - ripple : 0,
					scale: String(0.3 + ripple * 0.9),
				}}
			/>
			<div
				style={{
					position: 'absolute',
					width: 64,
					height: 64,
					left: -32 + travel * 160,
					top: -32 + travel * 220,
					borderRadius: 999,
					background: 'rgba(255,255,255,0.92)',
					boxShadow: '0 10px 24px rgba(2,8,16,0.35), inset 0 0 0 4px rgba(14,27,44,0.12)',
					scale: String(press),
				}}
			/>
		</div>
	);
};
