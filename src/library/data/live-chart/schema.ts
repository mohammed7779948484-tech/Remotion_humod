import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'live-chart',
	category: 'data',
	title: 'Live chart',
	summary: 'Three living charts: stream (an oscilloscope line written in real time at its right end with a sudden spike), swarm (a crowd of dots migrates in three acts and gathers into a number), rescale (a new value shoots out of the frame and forces the y axis to rescale).',
	when: 'Data that is alive: «كل لحظة يدخل طلب»، «كل نقطة شخص»، «النمو ما عاد يكفيه الرسم».',
	defaultSec: 3.6,
	props: z.object({
		mode: z.enum(['stream', 'swarm', 'rescale']).default('rescale'),
		/** Swarm: how many dots (one per person) and the final number shown. */
		count: z.number().int().min(20).max(200).default(120),
		label: z.string().max(24).default(''),
		values: z.array(z.number().min(0)).min(3).max(8).default([10, 14, 12, 18, 22, 60]),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 320, w: 920, h: 640}),
	sfx: (p) => [{at: p.mode === 'rescale' ? 1.6 : 1.2, sfx: p.mode === 'rescale' ? 'impact-punch' as const : 'success-rise' as const, volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/data/chart-live-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {mode: 'rescale', values: [10, 14, 12, 18, 22, 60], label: 'المشتركين'},
});
