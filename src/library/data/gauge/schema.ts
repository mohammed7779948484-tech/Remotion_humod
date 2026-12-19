import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'gauge',
	category: 'data',
	title: 'Gauge readout',
	summary: 'A half-circle gauge: ticks draw in, the needle swings past the value and settles back with the number counting beside it.',
	when: 'A score or a percentage: «دقة 94%»، «وفرت 80% من الوقت». Real numbers only.',
	defaultSec: 2.6,
	props: z.object({
		value: z.number(),
		max: z.number().positive().default(100),
		unit: z.string().max(8).default('%'),
		label: z.string().max(40).optional(),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 330, w: 800, h: 560}),
	sfx: () => [{at: 0.3, sfx: 'riser', volume: 0.25}, {at: 1.2, sfx: 'success-done', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/data/gauge-readout-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {value: 94, label: 'دقة الترجمة'},
});
