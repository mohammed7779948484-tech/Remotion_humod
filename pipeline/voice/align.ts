import fs from 'node:fs';
import path from 'node:path';
import {transcribe, toCaptions} from '@remotion/install-whisper-cpp';
import type {WordTiming} from '../../src/schema';
import {splitWords} from '../../src/schema';
import {run} from '../lib/exec';
import {WHISPER_DIR, WHISPER_MODEL, WHISPER_VERSION} from '../setup-align';

/** Arabic-aware normalisation for matching: no diacritics/tatweel, unify alef/yaa/taa marbuta/hamza, no punctuation. */
export const normalizeAr = (s: string) =>
	s
		.replace(/[ً-ٰٟـ]/g, '')
		.replace(/[إأآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.replace(/[ؤئ]/g, 'ء')
		.replace(/[^\p{L}\p{N}]/gu, '')
		.toLowerCase();

export const alignAvailable = () => fs.existsSync(path.join(WHISPER_DIR, `ggml-${WHISPER_MODEL}.bin`)) && (fs.existsSync(path.join(WHISPER_DIR, 'main')) || fs.existsSync(path.join(WHISPER_DIR, 'build', 'bin', 'whisper-cli')));

/**
 * Align the SCRIPT's words to the audio: whisper.cpp gives timed tokens (its own spelling), then a
 * character-level DP maps every script character onto the transcript characters, and each script word
 * takes the time span of the transcript characters it matched. Robust to Whisper's spelling of
 * dialect, and the words on screen stay exactly the script's.
 */
export const alignWords = async (audioFile: string, scriptText: string, tmpDir: string, spoken: (word: string) => string = (w) => w): Promise<WordTiming[] | null> => {
	if (!alignAvailable()) return null;
	const wav16 = path.join(tmpDir, `${path.basename(audioFile)}.16k.wav`);
	run('ffmpeg', ['-v', 'error', '-y', '-i', audioFile, '-ar', '16000', '-ac', '1', wav16]);
	const out = await transcribe({inputPath: wav16, whisperPath: WHISPER_DIR, whisperCppVersion: WHISPER_VERSION, model: WHISPER_MODEL, tokenLevelTimestamps: true, language: 'ar', printOutput: false});
	const {captions} = toCaptions({whisperCppOutput: out});
	// transcript characters with times
	const tChars: {c: string; start: number; end: number}[] = [];
	for (const cap of captions) {
		const chars = [...normalizeAr(cap.text)];
		chars.forEach((c, k) => {
			const span = (cap.endMs - cap.startMs) / Math.max(1, chars.length);
			tChars.push({c, start: cap.startMs + k * span, end: cap.startMs + (k + 1) * span});
		});
	}
	const words = splitWords(scriptText);
	const sChars: {c: string; w: number}[] = [];
	// match on how each word is SPOKEN (lexicon: «ChatGPT» → «تشات جي بي تي»), keep the script spelling
	words.forEach((w, wi) => [...normalizeAr(spoken(w))].forEach((c) => sChars.push({c, w: wi})));
	if (tChars.length === 0 || sChars.length === 0) return null;
	// edit-distance DP (substitution cost 1, gaps cost 1) with backtrace → script char → transcript char
	const n = sChars.length;
	const m = tChars.length;
	const D = Array.from({length: n + 1}, () => new Float32Array(m + 1));
	for (let i = 0; i <= n; i++) D[i][0] = i;
	for (let j = 0; j <= m; j++) D[0][j] = j;
	for (let i = 1; i <= n; i++)
		for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (sChars[i - 1].c === tChars[j - 1].c ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1);
	const map = new Array<number>(n).fill(-1);
	let i = n;
	let j = m;
	while (i > 0 && j > 0) {
		if (D[i][j] === D[i - 1][j - 1] + (sChars[i - 1].c === tChars[j - 1].c ? 0 : 1)) {
			map[i - 1] = j - 1;
			i--;
			j--;
		} else if (D[i][j] === D[i - 1][j] + 1) i--;
		else j--;
	}
	const result: WordTiming[] = words.map((w, wi) => {
		const mine = sChars.map((s, k) => (s.w === wi ? k : -1)).filter((k) => k >= 0);
		const idx = mine.map((k) => map[k]).filter((x) => x >= 0);
		// how much of the word Whisper actually heard as written: share of its letters matched to the same letter
		// (Explainroo's "heard" check, src/qa.js, MIT: a word the voice said wrong or skipped scores low)
		const heard = mine.length ? Number((mine.filter((k) => map[k] >= 0 && tChars[map[k]].c === sChars[k].c).length / mine.length).toFixed(2)) : 0;
		return idx.length ? {text: w, startMs: Math.round(tChars[Math.min(...idx)].start), endMs: Math.round(tChars[Math.max(...idx)].end), heard} : {text: w, startMs: -1, endMs: -1, heard};
	});
	// fill unmatched words by interpolation between neighbours
	result.forEach((r, k) => {
		if (r.startMs >= 0) return;
		const prev = result.slice(0, k).reverse().find((x) => x.startMs >= 0);
		const next = result.slice(k + 1).find((x) => x.startMs >= 0);
		r.startMs = prev ? prev.endMs : 0;
		r.endMs = next ? next.startMs : r.startMs + 250;
	});
	return result;
};
