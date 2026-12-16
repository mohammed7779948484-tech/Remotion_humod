import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONT_FAMILY} from '../brand';
import {Camera} from '../primitives';
import type {Scene} from '../schema';
import {TEMPLATE_COMPONENTS} from '../templates/_registry/components';
import {useSceneOptional} from './SceneContext';
import type {TemplateDef} from './template';

/** template id → registered component, inside the scene camera. */
export const SceneRenderer: React.FC<{scene: Scene}> = ({scene}) => {
	const qa = useSceneOptional()?.qa ?? false;
	const def = (TEMPLATE_COMPONENTS as Record<string, TemplateDef>)[scene.template];
	if (!def) {
		return (
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', color: COLORS.fail, fontFamily: FONT_FAMILY, fontSize: 44, padding: 80, textAlign: 'center'}}>
				template «{scene.template}» is not registered (run npm run gen)
			</AbsoluteFill>
		);
	}
	const Component = def.Component as React.FC<{scene: Scene}>;
	return (
		// QA measures the designed layout: the camera (≤ 6 % push / drift) is held still in QA mode
		<Camera move={qa ? 'still' : scene.camera === 'auto' ? def.camera : scene.camera}>
			<Component scene={scene} />
		</Camera>
	);
};
