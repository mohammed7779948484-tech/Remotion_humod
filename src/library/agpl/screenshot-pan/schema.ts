/*
 * Hamoudi wrapper for OpenMontage ScreenshotScene. AGPL-3.0 (see ../_openmontage/NOTICE.md and LICENSE).
 */
import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

const P = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]);
const R = z.object({x: z.number().min(0).max(1), y: z.number().min(0).max(1), w: z.number().min(0).max(1), h: z.number().min(0).max(1)});
const Step = z.discriminatedUnion('kind', [
	z.object({kind: z.literal('cursor_move'), to: P, durationSeconds: z.number().optional()}),
	z.object({kind: z.literal('click_pulse'), at: P.optional(), durationSeconds: z.number().optional()}),
	z.object({kind: z.literal('type_into'), region: R, text: z.string(), typeSpeed: z.number().optional(), fontSize: z.number().optional()}),
	z.object({kind: z.literal('bubble_append'), region: R, text: z.string(), role: z.enum(['user', 'assistant']).optional(), durationSeconds: z.number().optional(), stream: z.boolean().optional()}),
	z.object({kind: z.literal('typing_dots'), at: P, durationSeconds: z.number().optional()}),
	z.object({kind: z.literal('highlight_box'), region: R, durationSeconds: z.number().optional(), pulses: z.number().optional()}),
	z.object({kind: z.literal('callout_balloon'), anchor: P, text: z.string(), position: z.enum(['top', 'bottom', 'left', 'right']).optional(), durationSeconds: z.number().optional()}),
	z.object({kind: z.literal('pause'), seconds: z.number()}),
]);

export default defineComponentSchema({
	id: 'screenshot-pan',
	category: 'media',
	title: 'Live screenshot (cursor, typing, highlights)',
	summary: 'A REAL screenshot becomes a fake screen recording: scripted cursor moves, click pulses, typing into a field, chat bubbles, highlight boxes and callouts, at 0–1 coordinates of the image.',
	when: 'Proof and walkthroughs from a real screenshot when no screen recording exists. Never invent results: the image must be real.',
	defaultSec: 6,
	props: z.object({
		image: LayerAssetSchema,
		/** Natural pixel size of the image (for exact overlay placement). Phone screenshots: e.g. 1179×2556. */
		imageSize: z.object({width: z.number(), height: z.number()}).default({width: 1179, height: 2556}),
		steps: z.array(Step).min(1).max(20),
		/** Frame the screen inside the video (0.86 = a framed screen with margins; 1 = full frame). */
		scale: z.number().min(0.6).max(1).default(0.86),
	}),
	region: () => ({x: 76, y: 134, w: 928, h: 1652}),
	sfx: (p) => {
		let t = 0;
		const out: {at: number; sfx: 'click-mouse' | 'type-key' | 'notify-pop'}[] = [];
		for (const s of p.steps) {
			const d = s.kind === 'pause' ? s.seconds : s.kind === 'type_into' ? s.text.length * (s.typeSpeed ?? 0.04) + 0.25 : (s.durationSeconds ?? (s.kind === 'cursor_move' ? 0.9 : s.kind === 'click_pulse' ? 0.45 : 0.9));
			if (s.kind === 'click_pulse') out.push({at: t, sfx: 'click-mouse'});
			if (s.kind === 'type_into') out.push({at: t, sfx: 'type-key'});
			if (s.kind === 'bubble_append') out.push({at: t, sfx: 'notify-pop'});
			if (s.kind !== 'highlight_box' && s.kind !== 'callout_balloon') t += d;
		}
		return out;
	},
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/ScreenshotScene.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {image: 'episodes/0001-arabic-cv/proof.png', steps: [{kind: 'cursor_move', to: [0.5, 0.6]}, {kind: 'click_pulse'}, {kind: 'highlight_box', region: {x: 0.1, y: 0.2, w: 0.8, h: 0.2}}]},
});
