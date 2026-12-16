import {noise2D} from '@remotion/noise';
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../tokens';

/**
 * The channel background: plain navy + light film grain + ONE soft teal spot.
 * No grid, no global glow, no symbols (philosophy). The spot drifts slowly with @remotion/noise
 * (deterministic per frame); the grain is an SVG turbulence whose seed changes every 2 frames.
 */
export const Background: React.FC<{spot?: {x: number; y: number}; seed?: string}> = ({spot = {x: 0.72, y: 0.3}, seed = 'bg'}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const dx = noise2D(seed, frame / 240, 0) * 60;
	const dy = noise2D(seed, 0, frame / 240) * 60;
	const cx = spot.x * width + dx;
	const cy = spot.y * height + dy;
	return (
		<AbsoluteFill style={{background: COLORS.bg}}>
			<AbsoluteFill style={{background: `radial-gradient(520px 520px at ${cx}px ${cy}px, rgba(45,212,191,0.16), rgba(45,212,191,0.05) 45%, rgba(14,27,44,0) 72%)`}} />
			<AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
				<svg width={width} height={height}>
					<filter id={`grain-${seed}`}>
						<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(frame / 2) % 97} stitchTiles="stitch" />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
