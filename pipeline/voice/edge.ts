import fs from 'node:fs';
import path from 'node:path';
import {run} from '../lib/exec';
import {ROOT} from '../lib/paths';
import type {WordTiming} from '../../src/schema/timeline';
import {applyLexicon} from './lexicon';
import type {VoiceProvider} from './types';

/**
 * edge-tts (MIT client) → Microsoft neural voice ar-YE-SalehNeural (Yemeni, male). Temporary voice
 * only: it uses Microsoft's Edge read-aloud endpoint unofficially and needs internet + WebSockets.
 * Gives real word timings. Installed by `npm run setup:voice`.
 */
const DEFAULT = 'ar-YE-SalehNeural';
const BIN = path.join(ROOT, '.venv-voice', 'bin', 'edge-tts');

const toMs = (t: string) => {
	const [h, m, rest] = t.split(':');
	const [s, ms] = rest.split(/[,.]/);
	return ((Number(h) * 60 + Number(m)) * 60 + Number(s)) * 1000 + Number(ms);
};

export const edge: VoiceProvider = {
	id: 'edge',
	describe: (v) => `edge-tts ${v ?? DEFAULT} (temporary neural voice, online)`,
	check: () => {
		if (!fs.existsSync(BIN)) throw new Error('edge-tts is not installed. Run: npm run setup:voice');
	},
	synthesize: async (req, outBase) => {
		const out = `${outBase}.mp3`;
		const srt = `${outBase}.srt`;
		const pct = Math.round((req.rate - 1) * 100);
		run(BIN, ['--voice', req.voiceId ?? DEFAULT, `--rate=${pct >= 0 ? '+' : ''}${pct}%`, '--text', applyLexicon(req.text), '--write-media', out, '--write-subtitles', srt], {
			env: {...process.env, SSL_CERT_FILE: process.env.SSL_CERT_FILE ?? '/etc/ssl/certs/ca-certificates.crt'},
		});
		// edge-tts writes one SRT cue per word boundary
		const words: WordTiming[] = [];
		const blocks = fs.readFileSync(srt, 'utf8').trim().split(/\r?\n\r?\n/);
		for (const b of blocks) {
			const lines = b.split(/\r?\n/);
			const m = lines[1]?.match(/(\S+)\s+-->\s+(\S+)/);
			if (m) words.push({text: lines.slice(2).join(' ').trim(), startMs: toMs(m[1]), endMs: toMs(m[2])});
		}
		return {file: out, words: words.length ? words : undefined};
	},
};
