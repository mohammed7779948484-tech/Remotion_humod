import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {HamoudiActor} from '../../character/HamoudiActor';
import {ScreenText} from '../../primitives/text/ScreenText';
import {SAFE} from '../../tokens';
import {useScene} from '../../video/SceneContext';
import type {CustomShotProps} from '../types';
import {myShotPropsSchema} from './schema';

/**
 * Template for a one-off custom shot. Rules (see agent/04-custom-shots/CLAUDE.md):
 * - animate ONLY with useCurrentFrame() (no CSS animations, no useFrame in 3D)
 * - colours, type, spacing, motion from ../../tokens; text through ScreenText / ArabicWordReveal
 * - keep text inside SAFE.text; mark text containers with data-qa-text so QA can check them
 * - Hamoudi only through HamoudiActor
 */
export const MyShot: React.FC<CustomShotProps> = ({scene, props}) => {
	const p = myShotPropsSchema.parse(props);
	const frame = useCurrentFrame();
	const {durationInFrames} = useScene();
	return (
		<AbsoluteFill style={{opacity: interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0.999], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
			<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
				<ScreenText value={{...scene.screen, sub: p.title}} />
			</div>
			<HamoudiActor expression={scene.hamoudi.expression} placement="left" />
		</AbsoluteFill>
	);
};
