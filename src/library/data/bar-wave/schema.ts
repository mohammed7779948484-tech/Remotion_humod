import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'bar-wave',
	category: 'data',
	title: 'Bars with a staggered gradient',
	summary: 'Six bars enter with time staggered AND four properties laid as gradients from first to last (height, hue, offset, blur); on the second beat the stagger origin moves to the centre and a pulse runs out from the middle.',
	when: 'A quick sense of "growing" without exact numbers; a rhythm beat behind a line.',
	defaultSec: 2.6,
	props: z.object({
		values: z.array(z.number().min(0).max(100)).min(3).max(8).default([30, 45, 60, 72, 86, 100]),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 260, w: 800, h: 520}),
	sfx: () => [{at: 0, sfx: 'tick-soft', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/value-stagger-gradient.md', license: 'Apache-2.0', how: 'recipe'},
	example: {values: [30, 45, 60, 72, 86, 100]},
});
