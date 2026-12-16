import React from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE, ease, mix} from '../../brand';

/**
 * A diagonal light band that sweeps across its parent once (inspired by the "Shine" Element and
 * @remotion/effects shine). Put it inside a positioned, overflow-hidden container (cards, phones, badges).
 */
export const LightSweep: React.FC<{atFrame: number; duration?: number; strength?: number; tint?: string}> = ({atFrame, duration = 16, strength = 0.35, tint = '255,255,255'}) => {
	const f = useCurrentFrame();
	const p = ease(f, atFrame, duration, EASE.inOut);
	if (p <= 0 || p >= 1) return null;
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				pointerEvents: 'none',
				overflow: 'hidden',
				borderRadius: 'inherit',
				mixBlendMode: 'screen',
			}}
		>
			<div
				style={{
					position: 'absolute',
					top: '-50%',
					bottom: '-50%',
					width: '28%',
					left: `${mix(p, -40, 120)}%`,
					rotate: '18deg',
					background: `linear-gradient(90deg, rgba(${tint},0) 0%, rgba(${tint},${strength}) 50%, rgba(${tint},0) 100%)`,
				}}
			/>
		</div>
	);
};
