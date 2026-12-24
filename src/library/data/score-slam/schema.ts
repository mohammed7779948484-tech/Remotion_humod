import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'score-slam',
	category: 'data',
	title: 'Score slams down',
	summary: 'The hero number drops from above with a hard ease-in, stops dead in one frame and sends a shockwave: the cards next to it jolt outward, dust lines burst, then everything settles and holds.',
	when: 'The big number of the video: «وفّر ١٠ ساعات بالأسبوع».',
	defaultSec: 2.6,
	props: z.object({
		value: z.string().min(1).max(10),
		label: z.string().max(24).default(''),
		neighbours: z.array(z.string().min(1).max(12)).max(2).default([]),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 280, w: 960, h: 560}),
	sfx: () => [{at: 0.25, sfx: 'impact-punch', volume: 0.6}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/slam-entrance-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {value: '١٠ ساعات', label: 'توفير كل أسبوع', neighbours: ['قبل', 'بعد']},
});
