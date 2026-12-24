/**
 * Small helpers shared by library pieces (not a component: the folder starts with _ so `npm run gen` skips it).
 * Pure maths of the frame plus a few brand-styled building blocks, so each recipe file stays about its motion.
 */
import type React from 'react';
import {interpolate} from 'remotion';
import {COLORS, EASE, RADIUS} from '../../brand';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ss = (x: number) => {
	const u = clamp01(x);
	return u * u * (3 - 2 * u);
};
export const outBack = (x: number, c = 1.70158) => {
	const u = clamp01(x) - 1;
	return 1 + (c + 1) * u * u * u + c * u * u;
};
export const outQuint = (x: number) => 1 - Math.pow(1 - clamp01(x), 5);
export const inQuad = (x: number) => clamp01(x) ** 2;
/** Deterministic noise 0..1 for (a, b). */
export const rnd = (a: number, b = 0) => {
	const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** 0→1 between frames a and b with an easing (default: the brand's ease-out). */
export const prog = (f: number, a: number, b: number, easing: (t: number) => number = EASE.out) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], {...clamp, easing});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Arabic-Indic digits for counters and step numbers. */
export const arNum = (n: number) => Math.round(n).toLocaleString('ar-EG');
/** The brand card surface. */
export const card = (extra: React.CSSProperties = {}): React.CSSProperties => ({
	borderRadius: RADIUS.lg,
	background: COLORS.surface,
	border: `2px solid ${COLORS.stroke}`,
	boxShadow: '0 30px 70px rgba(0,0,0,0.35)',
	boxSizing: 'border-box',
	...extra,
});
/** Calm accent palette: teal first (rare), then blues, warm gold, the coral last. */
export const TONES = [COLORS.accent, '#5B8DEF', '#F2C14E', '#E879F9', '#34D399', '#FB923C'] as const;
