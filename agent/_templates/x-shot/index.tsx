import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, SAFE} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, ScreenText} from '../../primitives';
import schema from './schema';

/**
 * Rules (agent/04-custom-shots): animate only from useCurrentFrame(); values from brand; text through
 * ScreenText / KineticText; data-qa-text on text containers, data-qa-box on big visuals; Hamoudi via CuedHamoudi.
 */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		return (
			<AbsoluteFill>
				<Depth z={0.9}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left, opacity: ease(frame, 0, 8)}}>
						<ScreenText value={{...scene.screen, sub: scene.props.title}} motion="pop" />
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'drift'},
);
