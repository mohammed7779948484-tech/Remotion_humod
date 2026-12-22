import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'type-filter',
	category: 'ui',
	title: 'Type to filter',
	summary: 'A search field types a query; the list under it narrows as each letter arrives until one result is left, which lifts and gets a teal edge.',
	when: 'Finding a tool or a setting: «اكتب: ترجمة» and the list shrinks to the one you want.',
	defaultSec: 3.6,
	props: z.object({
		query: z.string().min(1).max(20),
		items: z.array(z.string().min(1).max(26)).min(3).max(7),
		/** The item that stays (index). */
		match: z.number().int().min(0).max(6),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 300, w: 860, h: 680}),
	sfx: (p) => [...p.query].filter((_, i) => i % 2 === 0).map((_, i) => ({at: 0.4 + i * 0.16, sfx: 'type-key' as const, volume: 0.3})),
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/type-and-filter.md', license: 'Apache-2.0', how: 'recipe'},
	example: {query: 'ترجمة', items: ['تلخيص', 'كتابة', 'ترجمة', 'تصميم', 'برمجة'], match: 2},
});
