import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'countdown',
	category: 'text',
	title: 'Arc countdown',
	summary: 'Numbers on a dial arc swing in with a spring and stop on the final number, which lifts and settles with a label.',
	when: '«3 خطوات بس»، «5 أدوات»، a countdown before a reveal.',
	defaultSec: 2.4,
	props: z.object({
		/** The number that lands on top. */
		value: z.number().int().min(0).max(99),
		label: z.string().max(40).optional(),
		y: PlacementSchema,
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 300, w: 800, h: 520}),
	sfx: () => [
		{at: 0.15, sfx: 'tick-soft', volume: 0.6},
		{at: 0.3, sfx: 'tick-soft', volume: 0.6},
		{at: 0.45, sfx: 'tick-soft', volume: 0.6},
		{at: 0.9, sfx: 'countdown-go', volume: 0.55},
	],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/countdown-arc-scatter.md', license: 'Apache-2.0', how: 'recipe'},
	example: {value: 3, label: 'خطوات بس'},
});
