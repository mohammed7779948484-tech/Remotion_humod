import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'blur-slide',
	category: 'text',
	title: 'Blur slide (default title reveal)',
	summary: 'Words float up out of focus one by one: y, blur and opacity share one progress and one ease-out, ~4 frames apart; the sub line follows before the title has settled.',
	when: 'The calm default for any title + sub pair, when another piece in the scene is the star.',
	defaultSec: 2.6,
	props: z.object({
		text: z.string().min(1).max(60),
		sub: z.string().max(70).optional(),
		y: PlacementSchema,
		size: z.number().min(56).max(130).default(92),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2.4}),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/blur-slide.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'خلّ الذكاء يشتغل عنك', sub: 'ثلاث خطوات بس'},
});
