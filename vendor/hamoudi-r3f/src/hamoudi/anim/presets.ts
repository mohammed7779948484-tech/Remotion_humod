import {Easing, interpolate, spring} from 'remotion';
import {restHand} from '../pose';
import type {Expression, Pose} from '../types';

/**
 * Animation library. Every preset is a pure function of (frame, fps, options) and returns a
 * partial Pose. Combine them with mergePoses(); additive fields (hop, lean, sway, turn, look)
 * add up, so idle can run underneath any action.
 */
type P = Partial<Pose>;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hash = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

/** Natural blinks at irregular 2–4.5 s intervals (deterministic per seed). */
export const blinkAt = (frame: number, fps: number, seed = 1): number => {
	let t = Math.round(fps * (0.6 + hash(seed) * 1.2));
	let k = 0;
	while (t + 8 < frame) {
		t += Math.round(fps * (2 + hash(seed + ++k) * 2.5));
	}
	const d = frame - t;
	// 2 frames to close, 1 held, 3 to open
	return interpolate(d, [0, 2, 3, 6], [0, 1, 1, 0], clamp);
};

/** Smooth expression change starting at `start`, over `dur` frames. */
export const exprChange = (frame: number, from: Expression, to: Expression, start: number, dur = 6): P => ({
	exprFrom: from,
	exprTo: to,
	exprMix: interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}),
});

/** Idle: 2–3 % breathing squash, a tiny weight shift, random blinks, wandering gaze. */
export const idle = (frame: number, fps: number, seed = 1): P => {
	const t = frame / fps;
	return {
		squash: 1 + 0.025 * Math.sin((t * Math.PI * 2) / 2.6),
		sway: 0.015 * Math.sin((t * Math.PI * 2) / 5.2 + seed),
		lookX: 0.25 * Math.sin(t * 0.7 + seed) * Math.sin(t * 0.31),
		lookY: 0.1 * Math.sin(t * 0.5 + seed * 2),
		blink: blinkAt(frame, fps, seed),
	};
};

/** Enter: drops in from above, lands with a heavy squash, springs back. */
export const enter = (frame: number, fps: number, {height = 5, landAt = 12} = {}): P => {
	if (frame < landAt) {
		const k = frame / landAt;
		return {hop: height * (1 - k * k), squash: interpolate(k, [0, 1], [1.05, 1.18]), blink: 0.6};
	}
	const s = spring({frame: frame - landAt, fps, config: {damping: 9, stiffness: 220, mass: 0.9}});
	return {squash: interpolate(s, [0, 1], [0.68, 1]), lookY: interpolate(s, [0, 1], [0.6, 0])};
};

/** Hop-step locomotion: anticipation squash, stretched arc, landing squash. 16 frames per hop. */
export const hopStep = (frame: number, fps: number, {steps = 1, stride = 1.3, height = 0.55, dir = 1, startX = 0} = {}): P & {done: boolean} => {
	const per = 16;
	const i = Math.min(Math.floor(frame / per), steps - 1);
	const f = frame - i * per;
	const done = frame >= steps * per;
	const air = interpolate(f, [4, 12], [0, 1], clamp);
	const x = startX + dir * stride * (done ? steps : i + Easing.inOut(Easing.quad)(air));
	const squash = done ? 1 : interpolate(f, [0, 4, 6, 11, 12, 14, 16], [1, 0.84, 1.14, 1.08, 0.8, 0.95, 1], clamp);
	return {
		position: [x, 0, 0],
		hop: done ? 0 : Math.sin(air * Math.PI) * height,
		squash,
		sway: done ? 0 : dir * Math.sin(air * Math.PI) * 0.12,
		turn: dir * 0.2,
		done,
	};
};

/** Look at a target given in face space (-1..1); the body turns slightly with the eyes. */
export const lookAt = (x: number, y: number): P => ({lookX: x, lookY: y, turn: x * 0.22, lean: y * 0.06});

/** Point then tap with the right hand at `target` (offset from the rest spot, body units). */
export const pointTap = (frame: number, fps: number, {target = [0.6, 0.6, 0.5] as [number, number, number], taps = 2} = {}): P => {
	const reach = spring({frame, fps, config: {damping: 14, stiffness: 160}});
	const tapPhase = Math.max(0, frame - 14);
	const tapping = tapPhase < taps * 8 ? Math.max(0, Math.sin((tapPhase / 8) * Math.PI)) : 0;
	return {
		handR: {offset: [target[0] * reach, target[1] * reach, target[2] * reach - tapping * 0.18], point: reach, scale: 1},
		lean: 0.05 * reach,
		lookX: 0.5 * reach,
		lookY: -0.2 * reach,
	};
};

/** «أبشر» pop: anticipation, then grows (default ×1.5 ≈ 40 % of a 9:16 frame at the showcase framing) with a cocky face, says it, settles back. */
export const abshirPop = (frame: number, fps: number, {popScale = 1.5, hold = 40} = {}): P => {
	const grow = spring({frame: frame - 6, fps, config: {damping: 10, stiffness: 180}});
	const back = spring({frame: frame - 6 - hold, fps, config: {damping: 14, stiffness: 160}});
	const s = 1 + (popScale - 1) * grow * (1 - back);
	const antic = interpolate(frame, [0, 6, 9], [1, 0.82, 1], clamp);
	// two syllables: «أب» «شر»
	const mouth = Math.max(interpolate(frame, [10, 13, 17], [0, 0.9, 0.15], clamp), interpolate(frame, [17, 20, 27], [0.15, 0.7, 0], clamp));
	return {
		scale: s,
		squash: antic,
		hop: 0.25 * Math.sin(Math.min(1, grow) * Math.PI),
		...exprChange(frame, 'neutral', 'cocky', 4, 5),
		mouthOpen: mouth,
		turn: -0.18 * grow * (1 - back),
	};
};

/** Struggling: thinking dots, leans in, nervous jitter and the odd screen glitch. */
export const struggling = (frame: number, fps: number): P => {
	const t = frame / fps;
	const spike = hash(Math.floor(t * 6)) > 0.85 ? 0.35 : 0;
	return {
		...exprChange(frame, 'neutral', 'think', 0, 8),
		lean: 0.12 + Math.sin(t * 3) * 0.02,
		shake: 0.012,
		squash: 0.97 + Math.sin(t * 9) * 0.01,
		lookX: 0.35,
		lookY: 0.4,
		glitch: spike,
	};
};

/** Oops/fail: flinch hop, X eyes, coral face, a dizzy wobble that dies out. */
export const oopsFail = (frame: number, fps: number, {from = 'cocky' as Expression} = {}): P => {
	const flinch = interpolate(frame, [0, 3, 9], [0, 0.35, 0], {...clamp, easing: Easing.out(Easing.quad)});
	const wob = Math.exp(-frame / 14) * Math.sin(frame * 0.75);
	return {
		...exprChange(frame, from, 'oops', 0, 3),
		hop: flinch,
		squash: interpolate(frame, [0, 3, 9, 12, 18], [1, 1.12, 0.8, 1.04, 1], clamp),
		sway: wob * 0.14,
		fail: interpolate(frame, [0, 3, 40, 60], [0, 1, 1, 0], clamp),
		glitch: interpolate(frame, [0, 2, 6], [0, 0.6, 0], clamp),
	};
};

/**
 * Proud / level-up, 4 s: anticipation → charge → burst → reform → awaken → settle.
 * `swapped` tells the caller when to switch to the next stage (hidden by the burst flash).
 */
export const LEVEL_UP_FRAMES = 120;
export const levelUp = (frame: number, fps: number): P & {swapped: boolean} => {
	const f = (frame * 30) / fps; // authored at 30 fps
	const t = frame / fps;
	const charge = interpolate(f, [18, 54], [0, 1], clamp);
	const reform = spring({frame: f - 60, fps: 30, config: {damping: 8, stiffness: 170}});
	const scale = f < 54 ? interpolate(f, [0, 18, 54], [1, 0.92, 1.04], clamp) : f < 60 ? interpolate(f, [54, 58, 60], [1.04, 1.32, 1.25], clamp) : 1.25 - 0.25 * reform;
	const squash = f < 18 ? interpolate(f, [0, 18], [1, 0.74], {...clamp, easing: Easing.out(Easing.cubic)}) : f < 54 ? 0.74 + 0.04 * Math.sin(t * 40) : f < 60 ? 1.2 : 1 + (1 - reform) * 0.15 * Math.cos(f / 2);
	const awaken = spring({frame: f - 82, fps: 30, config: {damping: 9, stiffness: 200}});
	const settle = interpolate(f, [100, 120], [1, 0], clamp);
	return {
		scale,
		squash,
		shake: f >= 18 && f < 54 ? 0.004 + charge * 0.04 : 0,
		glow: f < 54 ? charge * 0.8 : interpolate(f, [54, 70, 110], [1, 0.4, 0], clamp),
		flash: interpolate(f, [52, 56, 64], [0, 1, 0], clamp),
		burst: f >= 54 ? interpolate(f, [54, 96], [0.001, 0.999], clamp) : 0,
		blink: f < 82 ? interpolate(f, [0, 14], [0, 1], clamp) * (1 - interpolate(f, [80, 84], [0, 1], clamp)) : 0,
		...(f < 82 ? exprChange(f, 'neutral', 'happy', 0, 1) : exprChange(f, 'happy', 'happy', 0, 1)),
		hop: f >= 82 ? 0.55 * Math.sin(Math.min(awaken, 1) * Math.PI) * settle : f >= 54 && f < 66 ? interpolate(f, [54, 58, 66], [0, 0.35, 0], clamp) : 0,
		mouthOpen: f >= 84 && f < 100 ? 0.6 * Math.sin(((f - 84) / 16) * Math.PI) : 0,
		lookY: f < 54 ? -0.4 * charge : 0,
		handL: {...restHand(), offset: [0, f >= 84 ? 0.5 * awaken * settle : 0, 0]},
		handR: {...restHand(), offset: [0, f >= 84 ? 0.6 * awaken * settle : 0, 0], point: f >= 84 ? settle : 0},
		swapped: f >= 56,
	};
};
