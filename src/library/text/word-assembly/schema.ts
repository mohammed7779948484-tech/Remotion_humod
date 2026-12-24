import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-assembly',
	category: 'text',
	title: 'Words drift together',
	summary: 'The words of a line start scattered (offset, rotated, faded) and drift to their places with soft staggered easing until the line is assembled; or they flow in one by one along a curved path.',
	when: 'A line that should feel "put together": «كل الأدوات في مكان واحد».',
	defaultSec: 2.8,
	props: z.object({
		text: z.string().min(1).max(48),
		mode: z.enum(['drift', 'path']).default('drift'),
		y: PlacementSchema,
		size: z.number().min(56).max(130).default(90),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2.4}),
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/type-assembly-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'كل الأدوات في مكان واحد'},
});
