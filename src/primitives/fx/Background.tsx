import {noise2D} from '@remotion/noise';
import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS} from '../../brand';

/**
 * The channel background: navy + ONE soft teal spot that drifts + faint floating dust (depth) +
 * film grain + vignette. No grid, no global glow, no symbols (philosophy). Everything is a pure
 * function of the frame (@remotion/noise + seeded random), so renders are deterministic.
 */
export const Background: React.FC<{spot?: {x: number; y: number}; seed?: string; dust?: boolean; mood?: 'calm' | 'fail'}> = ({spot = {x: 0.72, y: 0.3}, seed = 'bg', dust = true, mood = 'calm'}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const dx = noise2D(seed, frame / 240, 0) * 70;
	const dy = noise2D(seed, 0, frame / 240) * 70;
	const cx = spot.x * width + dx;
	const cy = spot.y * height + dy;
	const rgb = mood === 'fail' ? '248,113,113' : '45,212,191';
	const motes = useMemo(
		() =>
			Array.from({length: 26}, (_, i) => ({
				x: random(`${seed}-x-${i}`) * width,
				y: random(`${seed}-y-${i}`) * height,
				r: 2 + random(`${seed}-r-${i}`) * 5,
				speed: 0.15 + random(`${seed}-s-${i}`) * 0.45,
				a: 0.05 + random(`${seed}-a-${i}`) * 0.12,
				blur: random(`${seed}-b-${i}`) > 0.6 ? 3 : 0,
			})),
		[seed, width, height],
	);
	return (
		<AbsoluteFill style={{background: COLORS.bg}}>
			<AbsoluteFill style={{background: `radial-gradient(560px 560px at ${cx}px ${cy}px, rgba(${rgb},0.17), rgba(${rgb},0.05) 45%, rgba(14,27,44,0) 72%)`}} />
			{dust ? (
				<AbsoluteFill>
					{motes.map((m, i) => {
						const y = (((m.y - frame * m.speed) % height) + height) % height;
						const x = m.x + noise2D(`${seed}-m${i}`, frame / 180, 0) * 18;
						return <div key={i} style={{position: 'absolute', left: x, top: y, width: m.r, height: m.r, borderRadius: 99, background: `rgba(159,176,198,${m.a})`, filter: m.blur ? `blur(${m.blur}px)` : undefined}} />;
					})}
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(5,10,18,0.3) 100%)'}} />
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
