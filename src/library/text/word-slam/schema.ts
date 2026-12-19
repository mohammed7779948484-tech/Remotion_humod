import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-slam',
	category: 'text',
	title: 'Lead word slam',
	summary: 'One lead word arrives huge in the centre, pushes in, then shrinks and slides into its place while the rest of the line assembles word by word (RTL).',
	when: 'The hook or a punch line where one word carries the meaning: «مجاناً»، «دقيقة»، «بدون خبرة».',
	defaultSec: 2.6,
	props: z.object({
		/** The whole line (2–6 words, dialect). */
		text: z.string().min(1),
		/** The word that slams in first (must be a word of `text`; default: the first). */
		lead: z.string().optional(),
		y: PlacementSchema,
		size: z.number().min(64).max(160).default(112),
		/** The lead word in teal (rare). */
		accent: z.boolean().default(true),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 120, w: 920, h: 240}),
	sfx: () => [
		{at: 0, sfx: 'boom-short', volume: 0.8},
		{at: 0.45, sfx: 'whoosh-soft', volume: 0.5},
	],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/lead-word-zoom-assemble.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'سيرتك جاهزة في دقيقة', lead: 'دقيقة', y: 'upper'},
});
