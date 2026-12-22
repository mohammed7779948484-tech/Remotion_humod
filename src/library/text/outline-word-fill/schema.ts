import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'outline-word-fill',
	category: 'text',
	title: 'Outline word, then solid',
	summary: 'A hollow word shrinks from 3.2× into place, a dashed circle closes in around it and turns, two dashed lines reach in from the edges; then the word switches to solid white in ONE frame.',
	when: 'One word that must land like a nail on a beat: «جاهز»، «خلاص»، «مجانًا». Once per video.',
	defaultSec: 2.6,
	props: z.object({
		word: z.string().min(1).max(14),
		y: PlacementSchema.default('middle'),
		size: z.number().min(90).max(200).default(150),
	}),
	region: (p) => ({x: 120, y: PLACEMENT_Y[p.y] - 320, w: 840, h: 640}),
	sfx: () => [{at: 0, sfx: 'whoosh-fast', volume: 0.5}, {at: 1.2, sfx: 'impact-punch', volume: 0.7}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/outline-word-fill.md', license: 'Apache-2.0', how: 'recipe'},
	example: {word: 'جاهز'},
});
