import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'riso-hit',
	category: 'fx',
	title: 'Riso misregistration hit',
	summary: 'The title slams to a stop and in that instant splits into two ink plates (teal and coral) that are out of register; they shake twice and snap into register with a hard "thack".',
	when: 'One or two peak hits per video on a title: «مجاني. بالكامل.»',
	defaultSec: 2.2,
	props: z.object({
		text: z.string().min(1).max(24),
		y: PlacementSchema.default('middle'),
		size: z.number().min(70).max(160).default(120),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - p.size, w: 960, h: p.size * 2}),
	sfx: () => [{at: 0.2, sfx: 'stamp', volume: 0.6}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/riso-print-hits.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'مجاني بالكامل'},
});
