import type {Expression} from '../types';

/**
 * Numeric description of one face, in the 512×512 "face space" of the approved sketch
 * (x right, y down; the screen stretches it to its own aspect exactly like the approved renders).
 * Every field is a number so any two faces blend with a plain lerp.
 */
export type FaceParams = {
	/** Pill eyes: cx, cy, w, h (left, right). */
	eyeL: [number, number, number, number];
	eyeR: [number, number, number, number];
	/** 0..1 weights of alternative eye shapes (pill weight = 1 - x - arc). */
	eyeX: number;
	eyeArc: number;
	/** Brows: x1, y1, x2, y2. */
	browL: [number, number, number, number];
	browR: [number, number, number, number];
	browW: number;
	/** Mouth as two quadratic Béziers: p0, c1, pm, c2, p2 (10 numbers). */
	mouth: [number, number, number, number, number, number, number, number, number, number];
	/** 0..1 filled (closed) mouth like the happy D shape. */
	mouthFill: number;
	/** 0..1 weight of the mouth curve. */
	mouthW: number;
	/** 0..1 thinking dots instead of the mouth. */
	dots: number;
	/** 0..1 how much `mouthOpen` turns the mouth into a talking shape. */
	talk: number;
};

type V2 = [number, number];
/** Split one quadratic Bézier into the 2-segment representation. */
const quad = (p0: V2, c: V2, p2: V2): FaceParams['mouth'] => {
	const m: V2 = [(p0[0] + 2 * c[0] + p2[0]) / 4, (p0[1] + 2 * c[1] + p2[1]) / 4];
	const c1: V2 = [(p0[0] + c[0]) / 2, (p0[1] + c[1]) / 2];
	const c2: V2 = [(c[0] + p2[0]) / 2, (c[1] + p2[1]) / 2];
	return [...p0, ...c1, ...m, ...c2, ...p2];
};

const base = {eyeX: 0, eyeArc: 0, browW: 1, mouthFill: 0, mouthW: 1, dots: 0, talk: 1};

/** Presets traced from the approved concept image. */
export const FACES: Record<Expression | 'mini', FaceParams> = {
	neutral: {
		...base,
		eyeL: [180, 230, 64, 110],
		eyeR: [332, 230, 64, 110],
		browL: [140, 140, 215, 140],
		browR: [297, 140, 372, 140],
		mouth: quad([220, 370], [256, 392], [292, 370]),
	},
	cocky: {
		...base,
		eyeL: [180, 235, 64, 90],
		eyeR: [332, 225, 64, 110],
		browL: [140, 160, 215, 150],
		browR: [297, 120, 372, 105],
		mouth: quad([200, 365], [270, 395], [320, 345]),
	},
	think: {
		...base,
		eyeL: [195, 215, 56, 96],
		eyeR: [347, 215, 56, 96],
		browL: [150, 140, 225, 125],
		browR: [310, 130, 385, 140],
		mouth: quad([226, 370], [256, 370], [286, 370]),
		mouthW: 0,
		dots: 1,
		talk: 0.6,
	},
	oops: {
		...base,
		eyeL: [180, 230, 60, 60],
		eyeR: [332, 230, 60, 60],
		eyeX: 1,
		browL: [140, 150, 215, 170],
		browR: [297, 170, 372, 150],
		mouth: [205, 385, 230, 355, 256, 380, 282, 405, 308, 375],
	},
	happy: {
		...base,
		eyeL: [180, 225, 64, 40],
		eyeR: [332, 225, 64, 40],
		eyeArc: 1,
		browL: [140, 140, 215, 128],
		browR: [297, 128, 372, 140],
		mouth: quad([190, 340], [256, 440], [322, 340]),
		mouthFill: 1,
		talk: 0,
	},
	smug: {
		...base,
		eyeL: [200, 240, 64, 36],
		eyeR: [352, 240, 64, 36],
		browL: [150, 190, 230, 200],
		browR: [310, 200, 390, 175],
		mouth: quad([205, 370], [275, 385], [320, 350]),
	},
	/** The stage-5 helper: big eyes only. */
	mini: {
		...base,
		eyeL: [196, 250, 70, 130],
		eyeR: [316, 250, 70, 130],
		browL: [150, 140, 215, 140],
		browR: [297, 140, 372, 140],
		browW: 0,
		mouth: quad([226, 370], [256, 380], [286, 370]),
		mouthW: 0,
		talk: 0,
	},
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpArr = <T extends number[]>(a: T, b: T, t: number) => a.map((v, i) => lerp(v, b[i], t)) as T;

export const blendFaces = (a: FaceParams, b: FaceParams, t: number): FaceParams => ({
	eyeL: lerpArr(a.eyeL, b.eyeL, t),
	eyeR: lerpArr(a.eyeR, b.eyeR, t),
	eyeX: lerp(a.eyeX, b.eyeX, t),
	eyeArc: lerp(a.eyeArc, b.eyeArc, t),
	browL: lerpArr(a.browL, b.browL, t),
	browR: lerpArr(a.browR, b.browR, t),
	browW: lerp(a.browW, b.browW, t),
	mouth: lerpArr(a.mouth, b.mouth, t),
	mouthFill: lerp(a.mouthFill, b.mouthFill, t),
	mouthW: lerp(a.mouthW, b.mouthW, t),
	dots: lerp(a.dots, b.dots, t),
	talk: lerp(a.talk, b.talk, t),
});
