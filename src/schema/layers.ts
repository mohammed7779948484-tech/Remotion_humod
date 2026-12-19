import {z} from 'zod';
import {COMPONENT_SCHEMAS, LAYER_SCHEMAS} from '../library/_registry/schemas';
import type {Anchor, ComponentSchemaDef} from './component';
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

const ANCHOR = /^(.*?)(?:#(\d+))?\s*([+-]\s*\d+(?:\.\d+)?)?$/;

/** Start and end (seconds from the voice start) of every word: real timings or an even estimate. */
export const wordTimes = (ctx: AnchorCtx): {key: string; start: number; end: number}[] => {
	if (ctx.words && ctx.words.length) return ctx.words.map((w) => ({key: wordKey(w.text), start: w.startMs / 1000, end: w.endMs / 1000}));
	const words = splitWords(ctx.voiceover);
	const speech = words.length / 1.75 / (ctx.rate || 1);
	return words.map((w, i) => ({key: wordKey(w), start: (i / words.length) * speech, end: ((i + 1) / words.length) * speech}));
};

/** Frame (inside the scene) of an anchor. Unknown words fall back to the scene start (QA reports them). */
export const anchorFrame = (a: Anchor, ctx: AnchorCtx, which: 'start' | 'end' = 'start'): {frame: number; ok: boolean} => {
	const clampF = (f: number) => Math.max(0, Math.min(ctx.durationInFrames - 1, Math.round(f)));
	if (typeof a === 'number') return {frame: clampF(a * ctx.fps), ok: true};
	const m = ANCHOR.exec(a.trim());
	const name = (m?.[1] ?? a).trim();
	const nth = m?.[2] ? Number(m[2]) : 1;
	const off = m?.[3] ? Number(m[3].replace(/\s/g, '')) : 0;
	const times = wordTimes(ctx);
	const voiceEnd = times.length ? times[times.length - 1].end : 0;
	const v = (sec: number) => clampF(ctx.voiceStartFrame + (sec + off) * ctx.fps);
	if (name === 'start') return {frame: clampF(off * ctx.fps), ok: true};
	if (name === 'end') return {frame: clampF(ctx.durationInFrames + off * ctx.fps), ok: true};
	if (name === 'voice') return {frame: v(0), ok: true};
	if (name === 'voice-end') return {frame: v(voiceEnd), ok: true};
	const key = wordKey(name);
	const hits = times.filter((t) => t.key === key || (key.length >= 3 && t.key.includes(key)));
	const hit = hits[nth - 1];
	if (!hit) return {frame: clampF(off * ctx.fps), ok: false};
	return {frame: v(which === 'start' ? hit.start : hit.end), ok: true};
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
