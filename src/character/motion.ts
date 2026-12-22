/**
 * Hamoudi's word-timed beats and secondary motion. Pure functions of the frame.
 *
 * - Gestures and expressions are BEATS placed on words (library: hamoudi-gesture, hamoudi-react). A beat's
 *   pose is blended in and out with a smoothstep weight, so it never pops (blend windows after Stickman MCP's
 *   computeLayerWeight, src/motion-layers.ts, MIT).
 * - Living motion (after Stickman MCP's src/secondary-motion.ts, MIT): breathing, a head that lags the body a
 *   little, and a damped spring that follows the body's lean/turn/sway/hop, so a move overshoots and settles
 *   instead of stopping dead. Presets none / subtle / expressive / cartoon use Stickman's weights.
 */
import {abshirPop, combinePoses, exprChange, hopStep, lookAt, oopsFail, pointTap, struggling} from '../hamoudi';
import type {Expression, HandPose, Pose, Stage} from '../hamoudi';

export type Gesture = 'nod' | 'shake-head' | 'shrug' | 'wave' | 'point' | 'think' | 'celebrate' | 'oops' | 'surprise' | 'lean-in' | 'look' | 'abshir';
export type Toward = 'up' | 'right' | 'left' | 'down' | 'camera';

export type HamoudiBeat =
	| {kind: 'gesture'; from: number; dur: number; gesture: Gesture; intensity: number; toward: Toward}
	| {kind: 'expression'; from: number; dur: number; expression: Expression; keep: boolean};

const P = (x: Partial<Pose>) => x;
const TOWARD: Record<Toward, [number, number]> = {up: [0, -0.8], right: [0.8, 0.1], left: [-0.8, 0.1], down: [0, 0.8], camera: [0, 0]};
const hand = (x: number, y: number, z: number, point = 0): HandPose => ({offset: [x, y, z], point, scale: 1});

/** The pose of one gesture f frames after it starts (k = intensity). */
export const gesturePose = (g: Gesture, f: number, fps: number, k: number, toward: Toward, expression: Expression, stage: Stage): Partial<Pose> => {
	const t = f / fps;
	const [lx, ly] = TOWARD[toward];
	switch (g) {
		case 'nod':
			// two nods, the second smaller
			return P({lean: Math.sin(t * Math.PI * 2 * 2.2) * 0.16 * k * Math.exp(-t * 1.6), lookY: 0.2});
		case 'shake-head':
			return P({turn: Math.sin(t * Math.PI * 2 * 2.6) * 0.32 * k * Math.exp(-t * 1.4)});
		case 'shrug': {
			const up = Math.sin(Math.min(1, t / 0.5) * Math.PI);
			return P({sway: 0.05 * k * up, hop: 0.06 * k * up, handL: hand(-0.25 * k * up, 0.35 * k * up, 0.1), handR: hand(0.25 * k * up, 0.35 * k * up, 0.1), exprFrom: expression, exprTo: 'smug', exprMix: up});
		}
		case 'wave': {
			const w = Math.sin(t * Math.PI * 2 * 3) * 0.18 * k;
			return P({handR: hand(0.2 + w, 0.75 * k, 0.15, 0), sway: -0.04 * k, exprFrom: expression, exprTo: 'happy', exprMix: Math.min(1, t * 6)});
		}
		case 'point':
			return stage >= 2 ? pointTap(f, fps, {target: [0.45 + lx * 0.2, 0.7 - ly * 0.3, 0.3], taps: 2}) : lookAt(lx, ly);
		case 'look':
			return lookAt(lx * k, ly * k);
		case 'think':
			return struggling(f, fps);
		case 'oops':
			return oopsFail(f, fps, {from: expression});
		case 'celebrate': {
			const h = hopStep(f % 20, fps, {steps: 1, stride: 0, height: 0.35 * k});
			return {...exprChange(f, expression, 'happy', 0, 6), hop: h.hop, squash: h.squash};
		}
		case 'surprise': {
			const pop = Math.exp(-t * 5) * Math.sin(Math.min(1, t / 0.12) * Math.PI * 0.5);
			return P({hop: 0.22 * k * pop, scale: 1 + 0.08 * k * pop, lean: -0.08 * k * pop, exprFrom: expression, exprTo: 'oops', exprMix: Math.min(1, t * 8)});
		}
		case 'lean-in':
			return P({lean: 0.18 * k * Math.min(1, t / 0.3), lookY: 0.1});
		case 'abshir':
			return abshirPop(f, fps, {popScale: 1 + 0.35 * k, hold: 24});
	}
};

const ss = (u: number) => {
	const x = Math.max(0, Math.min(1, u));
	return x * x * (3 - 2 * x);
};
/** Smoothstep weight of a beat window (Stickman MCP computeLayerWeight, frames). */
export const beatWeight = (f: number, from: number, dur: number, blendIn = 4, blendOut = 7): number => {
	if (f < from || f > from + dur) return 0;
	let bi = blendIn;
	let bo = blendOut;
	if (bi + bo > dur) {
		const s = dur / (bi + bo);
		bi *= s;
		bo *= s;
	}
	return Math.min(bi > 0 ? ss((f - from) / bi) : 1, bo > 0 ? ss((from + dur - f) / bo) : 1);
};

const ADD = ['hop', 'lean', 'sway', 'turn', 'shake', 'lookX', 'lookY'] as const;
const MUL = ['squash', 'scale'] as const;
const MAX = ['blink', 'glow', 'flash', 'fail', 'mouthOpen', 'glitch', 'burst'] as const;

/** A partial pose scaled by a blend weight: offsets shrink toward 0, multipliers toward 1, hands toward rest. */
export const weighPose = (p: Partial<Pose>, w: number): Partial<Pose> => {
	if (w >= 0.999) return p;
	const out: Partial<Pose> = {};
	for (const k of ADD) if (p[k] !== undefined) out[k] = (p[k] as number) * w;
	for (const k of MUL) if (p[k] !== undefined) out[k] = 1 + ((p[k] as number) - 1) * w;
	for (const k of MAX) if (p[k] !== undefined) out[k] = (p[k] as number) * w;
	for (const h of ['handL', 'handR'] as const) {
		const v = p[h];
		if (v) out[h] = {offset: [v.offset[0] * w, v.offset[1] * w, v.offset[2] * w], point: v.point * w, scale: 1 + (v.scale - 1) * w};
	}
	if (p.exprTo !== undefined) {
		out.exprFrom = p.exprFrom;
		out.exprTo = p.exprTo;
		out.exprMix = (p.exprMix ?? 1) * w;
	}
	if (p.position) out.position = p.position;
	return out;
};

/** The expression at frame f from the expression beats (6-frame blends in and back out). */
export const expressionAt = (beats: readonly HamoudiBeat[], f: number, base: Expression): Partial<Pose> => {
	const ex = beats.filter((b): b is Extract<HamoudiBeat, {kind: 'expression'}> => b.kind === 'expression' && b.from <= f).sort((a, b) => a.from - b.from);
	if (!ex.length) return {};
	const cur = ex[ex.length - 1];
	const prev = ex.length > 1 && f - ex[ex.length - 2].from <= ex[ex.length - 2].dur ? ex[ex.length - 2].expression : base;
	const end = cur.from + cur.dur;
	if (!cur.keep && f >= end) return exprChange(f, cur.expression, base, end, 6);
	return exprChange(f, prev, cur.expression, cur.from, 6);
};

/** Every gesture beat active at frame f, weighted, as one partial pose. */
export const gesturesAt = (beats: readonly HamoudiBeat[], f: number, fps: number, expression: Expression, stage: Stage): Partial<Pose> => {
	const parts: Partial<Pose>[] = [];
	for (const b of beats) {
		if (b.kind !== 'gesture') continue;
		const w = beatWeight(f, b.from, b.dur);
		if (w <= 0) continue;
		parts.push(weighPose(gesturePose(b.gesture, f - b.from, fps, b.intensity, b.toward, expression, stage), w));
	}
	return parts.length ? combinePoses(...parts) : {};
};

export type Living = 'none' | 'subtle' | 'expressive' | 'cartoon';
/** Stickman MCP's preset weights (breathing, followThrough/overshoot, headLag). */
const LIVING: Record<Living, {breathing: number; follow: number; overshoot: number; headLag: number}> = {
	none: {breathing: 0, follow: 0, overshoot: 0, headLag: 0},
	subtle: {breathing: 0.45, follow: 0.4, overshoot: 0.25, headLag: 0.35},
	expressive: {breathing: 0.85, follow: 0.85, overshoot: 0.65, headLag: 0.75},
	cartoon: {breathing: 1.25, follow: 1.35, overshoot: 1.45, headLag: 1.25},
};
const BREATH_HZ = 0.35;
const SPRING = ['lean', 'turn', 'sway', 'hop'] as const;

/**
 * Secondary motion over a pose function: `poseAt(f)` is the pose without it. A damped spring follows the
 * body channels over the last 24 frames (deterministic: always simulated from f-24), the head (eyes) reads
 * the pose a couple of frames late, and the body breathes.
 */
export const livingPose = (poseAt: (f: number) => Partial<Pose>, f: number, fps: number, living: Living, seed = 1): Partial<Pose> => {
	const now = poseAt(f);
	const L = LIVING[living];
	if (living === 'none') return now;
	const out: Partial<Pose> = {...now};
	// spring follow-through: stiffer when overshoot is low
	const zeta = Math.max(0.25, 0.75 - 0.3 * L.overshoot);
	const omega = 2 * Math.PI * 2.4;
	const dt = 1 / fps;
	const H = 24;
	const hist: Partial<Pose>[] = [];
	for (let i = H; i >= 0; i--) hist.push(i === 0 ? now : poseAt(Math.max(0, f - i)));
	for (const k of SPRING) {
		let y = (hist[0][k] as number | undefined) ?? 0;
		let v = 0;
		for (const p of hist) {
			const x = (p[k] as number | undefined) ?? 0;
			const a = omega * omega * (x - y) - 2 * zeta * omega * v;
			v += a * dt;
			y += v * dt;
		}
		const x = (now[k] as number | undefined) ?? 0;
		out[k] = x + (y - x) * Math.min(1, L.follow) * 0.9;
	}
	// the spring may dip a landing below the floor: keep it at most a hair under
	if (out.hop !== undefined) out.hop = Math.max(-0.04, out.hop);
	// head lag: the eyes trail the body by ~2 frames
	const lag = poseAt(Math.max(0, f - 2));
	if (L.headLag > 0) {
		const w = Math.min(1, L.headLag * 0.6);
		out.lookX = ((now.lookX ?? 0) * (1 - w) + (lag.lookX ?? 0) * w);
		out.lookY = ((now.lookY ?? 0) * (1 - w) + (lag.lookY ?? 0) * w);
	}
	// breathing
	const phase = ((seed * 2654435761) % 1000) / 1000 * Math.PI * 2;
	const breath = Math.sin((f / fps) * Math.PI * 2 * BREATH_HZ + phase);
	out.squash = (now.squash ?? 1) * (1 + 0.014 * L.breathing * breath);
	return out;
};
