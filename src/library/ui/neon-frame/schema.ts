import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'neon-frame',
	category: 'ui',
	title: 'Neon frame draws first',
	summary: 'A neon frame in perspective draws itself from one edge (both ends running), the page inside goes from dark to lit, and its parts drop onto it from above with matching soft shadows. orbit: the camera swings around the page while everything lands at once.',
	when: 'Presenting a screen or a page as the hero: the main screen of a new tool, a result page.',
	defaultSec: 3.2,
	props: z.object({
		title: z.string().min(1).max(24),
		lines: z.array(z.string().max(30)).max(4).default([]),
		variant: z.enum(['forerun', 'orbit']).default('forerun'),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 380, w: 860, h: 760}),
	sfx: () => [{at: 0, sfx: 'riser', volume: 0.35}, {at: 0.7, sfx: 'click-snap', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/neon-frame-forerun.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'لوحة التحكم', lines: ['المهام اليوم', 'آخر الملفات', 'الإحصاءات']},
});
