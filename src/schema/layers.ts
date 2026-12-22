import {z} from 'zod';
import {COMPONENT_SCHEMAS, LAYER_SCHEMAS} from '../library/_registry/schemas';
import {PLACEMENT_Y, PLACEMENTS, type Anchor, type ComponentSchemaDef, type Placement} from './component';
import {bareWord, splitWords} from './text';

/**
 * Layers: components from the library (src/library) placed on a scene and timed on its words.
 * Pure (Node + browser): the engine renders them, the timeline turns their sounds into cues, QA checks them.
 */
export const LayerSchema = z.discriminatedUnion('use', LAYER_SCHEMAS);
export type Layer = z.output<typeof LayerSchema>;

export const LayersSchema = z
	.array(LayerSchema)
	.max(12)
	.default([])
	.describe('Library components on top of the template, each anchored to a word of the voice-over (npx hamoudi list-components)');

export const componentMeta = (id: string): ComponentSchemaDef | undefined => (COMPONENT_SCHEMAS as readonly ComponentSchemaDef[]).find((c) => c.id === id);

/** Arabic-insensitive word key: no tashkeel/tatweel, one alef, ة=ه, ى=ي, no punctuation, lower-case Latin. */
export const wordKey = (w: string) =>
	bareWord(w)
		.replace(/[\u064B-\u065F\u0670\u0640]/g, '')
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ة/g, 'ه')
		.replace(/ى/g, 'ي')
		.toLowerCase();

export type AnchorCtx = {
	fps: number;
	durationInFrames: number;
	/** Frame inside the scene where the voice starts. */
	voiceStartFrame: number;
	voiceover: string;
	/** Real word timings (ms from the voice start), or null to estimate from the text. */
	words: {text: string; startMs: number; endMs: number}[] | null;
	/** Speaking-rate multiplier, for the estimate. */
	rate: number;
};

const ANCHOR = /^(.*?)(?:#(\d+))?(@end)?\s*([+-]\s*\d+(?:\.\d+)?)?$/;

/** Start and end (seconds from the voice start) of every word: real timings or an even estimate. */
export const wordTimes = (ctx: AnchorCtx): {key: string; start: number; end: number}[] => {
	if (ctx.words && ctx.words.length) return ctx.words.map((w) => ({key: wordKey(w.text), start: w.startMs / 1000, end: w.endMs / 1000}));
	const words = splitWords(ctx.voiceover);
	const speech = words.length / 1.75 / (ctx.rate || 1);
	return words.map((w, i) => ({key: wordKey(w), start: (i / words.length) * speech, end: ((i + 1) / words.length) * speech}));
};

/**
 * The nth time a term (one word or a phrase) is spoken. Adapted from Huashu Motion's findWord
 * (runtime/clip/cues.js, MIT): the narration's words are joined into one string with an owner per
 * character, so a phrase («شات جي بي تي») or a word Whisper split in two is still found. Returns the
 * span from the first word it touches to the last. A term of 3+ letters also matches inside a word
 * (a prefix like «وال» or «ب» in front of it), as before.
 */
export const findTerm = (times: {key: string; start: number; end: number}[], term: string, nth = 1): {start: number; end: number} | null => {
	const target = term.split(/\s+/).map(wordKey).join('');
	if (!target || !times.length) return null;
	let text = '';
	const owner: number[] = [];
	times.forEach((t, i) => {
		for (const ch of t.key) {
			text += ch;
			owner.push(i);
		}
	});
	let from = 0;
	let seen = 0;
	for (;;) {
		const k = text.indexOf(target, from);
		if (k < 0) return null;
		const a = owner[k];
		const b = owner[k + target.length - 1];
		// whole-word rule for short terms: a 1–2 letter term must be a whole word (no match inside «سيرتك»)
		const whole = (k === 0 || owner[k - 1] !== a) && (k + target.length === text.length || owner[k + target.length] !== b);
		if (target.length >= 3 || whole) {
			if (++seen === nth) return {start: times[a].start, end: times[b].end};
		}
		from = k + 1;
	}
};

/**
 * Frame (inside the scene) of an anchor. Unknown words fall back to the scene start (QA reports them).
 * Grammar: «كلمة» · «عبارة من كلمتين» · «كلمة#2» (2nd time) · «كلمة@end» (when it ends) · «كلمة+0.2».
 */
export const anchorFrame = (a: Anchor, ctx: AnchorCtx, which: 'start' | 'end' = 'start'): {frame: number; ok: boolean} => {
	const clampF = (f: number) => Math.max(0, Math.min(ctx.durationInFrames - 1, Math.round(f)));
	if (typeof a === 'number') return {frame: clampF(a * ctx.fps), ok: true};
	const m = ANCHOR.exec(a.trim());
	const name = (m?.[1] ?? a).trim();
	const nth = m?.[2] ? Number(m[2]) : 1;
	const edge: 'start' | 'end' = m?.[3] ? 'end' : which;
	const off = m?.[4] ? Number(m[4].replace(/\s/g, '')) : 0;
	const times = wordTimes(ctx);
	const voiceEnd = times.length ? times[times.length - 1].end : 0;
	const v = (sec: number) => clampF(ctx.voiceStartFrame + (sec + off) * ctx.fps);
	if (name === 'start') return {frame: clampF(off * ctx.fps), ok: true};
	if (name === 'end') return {frame: clampF(ctx.durationInFrames + off * ctx.fps), ok: true};
	if (name === 'voice') return {frame: v(0), ok: true};
	if (name === 'voice-end') return {frame: v(voiceEnd), ok: true};
	const hit = findTerm(times, name, nth);
	if (!hit) return {frame: clampF(off * ctx.fps), ok: false};
	return {frame: v(edge === 'start' ? hit.start : hit.end), ok: true};
};

/** The frames a layer occupies inside its scene. */
export const layerWindow = (layer: Layer, ctx: AnchorCtx): {from: number; durationInFrames: number; unresolved: string[]} => {
	const meta = componentMeta(layer.use);
	const unresolved: string[] = [];
	const start = anchorFrame(layer.at, ctx);
	if (!start.ok) unresolved.push(String(layer.at));
	let end: number;
	if (layer.until !== undefined) {
		const e = anchorFrame(layer.until, ctx, 'end');
		if (!e.ok) unresolved.push(String(layer.until));
		end = e.frame;
	} else {
		end = start.frame + Math.round((layer.forSec ?? meta?.defaultSec ?? 2) * ctx.fps);
	}
	end = Math.min(ctx.durationInFrames, Math.max(end, start.frame + 6));
	return {from: start.frame, durationInFrames: Math.max(1, end - start.frame), unresolved};
};

/** Rows the auto placement chooses from, best first (upper reads first; lower sits near Hamoudi). */
const AUTO_ORDER: Placement[] = ['upper', 'middle', 'top', 'lower'];
/** Frames two pieces in the same row overlap while one hands over to the next. */
export const LAYER_HANDOVER = 6;
/** Fade in / out of every layer (frames): a smoothstep weight, so pieces never pop on or off. */
export const LAYER_FADE_IN = 3;
export const LAYER_FADE_OUT = 6;

export type ResolvedLayer = {
	layer: Layer;
	/** Props with `y: 'auto'` replaced by the chosen row. */
	props: Record<string, unknown>;
	from: number;
	durationInFrames: number;
	/** Row it occupies (null: full frame, camera or Hamoudi pieces). */
	row: Placement | null;
	unresolved: string[];
};

const rowOfY = (y: number): Placement => {
	let best: Placement = 'upper';
	for (const r of PLACEMENTS) if (Math.abs(PLACEMENT_Y[r] - y) < Math.abs(PLACEMENT_Y[best] - y)) best = r;
	return best;
};

const overlaps = (a: {from: number; durationInFrames: number}, b: {from: number; durationInFrames: number}) => a.from < b.from + b.durationInFrames && b.from < a.from + a.durationInFrames;

/**
 * Every layer of a scene with its final window, row and props. Three rules on top of layerWindow:
 * 1. `y: 'auto'` takes the first free row (AUTO_ORDER) that no other piece uses at the same time and
 *    that Hamoudi does not stand in (layout areas, after Explainroo's engine/layout.js, MIT);
 * 2. two pieces in the same row never sit on top of each other: the earlier one hands over, ending
 *    LAYER_HANDOVER frames after the next one starts (blend windows, after Stickman MCP's
 *    motion-layers.ts, MIT);
 * 3. the windows stay inside the scene.
 */
/**
 * Rows a template's own content holds (its screen text sits at the top; some cards reach the upper row). Auto
 * placement keeps clear of them. Templates not listed hold the top row only.
 */
export const TEMPLATE_ROWS: Record<string, Placement[]> = {
	hook: ['top', 'upper'],
	diary: ['top', 'upper'],
	request: ['top', 'upper'],
	stat: ['top', 'upper', 'middle'],
	proof: ['top', 'upper', 'middle'],
	walkthrough: ['top', 'upper', 'middle'],
	'tool-showcase': ['top', 'upper', 'middle'],
	outro: ['top', 'upper'],
};

export const resolveLayers = (layers: readonly Layer[], ctx: AnchorCtx, hamoudi?: {placement?: string; size?: string}, template?: string): ResolvedLayer[] => {
	const out: ResolvedLayer[] = layers.map((layer) => {
		const w = layerWindow(layer, ctx);
		const meta = componentMeta(layer.use);
		const props = {...(layer.props as Record<string, unknown>)};
		let row: Placement | null = null;
		const cat = meta?.category;
		if (cat !== 'camera' && cat !== 'hamoudi' && cat !== 'fx') {
			if (typeof props.y === 'string' && props.y !== 'auto' && (PLACEMENTS as readonly string[]).includes(props.y)) row = props.y as Placement;
			else if (props.y !== 'auto' && meta?.region) {
				const r = meta.region(props as never);
				if (r.h < 900) row = rowOfY(r.y + r.h / 2);
			}
		}
		return {layer, props, from: w.from, durationInFrames: w.durationInFrames, row, unresolved: w.unresolved};
	});
	// Hamoudi's own rows (he stands at the bottom; a hero in the centre also fills the middle)
	const hamoudiRows: Placement[] = !hamoudi || hamoudi.placement === 'hidden' ? [] : hamoudi.size === 'hero' && hamoudi.placement === 'center' ? ['lower', 'middle'] : ['lower'];
	const held: Placement[] = [...hamoudiRows, ...(template ? (TEMPLATE_ROWS[template] ?? ['top']) : [])];
	for (const r of out) {
		if (r.props.y !== 'auto') continue;
		const busy = (row: Placement) => held.includes(row) || out.some((o) => o !== r && o.row === row && overlaps(o, r));
		const row = AUTO_ORDER.find((x) => !busy(x)) ?? AUTO_ORDER.find((x) => !held.includes(x)) ?? AUTO_ORDER.find((x) => !hamoudiRows.includes(x)) ?? 'upper';
		r.row = row;
		r.props.y = row;
	}
	// hand-over inside a row
	const byStart = [...out].sort((a, b) => a.from - b.from);
	for (let i = 0; i < byStart.length; i++) {
		const a = byStart[i];
		if (!a.row) continue;
		const next = byStart.slice(i + 1).find((b) => b.row === a.row && b.from > a.from && b.from < a.from + a.durationInFrames);
		if (next) a.durationInFrames = Math.max(LAYER_FADE_OUT + 2, next.from + LAYER_HANDOVER - a.from);
	}
	return out;
};

/** 0..1 weight of a layer at frame f of its window (smoothstep in and out, as computeLayerWeight in Stickman MCP). */
export const layerWeight = (f: number, durationInFrames: number, fadeIn = LAYER_FADE_IN, fadeOut = LAYER_FADE_OUT): number => {
	if (f < 0 || f >= durationInFrames) return 0;
	let fi = fadeIn;
	let fo = fadeOut;
	if (fi + fo > durationInFrames) {
		const k = durationInFrames / (fi + fo);
		fi *= k;
		fo *= k;
	}
	const ss = (u: number) => {
		const t = Math.max(0, Math.min(1, u));
		return t * t * (3 - 2 * t);
	};
	const win = fi > 0 ? ss((f + 1) / fi) : 1;
	const wout = fo > 0 ? ss((durationInFrames - f) / fo) : 1;
	return Math.min(win, wout);
};
