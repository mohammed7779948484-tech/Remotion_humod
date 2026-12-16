import React from 'react';
import {HamoudiActor, type HamoudiActorProps} from '../character/HamoudiActor';
import type {Stage} from '../hamoudi';
import type {Scene} from '../schema/script';
import {useScene} from '../video/SceneContext';

/**
 * Hamoudi as cued by the script for this scene: merges the scene cue with the script defaults
 * (stage, skills, signature item). Templates pass layout overrides only.
 */
export const CuedHamoudi: React.FC<{scene: Scene} & Partial<HamoudiActorProps>> = ({scene, ...overrides}) => {
	const {script, sceneIndex} = useScene();
	const cue = scene.hamoudi;
	if (cue.placement === 'hidden' && overrides.placement === undefined) return null;
	return (
		<HamoudiActor
			expression={cue.expression}
			action={cue.action}
			stage={(cue.stage ?? script.hamoudi.stage) as Stage}
			skills={script.hamoudi.skills as HamoudiActorProps['skills']}
			signatureItem={script.hamoudi.signatureItem}
			talk={cue.talk}
			size={cue.size}
			placement={cue.placement === 'hidden' ? 'left' : cue.placement}
			seed={sceneIndex + 1}
			{...overrides}
		/>
	);
};

/** True when the previous scene used the same template (e.g. consecutive walkthrough steps). */
export const usePrevTemplate = () => {
	const {script, sceneIndex} = useScene();
	return sceneIndex > 0 ? script.scenes[sceneIndex - 1].template : null;
};
