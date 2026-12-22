import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'timeline-travel',
	category: 'data',
	title: 'Timeline travel',
	summary: 'A horizontal time axis slides past (right to left, RTL): at each tick a card stands up and holds briefly; the last tick brakes hard and pushes in.',
	when: 'Steps or versions over time: «٢٠٢٢ … ٢٠٢٤ … اليوم», the history of a tool, a plan by days.',
	defaultSec: 4,
	props: z.object({
		steps: z.array(z.object({tick: z.string().min(1).max(10), label: z.string().min(1).max(22)})).min(2).max(5),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 260, w: 960, h: 520}),
	sfx: (p) => p.steps.map((_, i) => ({at: 0.3 + i * 0.75, sfx: 'tick-soft' as const, volume: 0.45})),
	source: {project: 'video-shotcraft', path: 'references/shots/data/timeline-travel.md', license: 'Apache-2.0', how: 'recipe'},
	example: {steps: [{tick: '٢٠٢٢', label: 'أول نسخة'}, {tick: '٢٠٢٤', label: 'صار يشوف الصور'}, {tick: 'اليوم', label: 'يشتغل عنك'}]},
});
