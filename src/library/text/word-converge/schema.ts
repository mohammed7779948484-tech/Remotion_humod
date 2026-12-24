import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-converge',
	category: 'text',
	title: 'Two words converge',
	summary: 'Two words pinned at the two sides of the frame; the second one swaps by hard cuts without moving; on the last swap both glide once to the centre and lock into a phrase, and a small line fades in under them.',
	when: '«جديد: ترجمة / تلخيص / فيديو» → «جديد: فيديو». A headline with a list of features.',
	defaultSec: 3.4,
	props: z.object({
		left: z.string().min(1).max(10),
		rights: z.array(z.string().min(1).max(12)).min(1).max(5),
		sub: z.string().max(40).optional(),
		every: z.number().min(0.3).max(1.2).default(0.5),
		y: PlacementSchema,
		size: z.number().min(64).max(120).default(92),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - p.size, w: 960, h: p.size * 2.4}),
	sfx: (p) => p.rights.map((_, i) => ({at: i * p.every, sfx: 'click-snap' as const, volume: 0.4})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/text-column-converge.md', license: 'Apache-2.0', how: 'recipe'},
	example: {left: 'جديد', rights: ['ترجمة', 'تلخيص', 'فيديو'], sub: 'كلها في أداة وحدة'},
});
