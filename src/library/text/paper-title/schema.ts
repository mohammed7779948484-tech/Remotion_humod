import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'paper-title',
	category: 'text',
	title: 'Paper title card',
	summary: 'Words are pressed onto a paper card one by one (a small stamp each), one word in the accent italic, closed by a short dash.',
	when: 'A calm chapter card or a quote: «الخطوة الثانية»، a line someone said.',
	defaultSec: 2.8,
	props: z.object({
		text: z.string().min(1).max(48),
		accent: z.string().optional(),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 220, w: 860, h: 440}),
	sfx: () => [{at: 0.1, sfx: 'paper-card', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/paper-title-card.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'السر في البرومبت القصير', accent: 'القصير'},
});
