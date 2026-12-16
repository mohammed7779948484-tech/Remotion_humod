import {useCurrentFrame} from 'remotion';
import {useSceneOptional} from '../video/SceneContext';

/**
 * Mouth openness 0..1 for the current frame, from the scene's voice envelope (computed by the
 * pipeline from the real audio: RMS per video frame, normalised). Works for every voice provider,
 * so a cloned voice later drives the mouth with no code change.
 */
export const useMouthOpen = (gain = 1.15): number => {
	const frame = useCurrentFrame();
	const scene = useSceneOptional();
	if (!scene?.voice) return 0;
	const i = frame - scene.voiceStartFrame;
	const env = scene.voice.mouth;
	if (i < 0 || i >= env.length) return 0;
	// light smoothing over 3 frames so the mouth does not flicker
	const a = env[Math.max(0, i - 1)] ?? 0;
	const b = env[i] ?? 0;
	const c = env[Math.min(env.length - 1, i + 1)] ?? 0;
	return Math.min(1, ((a + 2 * b + c) / 4) * gain);
};
