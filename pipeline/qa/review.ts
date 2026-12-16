/**
 * Automated review of the contact sheet against the philosophy checklist.
 *
 * 1. Deterministic image checks (always): per QA still, measure teal rarity, saturated red, pure
 *    black and navy dominance straight from the pixels. No network, no model.
 * 2. Model review (when credentials exist): Claude looks at the contact sheet + the on-screen text
 *    and answers each checklist item pass/fail with a note (structured output). Runs on the
 *    default model; refusals fall back server-side. Skipped cleanly without credentials.
 */
import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import {betaZodOutputFormat} from '@anthropic-ai/sdk/helpers/beta/zod';
import {z} from 'zod';
import type {Script} from '../../src/schema';
import {run} from '../lib/exec';
import type {Issue} from '../lib/load-script';

const rgbToHsv = (r: number, g: number, b: number) => {
	const mx = Math.max(r, g, b);
	const mn = Math.min(r, g, b);
	const d = mx - mn;
	let h = 0;
	if (d) {
		if (mx === r) h = ((g - b) / d) % 6;
		else if (mx === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h *= 60;
		if (h < 0) h += 360;
	}
	return {h, s: mx ? d / mx : 0, v: mx / 255};
};

export type PixelStats = {teal: number; red: number; black: number; navy: number};

/** Pixel ratios for one image (decoded at 270×480 by ffmpeg). */
export const pixelStats = (image: string): PixelStats => {
	const w = 270;
	const h = 480;
	const raw = run('ffmpeg', ['-v', 'error', '-i', image, '-vf', `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
	let teal = 0;
	let red = 0;
	let black = 0;
	let navy = 0;
	const n = w * h;
	for (let i = 0; i < n; i++) {
		const r = raw[i * 3];
		const g = raw[i * 3 + 1];
		const b = raw[i * 3 + 2];
		const {h: hue, s, v} = rgbToHsv(r, g, b);
		if (hue >= 160 && hue <= 182 && s > 0.45 && v > 0.55) teal++;
		if ((hue < 10 || hue > 350) && s > 0.75 && v > 0.45) red++;
		if (0.2126 * r + 0.7152 * g + 0.0722 * b < 7) black++;
		if (b > r && b >= g && v < 0.32 && s > 0.3) navy++;
	}
	return {teal: teal / n, red: red / n, black: black / n, navy: navy / n};
};

/** Philosophy rules that pixels can verify. Thresholds are deliberately loose: they catch real drift, not taste. */
export const imageQa = (stills: {sceneId: string; template: string; file: string}[]): {issues: Issue[]; stats: Record<string, PixelStats>} => {
	const issues: Issue[] = [];
	const stats: Record<string, PixelStats> = {};
	for (const s of stills) {
		const p = pixelStats(s.file);
		stats[s.sceneId] = p;
		const where = `review ${s.sceneId}`;
		if (p.teal > 0.07) issues.push({severity: 'warning', where, message: `teal covers ${(p.teal * 100).toFixed(1)} % of the frame; teal must stay rare (one word, 1–2 elements)`});
		if (p.red > 0.004 && s.template !== 'failure') issues.push({severity: 'warning', where, message: `saturated red covers ${(p.red * 100).toFixed(1)} %; the channel never uses red (coral only for failure)`});
		if (p.black > 0.03) issues.push({severity: 'warning', where, message: `pure black covers ${(p.black * 100).toFixed(1)} %; the background is navy, never black`});
		if (p.navy < 0.25) issues.push({severity: 'warning', where, message: `navy covers only ${(p.navy * 100).toFixed(0)} %; the frame drifts from the navy background`});
	}
	return {issues, stats};
};

/** The philosophy checklist the model answers (agent/01-philosophy/philosophy.md). */
export const CHECKLIST = [
	{id: 'one-idea', text: 'Each screen shows ONE idea: a small kicker, a big 2–4 word headline, an optional small sub-line.'},
	{id: 'teal-rare', text: 'Teal is rare: at most one teal word per headline and one or two teal elements per screen.'},
	{id: 'colors', text: 'Navy background; no black backgrounds, no red; coral only in failure moments.'},
	{id: 'text-in-cards', text: 'Text sits in cards or bubbles, not floating loose over busy visuals.'},
	{id: 'hamoudi', text: 'Hamoudi (the cream cube with a screen face) is small (under ~15 % of the frame), centre or left, never in the bottom 20 %.'},
	{id: 'readable', text: 'All text is readable at phone size and not covered by the Reels UI overlay (bottom bar, right icon rail).'},
	{id: 'no-symbols', text: 'No national symbols, flags, landmarks or political/religious imagery.'},
	{id: 'no-live-name', text: 'The name «حمّودي» does not appear as live text.'},
	{id: 'dialect', text: 'On-screen Arabic is short, simple dialect (Gulf/Yemeni-friendly), not formal فصحى; numbers are exact.'},
	{id: 'proof-honest', text: 'If a proof/screenshot appears, it is clearly framed as proof; a stand-in is visibly labelled «صورة تجريبية».'},
] as const;

const VerdictSchema = z.object({
	items: z.array(z.object({id: z.string(), pass: z.boolean(), note: z.string()})),
	summary: z.string(),
});
export type ReviewVerdict = z.infer<typeof VerdictSchema>;

export const modelReviewAvailable = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE || fs.existsSync(`${process.env.HOME}/.config/anthropic`));

/** Claude reviews the contact sheet against CHECKLIST. Returns null when skipped. */
export const modelReview = async (contactSheet: string, script: Script, log: (s: string) => void): Promise<{verdict: ReviewVerdict | null; note: string}> => {
	if (process.env.HAMOUDI_REVIEW === 'off') return {verdict: null, note: 'skipped (HAMOUDI_REVIEW=off)'};
	if (!modelReviewAvailable()) return {verdict: null, note: 'skipped (no Anthropic credentials: run `ant auth login` or set ANTHROPIC_API_KEY)'};
	const onScreen = script.scenes.map((s, i) => `${i + 1}. [${s.template}] kicker: ${s.screen.kicker ?? '-'} | headline: ${s.screen.headline} | accent: ${s.screen.accent ?? '-'} | sub: ${s.screen.sub ?? '-'}`).join('\n');
	const client = new Anthropic();
	try {
		const response = await client.beta.messages.parse({
			model: 'claude-opus-5-5',
			max_tokens: 16000,
			betas: ['server-side-fallback-2026-07-01'],
			fallbacks: 'default',
			output_config: {effort: 'medium', format: betaZodOutputFormat(VerdictSchema)},
			system:
				'You review vertical short-form video frames for an Arabic AI-tools channel against its brand checklist. The image is a contact sheet: one late frame per scene, left to right then top to bottom, with the Instagram Reels interface overlaid at 40 % opacity (that overlay is NOT part of the video). Judge only what you can see; when unsure, pass with a note. Answer every checklist item exactly once using its id.',
			messages: [
				{
					role: 'user',
					content: [
						{type: 'image', source: {type: 'base64', media_type: 'image/jpeg', data: fs.readFileSync(contactSheet).toString('base64')}},
						{type: 'text', text: `On-screen text per scene:\n${onScreen}\n\nChecklist:\n${CHECKLIST.map((c) => `- ${c.id}: ${c.text}`).join('\n')}`},
					],
				},
			],
		});
		if (response.stop_reason === 'refusal') return {verdict: null, note: 'skipped (model declined the review)'};
		return {verdict: response.parsed_output ?? null, note: response.parsed_output ? `claude-opus-5-5 (served by ${response.model})` : 'model answer could not be parsed'};
	} catch (e) {
		if (e instanceof Anthropic.AuthenticationError) return {verdict: null, note: 'skipped (Anthropic credentials rejected)'};
		if (e instanceof Anthropic.APIConnectionError) return {verdict: null, note: 'skipped (api.anthropic.com unreachable)'};
		if (e instanceof Anthropic.APIError) {
			log(`  review: API error ${e.status}`);
			return {verdict: null, note: `skipped (API error ${e.status})`};
		}
		throw e;
	}
};

export const verdictIssues = (v: ReviewVerdict | null): Issue[] => (v ? v.items.filter((i) => !i.pass).map((i) => ({severity: 'warning' as const, where: `review ${i.id}`, message: i.note})) : []);
