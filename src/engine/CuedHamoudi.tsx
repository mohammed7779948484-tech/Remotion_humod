import React from 'react';
import {HamoudiActor, type HamoudiActorProps, type SkillId, type Stage} from '../character';
import {Depth} from '../primitives';
import type {Scene} from '../schema';
import {useScene} from './SceneContext';
import {useMouthOpen} from './useMouth';

/**
 * Hamoudi as cued by the script for this scene: merges the scene cue with the script defaults
 * (stage, skills, signature item) and drives the mouth from the scene's voice. Templates pass
 * layout overrides only. Sits on a slightly nearer parallax plane than the content (z 1.25).
 */
export const CuedHamoudi: React.FC<{scene: Scene; depth?: number} & Partial<HamoudiActorProps> & {talk?: boolean}> = ({scene, depth = 1.25, talk, ...overrides}) => {
	const {script, sceneIndex, quality} = useScene();
	const mouth = useMouthOpen();
	const cue = scene.hamoudi;
	if (cue.placement === 'hidden' && overrides.placement === undefined) return null;
	return (
		<Depth z={depth}>
			<HamoudiActor
				expression={cue.expression}
				action={cue.action}
				stage={(cue.stage ?? script.hamoudi.stage) as Stage}
				skills={script.hamoudi.skills as SkillId[]}
				signatureItem={script.hamoudi.signatureItem}
				mouthOpen={(talk ?? cue.talk) ? mouth : 0}
				size={cue.size}
				placement={cue.placement === 'hidden' ? 'left' : cue.placement}
				seed={sceneIndex + 1}
				fast={quality === 'draft'}
				{...overrides}
			/>
		</Depth>
	);
};

/** The previous / next scene's template (for continuity, e.g. consecutive walkthrough steps). */
export const useNeighbours = () => {
	const {script, sceneIndex} = useScene();
	return {prev: sceneIndex > 0 ? script.scenes[sceneIndex - 1].template : null, next: script.scenes[sceneIndex + 1]?.template ?? null};
};
