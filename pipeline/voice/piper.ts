import fs from 'node:fs';
import path from 'node:path';
import {run} from '../lib/exec';
import {CACHE, ROOT} from '../lib/paths';
import {applyLexicon} from './lexicon';
import type {VoiceProvider} from './types';

/**
 * Piper (MIT, offline). Default voice ar_JO-kareem-medium: a PLACEHOLDER (Jordanian accent, no
 * diacritics model). Installed by `npm run setup:voice` into .venv-voice and .cache/voices.
 */
const DEFAULT = 'ar_JO-kareem-medium';
const BIN = path.join(ROOT, '.venv-voice', 'bin', 'piper');
const model = (id: string) => path.join(CACHE, 'voices', `${id}.onnx`);

export const piper: VoiceProvider = {
	id: 'piper',
	describe: (v) => `piper ${v ?? DEFAULT} (offline placeholder voice)`,
	check: () => {
		if (!fs.existsSync(BIN)) throw new Error('Piper is not installed. Run: npm run setup:voice');
		if (!fs.existsSync(model(DEFAULT))) throw new Error(`Piper voice missing (${model(DEFAULT)}). Run: npm run setup:voice`);
	},
	synthesize: async (req, outBase) => {
		const id = req.voiceId ?? DEFAULT;
		const out = `${outBase}.wav`;
		// length_scale < 1 = faster speech
		run(BIN, ['-m', model(id), '-f', out, '--length-scale', String(1 / req.rate), '--sentence-silence', '0.15'], {input: applyLexicon(req.text)});
		return {file: out};
	},
};
