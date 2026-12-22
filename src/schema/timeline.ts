import {z} from 'zod';
import {MOTION, VIDEO} from '../brand/tokens';
import {resolveTransition, SFX_IDS, TRANSITION_FRAMES, TRANSITION_SFX, type SfxId, type TransitionKind} from './cues';
import {CATEGORY_SFX} from './component';
import {componentMeta, resolveLayers, type AnchorCtx} from './layers';
import {MUSIC_BEATS} from '../templates/_registry/music-beats';
import {ScriptSchema, templateMeta, type Script} from './script';

/**
 * Timeline = a validated script + per-scene timing + voice data. This is the ONLY input of the
 * HamoudiVideo composition. The pipeline builds it from real audio; Studio builds an estimate
 * (no audio) so any script previews instantly.
 */
export const WordTimingSchema = z.object({text: z.string(), startMs: z.number(), endMs: z.number(), heard: z.number().min(0).max(1).optional().describe('Share of the word Whisper heard as written (voice QA)')});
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
	const synced = snapCutsToBeats(script, scenes, fps);
	const last = synced[synced.length - 1];
	return {fps, totalFrames: Math.max(1, last ? last.from + last.durationInFrames : cursor), scenes: synced, estimated};
};

/** Longest hold (s) added to a scene so the next cut lands on a beat: about half a beat at 85 bpm. */
export const BEAT_SNAP_MAX = 0.35;

/** The music bed's beat map, when it has a clear pulse and beat sync is on. */
export const beatMapFor = (script: Script) => {
	if (!script.sound.beatSync || script.sound.music === 'none') return null;
	const m = MUSIC_BEATS[script.sound.music];
	return m && m.confidence >= 0.3 && m.beats.length > 8 ? m : null;
};

/**
 * Cut and downbeat as one frame (Huashu Motion's rule, cli/lib/track.js cutAlignment, MIT): the visible cut of
 * every scene change (the middle of its transition) moves to the next beat of the music, by holding the scene
 * before it a little longer. Never shorter, never past BEAT_SNAP_MAX, never on a fixed-length scene or past the
 * hook's 1.5 s cap. Downbeats win when one is as close as a beat.
 */
export const snapCutsToBeats = (script: Script, scenes: TimedScene[], fps: number): TimedScene[] => {
	const map = beatMapFor(script);
	if (!map) return scenes;
	const start = script.sound.musicStartSec;
	const out = scenes.map((s) => ({...s}));
	const maxShift = Math.round(BEAT_SNAP_MAX * fps);
	for (let i = 0; i + 1 < out.length; i++) {
		const cur = out[i];
		const sc = script.scenes[i];
		if (sc.durationSec !== undefined) continue;
		const next = out[i + 1];
		const cutSec = (next.from + next.transitionInFrames / 2) / fps + start;
		const nextBeat = (list: readonly number[]) => list.find((b) => b >= cutSec - 1e-6);
		const b = nextBeat(map.beats);
		const d = nextBeat(map.downbeats);
		const target = d !== undefined && (d - cutSec) * fps <= maxShift ? d : b;
		if (target === undefined) continue;
		let shift = Math.round((target - cutSec) * fps);
		if (shift <= 0 || shift > maxShift) continue;
		if (sc.template === 'hook') shift = Math.min(shift, Math.max(0, Math.round(1.5 * fps) - cur.durationInFrames));
		if (shift <= 0) continue;
		cur.durationInFrames += shift;
		for (let j = i + 1; j < out.length; j++) out[j].from += shift;
	}
	return out;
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
		// layer 2: each library component brings its own sounds, timed from where its layer starts
		const ctx = anchorCtxFor(script, i, timeline);
		for (const {layer, props, from} of resolveLayers(scene.layers ?? [], ctx, scene.hamoudi, scene.template)) {
			if (layer.sfx === false) continue;
			if (typeof layer.sfx === 'string') {
				if ((SFX_IDS as readonly string[]).includes(layer.sfx)) out.push({frame: t.from + from, sfx: layer.sfx as SfxId, volume: 1});
				continue;
			}
			const cm = componentMeta(layer.use);
			// a component without sounds of its own gets its category's entrance sound
			const cues = cm?.sfx ? cm.sfx(props as never) : (CATEGORY_SFX[cm?.category ?? 'fx'] ?? []);
			for (const c of cues) {
				const frame = t.from + from + Math.round(c.at * timeline.fps);
				if (frame < t.from + t.durationInFrames) out.push({frame, sfx: c.sfx, volume: c.volume ?? 1});
			}
		}
	});
	return out.sort((a, b) => a.frame - b.frame);
};

/**
 * Music gain per frame: musicVolume, ducked to duckTo while a WORD is spoken.
 * Ported from Huashu Motion's duck() (cli/lib/sound.js, MIT): word spans with gaps under 0.3 s bridged,
 * the duck starts 60 ms before a word and holds 120 ms after it, 60 ms attack and 350 ms release.
 * Without word timings it falls back to the whole voice span.
 */
export const buildMusicGain = (script: Script, timeline: VideoProps['timeline']): number[] => {
	const {musicVolume, duckTo} = script.sound;
	const fps = timeline.fps;
	const target = new Float32Array(timeline.totalFrames).fill(musicVolume);
	timeline.scenes.forEach((t) => {
		if (!t.voice) return;
		const base = (t.from + t.voiceStartFrame) / fps;
		const spans: [number, number][] = [];
		const words = t.voice.words.length ? t.voice.words : [{text: '', startMs: 0, endMs: t.voice.durationSec * 1000}];
		for (const w of words) {
			const a = base + w.startMs / 1000;
			const b = base + w.endMs / 1000;
			const last = spans[spans.length - 1];
			if (last && a - last[1] < 0.3) last[1] = Math.max(last[1], b);
			else spans.push([a, b]);
		}
		for (const [a, b] of spans) for (let f = Math.max(0, Math.floor((a - 0.06) * fps)); f < Math.min(timeline.totalFrames, Math.ceil((b + 0.12) * fps)); f++) target[f] = duckTo;
	});
	const att = Math.exp(-1 / (0.06 * fps));
	const rel = Math.exp(-1 / (0.35 * fps));
	let g = target[0] ?? musicVolume;
	// fade the bed out over the last 1.5 s and in over the first 0.3 s (no hard music stop on the end card)
	// the fade starts on a bar line of the music (Huashu Motion's arrange: a track ends on a bar, not mid-phrase)
	let fadeOut = Math.round(1.5 * fps);
	const map = beatMapFor(script);
	if (map && map.downbeats.length) {
		const endSec = timeline.totalFrames / fps + script.sound.musicStartSec;
		const bar = [...map.downbeats].reverse().find((t) => t <= endSec - 1.5 && t >= endSec - 3.2);
		if (bar !== undefined) fadeOut = Math.round((endSec - bar) * fps);
	}
	const fadeIn = Math.round(0.3 * fps);
	return Array.from(target, (x, f) => {
		g = x + (g - x) * (x < g ? att : rel);
		const edge = Math.min(1, (f + 1) / fadeIn, (timeline.totalFrames - f) / fadeOut);
		return Number((g * Math.max(0, edge)).toFixed(4));
	});
};

/** Everything a layer anchor needs for scene `i` (real word timings when the voice exists, else an estimate). */
export const anchorCtxFor = (script: Script, i: number, timeline: VideoProps['timeline']): AnchorCtx => {
	const scene = script.scenes[i];
	const t = timeline.scenes[i];
	return {
		fps: timeline.fps,
		durationInFrames: t.durationInFrames,
		voiceStartFrame: t.voiceStartFrame,
		voiceover: scene.voiceover,
		words: t.voice?.words ?? null,
		rate: scene.voiceRate ?? script.voice.rate,
	};
};
