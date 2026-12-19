import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'card-stack',
	category: 'ui',
	title: 'Card stack → fan',
	summary: 'Cards drop into a loose stack one after another (faster and faster), the stack tightens, then fans out like a hand of cards.',
	when: 'Showing a set: 3–5 tools, templates, results or options at once.',
	defaultSec: 3.2,
	props: z.object({
		cards: z
			.array(z.object({title: z.string().min(1).max(24), body: z.string().max(60).optional(), tone: z.enum(['plain', 'accent']).default('plain')}))
			.min(2)
			.max(5),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 90, y: PLACEMENT_Y[p.y] - 300, w: 900, h: 600}),
	sfx: (p) => [...p.cards.map((_, i) => ({at: (2 + i * (8 - i)) / 30 + 0.2, sfx: 'paper-card' as const, volume: 0.6})), {at: 2.3, sfx: 'swoosh-in' as const, volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'demos/ui-entrance/card-stack', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: [{title: 'ChatGPT', body: 'يكتب'}, {title: 'Canva', body: 'يصمم'}, {title: 'CapCut', body: 'يمنتج', tone: 'accent'}]},
});
