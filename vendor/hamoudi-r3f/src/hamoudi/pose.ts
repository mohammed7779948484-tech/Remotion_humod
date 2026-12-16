import type {Pose} from './types';

export const restHand = () => ({offset: [0, 0, 0] as [number, number, number], point: 0, scale: 1});

export const DEFAULT_POSE: Pose = {
	position: [0, 0, 0],
	hop: 0,
	scale: 1,
	squash: 1,
	lean: 0,
	sway: 0,
	turn: 0,
	shake: 0,
	lookX: 0,
	lookY: 0,
	blink: 0,
	exprFrom: 'neutral',
	exprTo: 'neutral',
	exprMix: 1,
	mouthOpen: 0,
	glow: 0,
	flash: 0,
	fail: 0,
	burst: 0,
	handL: restHand(),
	handR: restHand(),
	glitch: 0,
};

const ADD = new Set<keyof Pose>(['hop', 'lean', 'sway', 'turn', 'shake', 'lookX', 'lookY']);
const MUL = new Set<keyof Pose>(['squash', 'scale']);
const MAX = new Set<keyof Pose>(['blink', 'glow', 'flash', 'fail', 'mouthOpen', 'glitch']);

/**
 * Layer partial poses left to right: motion offsets (hop, lean, sway, turn, shake, look) add,
 * squash/scale multiply, blink/glow/flash/fail/mouth/glitch take the max, the rest override.
 */
export const combinePoses = (...parts: Partial<Pose>[]): Partial<Pose> => {
	const out: Partial<Pose> = {};
	for (const p of parts) {
		for (const k of Object.keys(p) as (keyof Pose)[]) {
			const v = p[k];
			if (v === undefined) continue;
			const cur = out[k];
			if (typeof cur === 'number' && ADD.has(k)) (out[k] as number) = cur + (v as number);
			else if (typeof cur === 'number' && MUL.has(k)) (out[k] as number) = cur * (v as number);
			else if (typeof cur === 'number' && MAX.has(k)) (out[k] as number) = Math.max(cur, v as number);
			else (out as Record<string, unknown>)[k] = v;
		}
	}
	return out;
};

/** A full pose: defaults plus the combined parts. */
export const mergePoses = (...parts: Partial<Pose>[]): Pose => {
	const out: Pose = {...DEFAULT_POSE, handL: restHand(), handR: restHand()};
	for (const p of [combinePoses(...parts)]) {
		for (const k of Object.keys(p) as (keyof Pose)[]) {
			const v = p[k];
			if (v === undefined) continue;
			if (k === 'hop' || k === 'lean' || k === 'sway' || k === 'turn' || k === 'shake' || k === 'lookX' || k === 'lookY') {
				(out[k] as number) += v as number;
			} else if (k === 'squash' || k === 'scale') {
				(out[k] as number) *= v as number;
			} else if (k === 'blink' || k === 'glow' || k === 'flash' || k === 'fail' || k === 'mouthOpen' || k === 'glitch') {
				(out[k] as number) = Math.max(out[k] as number, v as number);
			} else {
				(out as Record<string, unknown>)[k] = v;
			}
		}
	}
	return out;
};
