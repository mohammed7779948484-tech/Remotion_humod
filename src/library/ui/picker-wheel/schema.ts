import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'picker-wheel',
	category: 'ui',
	title: 'Vertical picker',
	summary: 'A phone-style vertical picker: the focus pill never moves, the items pass through it; each one decelerates (outQuint) and snaps, then stays truly still for a few frames; distance from the centre sets opacity, size and grey; on landing the pill breathes in scaleY.',
	when: 'Naming features or use cases one by one: «للطلاب… للمصممين… للتجار».',
	defaultSec: 3.6,
	props: z.object({
		items: z.array(z.string().min(1).max(18)).min(3).max(7),
		every: z.number().min(0.4).max(1.2).default(0.6),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 300, w: 800, h: 600}),
	sfx: (p) => p.items.slice(1).map((_, i) => ({at: (i + 1) * p.every, sfx: 'tick-soft' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/picker-carousel-feature-cycle.md', license: 'Apache-2.0', how: 'recipe'},
	example: {items: ['للطلاب', 'للمصممين', 'للتجار', 'للمبرمجين', 'للمعلمين']},
});
