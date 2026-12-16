import {z} from 'zod';
import {MOTION, VIDEO} from '../brand/tokens';
import {resolveTransition, TRANSITION_FRAMES, TRANSITION_SFX, type SfxId, type TransitionKind} from './cues';
import {ScriptSchema, templateMeta, type Script} from './script';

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
	/** Resolved entry transition (auto → concrete). */
	transition: z.string(),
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
	/** draft = fast preview render (no bloom on Hamoudi, lighter effects); final = full quality. */
	quality: z.enum(['final', 'draft']).default('final'),
	/** Render only the audio tree (voices + music + sfx): used by the chunked renderer's audio pass. */
	audioOnly: z.boolean().default(false),
});
export type VideoProps = z.output<typeof VideoPropsSchema>;

/** Rough Arabic speaking time without audio: ~1.75 words per second (calibrated on the sample voices). */
export const estimateSpeechSec = (text: string, rate = 1) => {
	const words = text.trim().split(/\s+/).filter(Boolean).length;
	return words === 0 ? 0 : words / 1.75 / rate + 0.3;
};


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
	let cursor = 0;
	let estimated = false;
	const scenes: TimedScene[] = script.scenes.map((scene, i) => {
		const voice = voices[scene.id] ?? null;
		const hasText = scene.voiceover.trim().length > 0;
		if (hasText && !voice) estimated = true;
		const speechSec = voice ? voice.durationSec : hasText ? estimateSpeechSec(scene.voiceover, scene.voiceRate ?? script.voice.rate) : 0;
		const meta = templateMeta(scene.template);
		const extra = meta?.extraSec ? meta.extraSec(scene.props as never) : 0;
		// the hook cuts fast: shorter tail (still longer than a transition)
		const isHook = scene.template === 'hook';
		// the hook cuts fast: voice starts on frame 0 and the scene ends right after it (hard cap 1.5 s)
		const padBefore = isHook ? 0 : MOTION.voicePadBefore;
		const padAfter = isHook ? 0.12 : MOTION.voicePadAfter;
		const auto = (speechSec > 0 ? padBefore + speechSec + padAfter : 0) + extra;
		const sec = scene.durationSec ?? Math.max(auto, meta?.minSec ?? 1);
		const durationInFrames = Math.max(1, Math.round(sec * fps));
		const transition: TransitionKind = resolveTransition(scene.transition, scene.template, i === 0 ? null : script.scenes[i - 1].template);
		const transitionInFrames = TRANSITION_FRAMES[transition];
		const from = cursor - transitionInFrames;
		cursor = from + durationInFrames;
		return {id: scene.id, from, durationInFrames, transitionInFrames, transition, voiceStartFrame: hasText ? Math.round(padBefore * fps) : 0, voice};
	});
	return {fps, totalFrames: Math.max(1, cursor), scenes, estimated};
};

/** Parse a raw script and estimate its timeline (Studio, tests). */
export const propsFromScript = (raw: unknown, voices: Record<string, SceneVoice | null> = {}, qa = false): VideoProps => {
	const script = ScriptSchema.parse(raw);
	return {script, timeline: buildTimeline(script, voices), qa, quality: 'final', audioOnly: false};
};

/** Every sound-effect cue of the video, in absolute frames: transitions + template cues (taps, pops, dings). */
export const buildSoundCues = (script: Script, timeline: VideoProps['timeline']): {frame: number; sfx: SfxId; volume: number}[] => {
	if (!script.sound.sfx) return [];
	const out: {frame: number; sfx: SfxId; volume: number}[] = [];
	script.scenes.forEach((scene, i) => {
		const t = timeline.scenes[i];
		if (!scene.sfx) return;
		const tr = TRANSITION_SFX[t.transition as TransitionKind];
		if (tr && t.transitionInFrames > 0) out.push({frame: Math.max(0, t.from - 2), sfx: tr, volume: 0.7});
		const meta = templateMeta(scene.template);
		for (const c of meta?.sfx?.(scene.props as never) ?? []) {
			const frame = t.from + Math.round(c.at * timeline.fps);
			if (frame < t.from + t.durationInFrames) out.push({frame, sfx: c.sfx, volume: c.volume ?? 1});
		}
	});
	return out.sort((a, b) => a.frame - b.frame);
};

/** Music gain per frame: musicVolume, ducked to duckTo while any voice plays (6-frame ramps). */
export const buildMusicGain = (script: Script, timeline: VideoProps['timeline']): number[] => {
	const {musicVolume, duckTo} = script.sound;
	const speaking = new Uint8Array(timeline.totalFrames);
	timeline.scenes.forEach((t) => {
		if (!t.voice) return;
		const a = t.from + t.voiceStartFrame;
		const b = Math.min(timeline.totalFrames, a + Math.ceil(t.voice.durationSec * timeline.fps));
		for (let f = Math.max(0, a); f < b; f++) speaking[f] = 1;
	});
	const ramp = 6;
	return Array.from({length: timeline.totalFrames}, (_, f) => {
		let near = 0;
		for (let d = -ramp; d <= ramp; d++) if (speaking[f + d]) near = Math.max(near, 1 - Math.abs(d) / (ramp + 1));
		return Number((musicVolume + (duckTo - musicVolume) * near).toFixed(4));
	});
};
