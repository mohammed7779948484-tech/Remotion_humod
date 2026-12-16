import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {Script} from '../../src/schema';
import type {SceneVoice, WordTiming} from '../../src/schema';
import {splitWords} from '../../src/schema';
import {VIDEO} from '../../src/brand/tokens';
import {run} from '../lib/exec';
import {buildDir, buildRel, CACHE, ensureDir} from '../lib/paths';
import {edge} from './edge';
import {elevenlabs} from './elevenlabs';
import {file} from './file';
import {piper} from './piper';
import {alignWords} from './align';
import {applyLexicon} from './lexicon';
import type {VoiceProvider} from './types';

export const PROVIDERS: Record<Exclude<Script['voice']['provider'], 'auto'>, VoiceProvider> = {piper, edge, elevenlabs, file};

/** `auto`: edge-tts (ar-YE-SalehNeural) if it can synthesize here (needs internet + WebSockets), else Piper offline. */
const resolveProvider = async (script: Script, log: (s: string) => void): Promise<{provider: VoiceProvider; note: string}> => {
	if (script.voice.provider !== 'auto') return {provider: PROVIDERS[script.voice.provider], note: ''};
	try {
		edge.check();
		const probe = path.join(ensureDir(path.join(CACHE, 'voice')), 'probe');
		await edge.synthesize({text: 'أبشر', rate: 1, episodeId: 'probe', sceneId: 'probe'}, probe);
		return {provider: edge, note: 'auto → edge'};
	} catch (e) {
		log(`  auto: edge-tts unavailable here (${(e as Error).message.split('\n')[0].slice(0, 120)}) → falling back to piper`);
		return {provider: piper, note: 'auto → piper (edge-tts unreachable)'};
	}
};

const SAMPLE_RATE = 16000;

/** Duration in seconds (ffprobe). */
export const probeDuration = (f: string) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

/** Mouth envelope: RMS per video frame, normalised to the clip's 95th percentile, gated for silence. */
const mouthEnvelope = (wav: string, fps: number): number[] => {
	const pcm = run('ffmpeg', ['-v', 'error', '-i', wav, '-ac', '1', '-ar', String(SAMPLE_RATE), '-f', 's16le', '-']);
	const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 2));
	const per = SAMPLE_RATE / fps;
	const rms: number[] = [];
	for (let i = 0; i < samples.length; i += per) {
		let s = 0;
		const end = Math.min(samples.length, Math.floor(i + per));
		for (let j = Math.floor(i); j < end; j++) s += (samples[j] / 32768) ** 2;
		rms.push(Math.sqrt(s / Math.max(1, end - Math.floor(i))));
	}
	const sorted = [...rms].sort((a, b) => a - b);
	const p95 = sorted[Math.floor(sorted.length * 0.95)] || 1;
	return rms.map((v) => {
		const n = Math.min(1, v / p95);
		return n < 0.12 ? 0 : Number(Math.min(1, (n - 0.12) / 0.75).toFixed(3));
	});
};

/** Word timings when the provider gives none: spread over the voiced span, weighted by word length. */
const estimateWords = (text: string, mouth: number[], fps: number): WordTiming[] => {
	const words = splitWords(text);
	const first = mouth.findIndex((v) => v > 0);
	let last = mouth.length - 1;
	while (last > 0 && mouth[last] === 0) last--;
	const startMs = (Math.max(0, first) / fps) * 1000;
	const endMs = ((last + 1) / fps) * 1000;
	const weights = words.map((w) => w.length + 2);
	const total = weights.reduce((a, b) => a + b, 0);
	let t = startMs;
	return words.map((w, i) => {
		const d = ((endMs - startMs) * weights[i]) / total;
		const out = {text: w, startMs: Math.round(t), endMs: Math.round(t + d)};
		t += d;
		return out;
	});
};

export type VoiceBuildResult = {voices: Record<string, SceneVoice | null>; provider: string; cached: number; generated: number; timing: string};

/**
 * Generate (or reuse from cache) the voice for every scene that has a voice-over, then normalise
 * loudness (-16 LUFS, broadcast-safe for Reels), measure duration, the mouth envelope and word timings.
 * Output: public/build/<episode>/vo/<sceneId>.wav (+ .json).
 */
export const buildVoices = async (script: Script, log: (s: string) => void): Promise<VoiceBuildResult> => {
	const {provider, note} = await resolveProvider(script, log);
	provider.check();
	const timingSources = new Set<string>();
	const fps = VIDEO.fps;
	const voDir = ensureDir(path.join(buildDir(script.meta.id), 'vo'));
	const cacheDir = ensureDir(path.join(CACHE, 'voice'));
	const voices: Record<string, SceneVoice | null> = {};
	let cached = 0;
	let generated = 0;
	for (const scene of script.scenes) {
		const text = scene.voiceover.trim();
		if (!text) {
			voices[scene.id] = null;
			continue;
		}
		const key = crypto
			.createHash('sha1')
			.update(JSON.stringify([provider.id, script.voice.voiceId ?? '', scene.voiceRate ?? script.voice.rate, text, provider.id === 'file' ? `${script.meta.id}/${scene.id}` : '']))
			.digest('hex')
			.slice(0, 16);
		const cachedWav = path.join(cacheDir, `${key}.wav`);
		const cachedMeta = path.join(cacheDir, `${key}.json`);
		let words: WordTiming[] | undefined;
		let timing = 'provider';
		if (fs.existsSync(cachedWav) && fs.existsSync(cachedMeta) && provider.id !== 'file') {
			const meta = JSON.parse(fs.readFileSync(cachedMeta, 'utf8')) as {words?: WordTiming[]; timing?: string};
			words = meta.words ?? undefined;
			timing = meta.timing ?? 'provider';
			cached++;
		} else {
			log(`  voice · ${scene.id}: ${provider.id} …`);
			const raw = await provider.synthesize({text, voiceId: script.voice.voiceId, rate: scene.voiceRate ?? script.voice.rate, episodeId: script.meta.id, sceneId: scene.id}, path.join(cacheDir, `${key}.raw`));
			// trim leading/trailing silence, normalise loudness, 48 kHz mono wav
			run('ffmpeg', [
				'-v', 'error', '-y', '-i', raw.file,
				'-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,loudnorm=I=-16:TP=-1.5:LRA=11',
				'-ar', '48000', '-ac', '1', cachedWav,
			]);
			words = raw.words;
			if (!words) {
				// align the script's words to the real audio with whisper.cpp (npm run setup:align)
				const aligned = await alignWords(cachedWav, text, cacheDir, provider.id === 'elevenlabs' || provider.id === 'file' ? (w) => w : applyLexicon).catch((e: Error) => {
					log(`  align · ${scene.id}: ${e.message.slice(0, 120)}`);
					return null;
				});
				if (aligned) {
					words = aligned;
					timing = 'whisper';
				} else timing = 'estimated';
			}
			fs.writeFileSync(cachedMeta, JSON.stringify({words: words ?? null, text, timing}));
			generated++;
		}
		const dest = path.join(voDir, `${scene.id}.wav`);
		fs.copyFileSync(cachedWav, dest);
		const durationSec = probeDuration(dest);
		const mouth = mouthEnvelope(dest, fps);
		timingSources.add(timing);
		voices[scene.id] = {src: buildRel(script.meta.id, 'vo', `${scene.id}.wav`), durationSec, words: words ?? estimateWords(text, mouth, fps), mouth};
		fs.writeFileSync(path.join(voDir, `${scene.id}.json`), JSON.stringify({text, durationSec, words: voices[scene.id]!.words}, null, 1));
	}
	return {voices, provider: `${provider.describe(script.voice.voiceId)}${note ? ` [${note}]` : ''}`, cached, generated, timing: [...timingSources].join(', ') || 'none'};
};
