import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'freeze-note',
	category: 'ui',
	title: 'Freeze and annotate',
	summary: 'A flowing row of cards glides past; the motion freezes, a hand-drawn circle and a short note mark the one that matters; then everything thaws and keeps flowing.',
	when: 'Stopping on one item in a stream so people can see it: «شفتها؟ هذي».',
	defaultSec: 3.6,
	props: z.object({
		cards: z.array(z.string().min(1).max(14)).min(3).max(8),
		pick: z.number().int().min(0).max(7).default(2),
		note: z.string().max(18).default(''),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 0, y: PLACEMENT_Y[p.y] - 260, w: 1080, h: 520}),
	sfx: () => [{at: 1.0, sfx: 'record-scratch', volume: 0.35}, {at: 1.2, sfx: 'swipe', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/speed-ramp-freeze.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: ['أداة ١', 'أداة ٢', 'الأفضل', 'أداة ٤', 'أداة ٥', 'أداة ٦'], pick: 2, note: 'هذي!'},
});
