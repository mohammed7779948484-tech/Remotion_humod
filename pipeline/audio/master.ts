/**
 * Final audio master: the whole mix (voice + music + SFX) measured and brought to the delivery target.
 *
 * `loudness` (ITU-R BS.1770-4: K-weighting, 400 ms blocks, 75 % overlap, absolute and relative gates) and
 * `limit` (4 ms look-ahead peak limiter, ~80 ms recovery) are ported from Huashu Motion cli/lib/sound.js
 * (MIT, © 2026 Huashu). Here they run once on the rendered mix: gain to −14 LUFS (the Reels/TikTok/Shorts
 * normalisation level), then the limiter holds peaks under −1 dBFS so the platform does not clip it.
 */
import fs from 'node:fs';
import {run} from '../lib/exec';

const RATE = 48000;
const N = (sec: number) => Math.max(1, Math.round(sec * RATE));
const undb = (d: number) => Math.pow(10, d / 20);

/** Integrated loudness, ITU-R BS.1770-4, 48 kHz (Huashu Motion `loudness`). */
export const loudness = (L: Float32Array, R: Float32Array | null) => {
	const st = (x: Float32Array, b: number[], a: number[]) => {
		const o = new Float32Array(x.length);
		let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
		for (let i = 0; i < x.length; i++) {
			const y = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
			x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y;
		}
		return o;
	};
	const kw = (x: Float32Array) => st(st(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]), [1, -2, 1], [1, -1.99004745483398, 0.99007225036621]);
	const chans = [kw(L), ...(R ? [kw(R)] : [])];
	const size = Math.round(0.4 * RATE), hop = Math.round(0.1 * RATE), blocks: number[] = [];
	for (let s = 0; s + size <= chans[0].length; s += hop) {
		let z = 0;
		for (const c of chans) {
			let acc = 0;
			for (let i = s; i < s + size; i++) acc += c[i] * c[i];
			z += acc / size;
		}
		blocks.push(z);
	}
	const lk = (z: number) => -0.691 + 10 * Math.log10(Math.max(z, 1e-12));
	const abs = blocks.filter((z) => lk(z) > -70);
	if (!abs.length) return -Infinity;
	const rel = lk(abs.reduce((a, b) => a + b, 0) / abs.length) - 10;
	const gated = abs.filter((z) => lk(z) > rel);
	return lk(gated.reduce((a, b) => a + b, 0) / gated.length);
};

/** Look-ahead peak limiter (Huashu Motion `limit`), in place. */
export const limit = (L: Float32Array, R: Float32Array, ceiling: number) => {
	const la = N(0.004), rel = Math.exp(-1 / (0.08 * RATE)), n = L.length;
	const need = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		const p = Math.max(Math.abs(L[i]), Math.abs(R[i]));
		need[i] = p > ceiling ? ceiling / p : 1;
	}
	const minAhead = new Float32Array(n);
	const dq: number[] = [];
	let head = 0;
	for (let i = n - 1; i >= 0; i--) {
		while (dq.length > head && need[dq[dq.length - 1]] >= need[i]) dq.pop();
		dq.push(i);
		while (dq[head] > i + la) head++;
		minAhead[i] = need[dq[head]];
	}
	let g = 1;
	for (let i = 0; i < n; i++) {
		g = Math.min(minAhead[i], 1 - (1 - g) * rel);
		L[i] *= g;
		R[i] *= g;
	}
};

const decode = (file: string) => {
	const raw = run('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-acodec', 'pcm_f32le', '-ac', '2', '-ar', String(RATE), '-']);
	const all = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
	const n = all.length / 2;
	const L = new Float32Array(n), R = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		L[i] = all[2 * i];
		R[i] = all[2 * i + 1];
	}
	return {L, R};
};

/** Masters `input` into `output` (AAC 192k). Returns what it measured and did. */
export const masterAudio = (input: string, output: string, opts: {targetLufs?: number; ceilingDb?: number} = {}) => {
	const target = opts.targetLufs ?? -14;
	const ceiling = undb(opts.ceilingDb ?? -1);
	const {L, R} = decode(input);
	const before = loudness(L, R);
	if (!Number.isFinite(before)) {
		fs.copyFileSync(input, output);
		return {before, after: before, gainDb: 0};
	}
	const gainDb = Math.max(-12, Math.min(12, target - before));
	const g = undb(gainDb);
	for (let i = 0; i < L.length; i++) {
		L[i] *= g;
		R[i] *= g;
	}
	limit(L, R, ceiling);
	const after = loudness(L, R);
	const inter = new Float32Array(L.length * 2);
	for (let i = 0; i < L.length; i++) {
		inter[2 * i] = L[i];
		inter[2 * i + 1] = R[i];
	}
	run('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-', '-c:a', 'aac', '-b:a', '192k', output], {input: Buffer.from(inter.buffer)});
	return {before, after, gainDb};
};
