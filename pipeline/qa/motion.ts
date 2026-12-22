/**
 * Motion QA on the rendered MP4: reads the decoded video (12 fps, 320 px wide, grey, the bottom platform-UI band
 * masked) and reports what makes a short feel like a slideshow or look broken.
 *
 * - Slideshow gate, from Huashu Art Motion's film_gate.py (MIT): the share of frame pairs inside shots whose mean
 *   grey difference is ≥ 9. Cuts and transition windows do not count. Calibrated by its author on 13 films he had
 *   judged (approved ≥ 0.068, rejected ≤ 0.021): < 0.035 red, < 0.06 yellow. Plus: a near-uniform empty frame in
 *   the middle of the video is an error.
 * - Pops and dead time, from Huashu Motion's cli/lib/qa.js (MIT): a single frame that jumps and jumps back, and
 *   stretches where nothing moves.
 * - Black / frozen frames, after Claude Animated Shorts' scripts/short_qa.py (MIT), ignoring planned flashes.
 */
import {run} from '../lib/exec';
import type {Issue} from '../lib/load-script';

const W = 320;
const H = 568;
const FPS = 12;
/** Bottom band hidden by the platform UI (1920 - 360 of 1920). */
const BAND = Math.round(H * (360 / 1920));

export type MotionReport = {fastShare: number; gate: 'green' | 'yellow' | 'red'; perSecond: number[]; issues: Issue[]};

export const motionQa = (mp4: string, cutsSec: number[] = []): MotionReport => {
	const raw = run('ffmpeg', ['-v', 'error', '-i', mp4, '-vf', `fps=${FPS},scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-']);
	const size = W * H;
	const frames: Buffer[] = [];
	for (let i = 0; i + size <= raw.length; i += size) frames.push(raw.subarray(i, i + size));
	const issues: Issue[] = [];
	const use = W * (H - BAND);
	const diff = (a: Buffer, b: Buffer) => {
		let s = 0;
		for (let i = 0; i < use; i++) s += Math.abs(a[i] - b[i]);
		return s / use;
	};
	const stats = (a: Buffer) => {
		let m = 0;
		for (let i = 0; i < use; i++) m += a[i];
		m /= use;
		let v = 0;
		for (let i = 0; i < use; i += 7) v += (a[i] - m) ** 2;
		return {mean: m, sd: Math.sqrt(v / (use / 7))};
	};
	const d = frames.slice(1).map((f, i) => diff(frames[i], f));
	// cuts: the timeline's scene changes (±0.5 s) plus any jump the eye reads as a cut
	const near = (t: number) => cutsSec.some((c) => Math.abs(c - t) <= 0.5);
	const isCut = d.map((x, i) => x > 38 || near((i + 1) / FPS));
	let fast = 0;
	let counted = 0;
	const perSecond: number[] = [];
	d.forEach((x, i) => {
		if (isCut[i] || (i > 0 && isCut[i - 1]) || isCut[i + 1]) return;
		counted++;
		if (x >= 9) fast++;
		const sec = Math.floor((i + 1) / FPS);
		perSecond[sec] = Math.max(perSecond[sec] ?? 0, Number(x.toFixed(1)));
	});
	const fastShare = counted ? fast / counted : 0;
	const gate = fastShare < 0.035 ? 'red' : fastShare < 0.06 ? 'yellow' : 'green';
	if (gate !== 'green')
		issues.push({severity: 'warning', where: 'motion', message: `slideshow feel: only ${(fastShare * 100).toFixed(1)} % of in-shot frames move fast (${gate}; approved films measure ≥ 6.8 %). Add motion inside scenes: a camera move, a layer entering, Hamoudi gestures`});
	const total = frames.length / FPS;
	// empty, black and frozen frames in the middle (first and last 0.5 s and cut windows excluded)
	let frozenRun = 0;
	let deadFrom = -1;
	frames.forEach((f, i) => {
		const t = i / FPS;
		if (t < 0.5 || t > total - 0.5 || near(t)) {
			frozenRun = 0;
			return;
		}
		const s = stats(f);
		if (s.sd < 3) issues.push({severity: 'error', where: `motion ${t.toFixed(1)}s`, message: `an empty near-uniform frame (grey sd ${s.sd.toFixed(1)}) in the middle of the video`});
		else if (s.mean < 6) issues.push({severity: 'warning', where: `motion ${t.toFixed(1)}s`, message: 'a black frame in the middle of the video (the background is navy)'});
		const still = i > 0 && d[i - 1] < 0.35;
		frozenRun = still ? frozenRun + 1 : 0;
		if (frozenRun === 1) deadFrom = t;
		if (frozenRun === Math.round(2.5 * FPS)) issues.push({severity: 'warning', where: `motion ${deadFrom.toFixed(1)}s`, message: 'dead time: nothing moves for 2.5 s or more (a hold with no breathing, no drift, no layer)'});
	});
	// pops: a frame that jumps and comes straight back (a one-frame glitch)
	for (let i = 1; i + 1 < frames.length; i++) {
		const t = i / FPS;
		if (near(t)) continue;
		if (d[i - 1] > 14 && d[i] > 14 && diff(frames[i - 1], frames[i + 1]) < 3) issues.push({severity: 'warning', where: `motion ${t.toFixed(2)}s`, message: 'a single-frame pop: one frame jumps and the next jumps back'});
	}
	// one entry per kind is enough per second
	const seen = new Set<string>();
	const uniq = issues.filter((x) => {
		const k = `${x.message.slice(0, 24)}@${x.where.split(' ')[1]?.split('.')[0] ?? ''}`;
		if (seen.has(k)) return false;
		seen.add(k);
		return true;
	});
	return {fastShare: Number(fastShare.toFixed(4)), gate, perSecond, issues: uniq};
};
