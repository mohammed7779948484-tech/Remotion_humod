/**
 * The motion language: every animation in the system picks from these presets, so the channel
 * moves with one consistent feel (calm, confident, snappy on emphasis). Frames are at 30 fps.
 */
import {Easing, interpolate, spring, type SpringConfig} from 'remotion';

export const EASE = {
	/** default entrance: fast start, long soft landing */
	out: Easing.bezier(0.16, 1, 0.3, 1),
	/** moves between two states */
	inOut: Easing.bezier(0.65, 0, 0.35, 1),
	/** emphasis: almost instant, then settles */
	snap: Easing.bezier(0.2, 0.9, 0.1, 1),
	/** small pull-back before moving */
	anticipate: Easing.bezier(0.36, -0.35, 0.4, 1),
	/** exits */
	in: Easing.bezier(0.55, 0, 0.75, 0.1),
	expoOut: Easing.out(Easing.exp),
	linear: Easing.linear,
} as const;

export const SPRING: Record<'gentle' | 'smooth' | 'snappy' | 'bouncy' | 'heavy', Partial<SpringConfig>> = {
	gentle: {damping: 200},
	smooth: {damping: 22, stiffness: 140},
	snappy: {damping: 18, stiffness: 280, mass: 0.7},
	bouncy: {damping: 10, stiffness: 190},
	heavy: {damping: 15, stiffness: 90, mass: 1.4},
};

/** Durations in frames. */
export const BEAT = {micro: 4, short: 8, base: 12, long: 20, hold: 30} as const;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 over [start, start+dur] with an easing. */
export const ease = (frame: number, start: number, dur: number, easing: (t: number) => number = EASE.out) => interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing});

/** Map progress 0..1 to a range. */
export const mix = (p: number, a: number, b: number) => a + (b - a) * p;

/** Spring 0→1 starting at `delay`. */
export const springAt = (frame: number, fps: number, preset: keyof typeof SPRING = 'smooth', delay = 0, durationInFrames?: number) =>
	spring({frame: frame - delay, fps, config: SPRING[preset], durationInFrames});

/** In-and-out envelope: 0 → 1 (in) … 1 → 0 (out) for overlays inside a scene. */
export const inOut = (frame: number, total: number, inDur: number = BEAT.base, outDur: number = BEAT.short, delay = 0) =>
	Math.min(ease(frame, delay, inDur), 1 - ease(frame, total - outDur, outDur, EASE.in));

/** Kinetic typography styles available to every text in the system (see primitives KineticText). */
export const KINETIC_STYLES = ['rise', 'pop', 'slam', 'mask', 'blur', 'marker', 'typewriter', 'split'] as const;
export type KineticStyle = (typeof KINETIC_STYLES)[number];

/** Camera moves for a whole scene (see primitives Camera). */
/** director = still base + automatic push-ins on the scene's layers as they appear (engine/director.ts). */
export const CAMERA_MOVES = ['still', 'push', 'pull', 'drift', 'rise', 'shake-in', 'director'] as const;
export type CameraMove = (typeof CAMERA_MOVES)[number];
