import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONT_FAMILY} from '../brand';
import {Camera} from '../primitives';
import type {Scene} from '../schema';
import {TEMPLATE_COMPONENTS} from '../templates/_registry/components';
import {planCamera} from './director';
import {directorItems, Layers, useAnchorCtx} from './Layers';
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
	return <Staged scene={scene} def={def} qa={qa} />;
};

const Staged: React.FC<{scene: Scene; def: TemplateDef; qa: boolean}> = ({scene, def, qa}) => {
	const Component = def.Component as React.FC<{scene: Scene}>;
	const ctx = useAnchorCtx(scene);
	const move = scene.camera === 'auto' ? def.camera : scene.camera;
	const focus = React.useMemo(() => {
		const items = directorItems(scene.layers ?? [], ctx, scene.hamoudi, scene.template);
		// explicit camera layers always; automatic push-ins only with camera: 'director'
		return planCamera(move === 'director' ? items : items.filter((i) => i.forced), ctx.durationInFrames, ctx.fps);
	}, [scene.layers, scene.hamoudi, scene.template, ctx, move]);
	return (
		<>
			{/* QA measures the designed layout: the camera (≤ 6 % push / drift) is held still in QA mode */}
			<Camera move={qa ? 'still' : move} focus={qa ? undefined : focus}>
				<Component scene={scene} />
				<Layers scene={scene} plane="world" />
			</Camera>
			<Layers scene={scene} plane="screen" />
		</>
	);
};
