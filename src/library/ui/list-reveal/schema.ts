import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'list-reveal',
	category: 'ui',
	title: 'List reveal (checklist)',
	summary: 'A vertical list of 2–6 items: each one scales into place 10 frames after the previous with a soft overshoot and a teal check, while the whole list drifts up slowly — two unrelated motions.',
	when: 'Steps, requirements or features as a list: «تحتاج: حساب، ملف، دقيقة». Keep items short.',
	defaultSec: 3,
	props: z.object({
		title: z.string().max(32).optional(),
		items: z.array(z.string().min(1).max(34)).min(2).max(6),
		/** Item index that stays highlighted at the end (optional). */
		highlight: z.number().int().min(0).max(5).optional(),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - (p.items.length * 118 + (p.title ? 90 : 0)) / 2, w: 860, h: p.items.length * 118 + (p.title ? 90 : 0)}),
	sfx: (p) => p.items.map((_, i) => ({at: (6 + i * 10) / 30, sfx: 'tick-glass' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/list-reveal.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'تحتاج بس', items: ['حساب مجاني', 'صورة السيرة', 'دقيقة من وقتك'], highlight: 2},
});
