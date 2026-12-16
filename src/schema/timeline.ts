import {z} from 'zod';
import {MOTION, VIDEO} from '../tokens';
import {ScriptSchema, type Script} from './script';

/**
 * Timeline = a validated script + per-scene timing + voice data. This is the ONLY input of the
 * HamoudiVideo composition. The pipeline builds it from real audio; Studio builds an estimate
 * (no audio) so any script previews instantly.
 */
export const WordTimingSchema = z.object({text: z.string(), startMs: z.number(), endMs: z.number()});
export type WordTiming = z.infer<typeof WordTimingSchema>;

export const SceneVoiceSchema = z.object({
	/** Path under public/ */
	src: z.string(),
	durationSec: z.number(),
	/** Word timings relative to the audio start. */
	words: z.array(WordTimingSchema),
	/** Mouth openness 0..1 per video frame of the audio (lip sync). */
	mouth: z.array(z.number()),
});
export type SceneVoice = z.infer<typeof SceneVoiceSchema>;

export const TimedSceneSchema = z.object({
	id: z.string(),
	/** Frame where the scene starts in the final video (after transition overlaps). */
	from: z.number().int(),
	durationInFrames: z.number().int().positive(),
	/** Frames this scene overlaps the previous one (its entry transition). */
	transitionInFrames: z.number().int().min(0),
	/** Frame (inside the scene) where the voice starts. */
	voiceStartFrame: z.number().int().min(0),
	voice: SceneVoiceSchema.nullable(),
});
export type TimedScene = z.infer<typeof TimedSceneSchema>;

export const VideoPropsSchema = z.object({
	script: ScriptSchema,
	timeline: z.object({
		fps: z.number(),
		totalFrames: z.number().int().positive(),
		scenes: z.array(TimedSceneSchema),
		/** true when durations are estimated from text (Studio preview without audio). */
		estimated: z.boolean(),
	}),
	/** QA mode: probes report layout problems through the browser console. */
	qa: z.boolean().default(false),
});
export type VideoProps = z.output<typeof VideoPropsSchema>;

/** Rough Arabic speaking time without audio: ~2.6 words per second. */
export const estimateSpeechSec = (text: string, rate = 1) => {
	const words = text.trim().split(/\s+/).filter(Boolean).length;
	return words === 0 ? 0 : (words / 2.6) / rate + 0.2;
};

const MIN_SCENE_SEC: Record<string, number> = {hook: 1, request: 2.2, walkthrough: 2, proof: 1.6, outro: 2.5, custom: 0.5};

/**
 * Build the timeline. `voices[sceneId]` comes from the voice pipeline; when missing, durations are
 * estimated from the text. Rules:
 * - fixed `durationSec` wins (QA checks the voice still fits);
 * - otherwise voice length + padding, never below the template minimum;
 * - proof scenes add their hold time after the voice;
 * - a transition overlaps the previous scene by MOTION.transitionFrames (smaller than the voice tail padding).
 */
export const buildTimeline = (script: Script, voices: Record<string, SceneVoice | null> = {}): VideoProps['timeline'] => {
	const fps = VIDEO.fps;
	const padBefore = Math.round(MOTION.voicePadBefore * fps);
	let cursor = 0;
	let estimated = false;
	const scenes: TimedScene[] = script.scenes.map((scene, i) => {
		const voice = voices[scene.id] ?? null;
		const hasText = scene.voiceover.trim().length > 0;
		if (hasText && !voice) estimated = true;
		const speechSec = voice ? voice.durationSec : hasText ? estimateSpeechSec(scene.voiceover, script.voice.rate) : 0;
		const extra = scene.template === 'proof' ? scene.props.holdSec : 0;
		// the hook cuts fast: shorter tail (still longer than a transition)
		const padAfter = scene.template === 'hook' ? MOTION.transitionFrames / fps + 0.05 : MOTION.voicePadAfter;
		const auto = (speechSec > 0 ? MOTION.voicePadBefore + speechSec + padAfter : 0) + extra;
		const sec = scene.durationSec ?? Math.max(auto, MIN_SCENE_SEC[scene.template] ?? 1);
		const durationInFrames = Math.max(1, Math.round(sec * fps));
		const transitionInFrames = i === 0 || scene.transition === 'none' ? 0 : MOTION.transitionFrames;
		const from = cursor - transitionInFrames;
		cursor = from + durationInFrames;
		return {id: scene.id, from, durationInFrames, transitionInFrames, voiceStartFrame: hasText ? padBefore : 0, voice};
	});
	return {fps, totalFrames: Math.max(1, cursor), scenes, estimated};
};

/** Parse a raw script and estimate its timeline (Studio, tests). */
export const propsFromScript = (raw: unknown, voices: Record<string, SceneVoice | null> = {}, qa = false): VideoProps => {
	const script = ScriptSchema.parse(raw);
	return {script, timeline: buildTimeline(script, voices), qa};
};
