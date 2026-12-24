import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'clone-echo',
	category: 'ui',
	title: 'Clone echo',
	summary: 'The main card instantly copies itself into seven see-through clones lined up diagonally into depth, holds a beat, then they all rush back into the original, which bounces once.',
	when: '«ويسوي نسخ كثيرة بضغطة»: duplicating, batching, scale.',
	defaultSec: 2.6,
	props: z.object({
		title: z.string().min(1).max(20),
		body: z.string().max(30).default(''),
		count: z.number().int().min(3).max(9).default(7),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 300, w: 800, h: 600}),
	sfx: () => [{at: 0.3, sfx: 'shutter', volume: 0.5}, {at: 1.6, sfx: 'swoosh-in', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/cloner-depth-echo.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'منشور', body: 'نسخة لكل منصة', count: 7},
});
