import React, {useMemo} from 'react';
import {HamoudiActor, type HamoudiActorProps, type HamoudiBeat, type SkillId, type Stage} from '../character';
import {Depth} from '../primitives';
import {resolveLayers, type Layer, type Scene} from '../schema';
import {useAnchorCtx} from './anchorCtx';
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
	const ctx = useAnchorCtx(scene);
	const cue = scene.hamoudi;
	// layer 2 on Hamoudi: hamoudi-gesture / hamoudi-react layers become pose beats on their words
	const beats = useMemo<HamoudiBeat[]>(
		() =>
			resolveLayers((scene.layers ?? []) as Layer[], ctx, cue, scene.template).flatMap(({layer, props, from, durationInFrames}): HamoudiBeat[] => {
				if (layer.use === 'hamoudi-gesture') {
					const p = props as {gesture: Extract<HamoudiBeat, {kind: 'gesture'}>['gesture']; intensity: number; toward: Extract<HamoudiBeat, {kind: 'gesture'}>['toward']};
					return [{kind: 'gesture', from, dur: durationInFrames, gesture: p.gesture, intensity: p.intensity, toward: p.toward}];
				}
				if (layer.use === 'hamoudi-react') {
					const p = props as {expression: Extract<HamoudiBeat, {kind: 'expression'}>['expression']; keep: boolean};
					return [{kind: 'expression', from, dur: durationInFrames, expression: p.expression, keep: p.keep}];
				}
				return [];
			}),
		[scene.layers, ctx, cue, scene.template],
	);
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
				beats={beats}
				living={script.hamoudi.living}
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
