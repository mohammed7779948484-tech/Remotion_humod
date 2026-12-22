/**
 * The independent film reviewer, after Huashu Motion's verification rules (skills/huashu-motion/references/
 * verification.md, MIT). It reviews the FINISHED video, not the maker's explanation: it gets the brief (title,
 * voice-over, on-screen text and where each proof comes from), timecoded frames every second, and the motion curve.
 * It must say where attention first drops ("where does it get boring?"), because a review that only asks right or
 * wrong never catches boring, and boring is what the viewer swipes away. Each problem: timecode, defect, severity,
 * and one of seven kinds (not explained, logic, unreadable, rough craft, monotone or uncontrolled rhythm, unmotivated
 * camera, technical fault). Scores are for the report; the work is fixing what blocks understanding, not chasing a
 * number. Skipped cleanly without Anthropic credentials, like the pre-render review.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import {betaZodOutputFormat} from '@anthropic-ai/sdk/helpers/beta/zod';
import {z} from 'zod';
import type {Script} from '../../src/schema';
import {run} from '../lib/exec';
import type {Issue} from '../lib/load-script';
import {modelReviewAvailable} from './review';

export const KINDS = ['not-explained', 'logic', 'unreadable', 'rough-craft', 'rhythm', 'unmotivated-camera', 'technical'] as const;

const FilmVerdictSchema = z.object({
	scores: z.object({clarity: z.number(), rhythm: z.number(), craft: z.number(), readability: z.number(), camera: z.number()}).describe('1–5 each'),
	firstDrop: z.object({at: z.string(), why: z.string()}).nullable().describe('The first moment attention drops (mm:ss), or null if it never does'),
	problems: z.array(z.object({at: z.string(), kind: z.enum(KINDS), severity: z.enum(['blocker', 'major', 'minor']), defect: z.string(), fix: z.string()})),
	coverage: z.string().describe('What was actually looked at and what could not be judged from stills'),
	summary: z.string(),
});
export type FilmVerdict = z.infer<typeof FilmVerdictSchema>;

/** Contact sheets of the final MP4: one frame per second, 6 per row, the timecode burned in (for the reviewer only). */
export const timecodedSheets = (mp4: string, outDir: string, durationSec: number): string[] => {
	const per = 24;
	const sheets: string[] = [];
	for (let start = 0, k = 0; start < durationSec; start += per, k++) {
		const out = path.join(outDir, `film-review-${k + 1}.jpg`);
		const n = Math.min(per, Math.ceil(durationSec - start));
		run('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-t', String(n), '-i', mp4, '-vf', `fps=1,scale=270:480,drawtext=text='%{pts\\:hms\\:${start}}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x${Math.ceil(n / 6)}`, '-frames:v', '1', '-q:v', '4', out]);
		sheets.push(out);
	}
	return sheets;
};

export const filmReview = async (mp4: string, script: Script, motion: {fastShare: number; perSecond: number[]}, outDir: string, log: (s: string) => void): Promise<{verdict: FilmVerdict | null; note: string; sha: string}> => {
	const sha = crypto.createHash('sha256').update(fs.readFileSync(mp4)).digest('hex').slice(0, 16);
	if (process.env.HAMOUDI_REVIEW === 'off') return {verdict: null, note: 'skipped (HAMOUDI_REVIEW=off)', sha};
	if (!modelReviewAvailable()) return {verdict: null, note: 'skipped (no Anthropic credentials)', sha};
	const dur = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString());
	const sheets = timecodedSheets(mp4, outDir, dur);
	const brief = [
		`Title: ${script.meta.title}`,
		'Scenes (template · voice-over · on-screen text · proof source):',
		...script.scenes.map((s, i) => `${i + 1}. [${s.template}] voice: ${s.voiceover || '-'} | screen: ${s.screen.kicker ?? ''} ${s.screen.headline} ${s.screen.sub ?? ''} | proof: ${(s.props as {proof?: {src?: string}})?.proof?.src ?? '-'}`),
		`Motion curve (largest frame change per second, grey 0–255): ${motion.perSecond.map((x, i) => `${i}s:${x ?? 0}`).join(' ')}`,
		`Share of in-shot frames that move fast: ${(motion.fastShare * 100).toFixed(1)} % (films approved by a human measured ≥ 6.8 %).`,
	].join('\n');
	const client = new Anthropic();
	try {
		const response = await client.beta.messages.parse({
			model: 'claude-opus-5-5',
			max_tokens: 16000,
			betas: ['server-side-fallback-2026-07-01'],
			fallbacks: 'default',
			output_config: {effort: 'high', format: betaZodOutputFormat(FilmVerdictSchema)},
			system:
				'You are an independent reviewer of a finished vertical short (Arabic, an AI-tools channel with a small mascot). You did not make it and do not get the maker\'s explanation. You get the brief and timecoded frames (one per second). Judge what a viewer experiences. Always answer: where does attention first drop, where does it go flat. Name each problem with its timecode, the defect, severity and one kind: not-explained, logic, unreadable, rough-craft, rhythm, unmotivated-camera, technical. Say what you could not judge from stills (motion between frames, sound). Do not chase a high score; report what blocks understanding first.',
			messages: [
				{
					role: 'user',
					content: [...sheets.map((s) => ({type: 'image' as const, source: {type: 'base64' as const, media_type: 'image/jpeg' as const, data: fs.readFileSync(s).toString('base64')}})), {type: 'text' as const, text: brief}],
				},
			],
		});
		if (response.stop_reason === 'refusal') return {verdict: null, note: 'skipped (model declined the review)', sha};
		return {verdict: response.parsed_output ?? null, note: response.parsed_output ? `independent review of ${path.basename(mp4)} (sha ${sha})` : 'model answer could not be parsed', sha};
	} catch (e) {
		if (e instanceof Anthropic.APIError || e instanceof Anthropic.APIConnectionError) {
			log(`  film review: ${e.message.slice(0, 120)}`);
			return {verdict: null, note: 'skipped (API error)', sha};
		}
		throw e;
	}
};

export const filmIssues = (v: FilmVerdict | null): Issue[] =>
	v ? v.problems.map((p) => ({severity: p.severity === 'blocker' ? ('error' as const) : ('warning' as const), where: `film ${p.at}`, message: `${p.kind}: ${p.defect} → ${p.fix}`})) : [];
