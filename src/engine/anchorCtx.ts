import {useMemo} from 'react';
import {useVideoConfig} from 'remotion';
import type {AnchorCtx, Scene} from '../schema';
import {useScene} from './SceneContext';

/**
 * Kept apart from Layers.tsx (which imports the library registry) so that the Hamoudi actor can read word
 * anchors without an import cycle through engine/kit.
 */
/** The anchor context of the current scene (real word timings when the voice exists). */
export const useAnchorCtx = (scene: Scene): AnchorCtx => {
	const {voice, voiceStartFrame, durationInFrames, script} = useScene();
	const {fps} = useVideoConfig();
	return useMemo(
		() => ({fps, durationInFrames, voiceStartFrame, voiceover: scene.voiceover, words: voice?.words ?? null, rate: scene.voiceRate ?? script.voice.rate}),
		[fps, durationInFrames, voiceStartFrame, scene.voiceover, scene.voiceRate, voice, script.voice.rate],
	);
};

