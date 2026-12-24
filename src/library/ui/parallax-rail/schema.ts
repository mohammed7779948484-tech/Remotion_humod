import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'parallax-rail',
	category: 'ui',
	title: 'Parallax rail',
	summary: 'A sideways glide over three layers moving at three different speeds (back slow, middle, front fast) builds real depth from flat cards; when the rail settles, the hero card in the middle rises a little and lights up.',
	when: 'Giving flat screenshots or a list of tools thickness: «وفيه بعد…».',
	defaultSec: 3.6,
	props: z.object({
		cards: z.array(z.string().min(1).max(14)).min(3).max(7),
		hero: z.number().int().min(0).max(6).default(1),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 0, y: PLACEMENT_Y[p.y] - 300, w: 1080, h: 600}),
	sfx: () => [{at: 0, sfx: 'slide-panel', volume: 0.35}, {at: 2.1, sfx: 'notify-lift', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/camera/depth-layer-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: ['Canva', 'Notion', 'Claude', 'Gamma', 'Suno'], hero: 2},
});
