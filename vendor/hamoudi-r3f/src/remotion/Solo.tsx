import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraRig, COLORS, Hamoudi, Studio} from '../hamoudi';
import type {HamoudiProps} from '../hamoudi';

/** One character, full frame. Handy for single-expression stills and for testing. */
export const Solo: React.FC<HamoudiProps & {transparent?: boolean; camZ?: number}> = ({transparent, camZ = 7.6, ...props}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: transparent ? 'transparent' : COLORS.navy}}>
			<ThreeCanvas width={width} height={height} camera={{fov: 30, position: [0, 0.75, camZ]}} gl={{alpha: true}}>
				<CameraRig position={[0, 0.75, camZ]} target={[0, 0.25, 0]} />
				<Studio>
					<Hamoudi {...props} time={frame / fps} />
				</Studio>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
