import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'pill-slot',
	category: 'text',
	title: 'Pill slot (one sentence, many endings)',
	summary: 'A fixed stem with a pill badge slot: every ~0.7 s the pill rolls to the next phrase like a slot machine (the old one flies up and speeds away, the new one slides up out of a blur); optionally ends on a closing phrase without a pill.',
	when: 'Listing what one tool does inside ONE sentence: «يقدر ___» (يلخص، يترجم، يكتب) — faster than a list.',
	defaultSec: 3.4,
	props: z.object({
		stem: z.string().min(1).max(24),
		items: z.array(z.string().min(1).max(18)).min(2).max(6),
		/** The closing phrase that replaces the pill at the end (optional). */
		final: z.string().max(24).optional(),
		y: PlacementSchema,
		size: z.number().min(56).max(110).default(80),
		every: z.number().min(0.45).max(1.4).default(0.7),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2}),
	sfx: (p) => p.items.map((_, i) => ({at: 0.4 + i * p.every, sfx: 'click-soft' as const, volume: 0.4})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/pill-slot-cycle.md', license: 'Apache-2.0', how: 'recipe'},
	example: {stem: 'يقدر', items: ['يلخص', 'يترجم', 'يكتب لك'], final: 'كل شي'},
});
