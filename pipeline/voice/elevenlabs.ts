import fs from 'node:fs';
import type {WordTiming} from '../../src/schema/timeline';
import type {VoiceProvider} from './types';

/**
 * ElevenLabs: for Mohammed's CLONED voice (the channel's only voice, unfiltered). Set
 * ELEVENLABS_API_KEY and put the clone's voice id in the script (voice.voiceId) or ELEVENLABS_VOICE_ID.
 * Uses /with-timestamps to get character timings → word timings for captions.
 * No lexicon: the clone reads Latin tool names itself.
 */
export const elevenlabs: VoiceProvider = {
	id: 'elevenlabs',
	describe: (v) => `ElevenLabs voice ${v ?? process.env.ELEVENLABS_VOICE_ID ?? '(unset)'} (Mohammed's cloned voice)`,
	check: () => {
		if (!process.env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY is not set');
	},
	synthesize: async (req, outBase) => {
		const voiceId = req.voiceId ?? process.env.ELEVENLABS_VOICE_ID;
		if (!voiceId) throw new Error('No ElevenLabs voice id (script voice.voiceId or ELEVENLABS_VOICE_ID)');
		const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`, {
			method: 'POST',
			headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY!, 'Content-Type': 'application/json'},
			body: JSON.stringify({text: req.text, model_id: process.env.ELEVENLABS_MODEL ?? 'eleven_multilingual_v2', voice_settings: {stability: 0.5, similarity_boost: 0.8, speed: req.rate}}),
		});
		if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
		const data = (await res.json()) as {audio_base64: string; alignment?: {characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[]}};
		const out = `${outBase}.mp3`;
		fs.writeFileSync(out, Buffer.from(data.audio_base64, 'base64'));
		const words: WordTiming[] = [];
		const a = data.alignment;
		if (a) {
			let cur = '';
			let start = 0;
			a.characters.forEach((c, i) => {
				if (/\s/.test(c)) {
					if (cur) words.push({text: cur, startMs: start * 1000, endMs: a.character_end_times_seconds[i - 1] * 1000});
					cur = '';
				} else {
					if (!cur) start = a.character_start_times_seconds[i];
					cur += c;
				}
			});
			if (cur) words.push({text: cur, startMs: start * 1000, endMs: a.character_end_times_seconds[a.characters.length - 1] * 1000});
		}
		return {file: out, words: words.length ? words : undefined};
	},
};
