import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'sakuga-dash',
	category: 'ui',
	title: 'Flipbook steps, then a dash',
	summary: 'A card moves in jerky flipbook steps (one pose every 3 frames, "on threes"); at the climax it switches to every-frame smooth motion and dashes to its mark — the sudden change of frame rate is the show.',
	when: 'A card or a number crossing the finish line with a punch: «ووصل!».',
	defaultSec: 2.4,
	props: z.object({
		text: z.string().min(1).max(18),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 150, w: 960, h: 300}),
	sfx: () => [{at: 1.0, sfx: 'whoosh-fast', volume: 0.45}, {at: 1.2, sfx: 'impact-punch', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/sakuga-timing-shift.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'وصلنا ١٠٠٠ مشترك'},
});
