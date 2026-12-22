import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'scroll-brake',
	category: 'data',
	title: 'Long list, hard brake',
	summary: 'A long list scrolls fast, decelerates exponentially and stops exactly on the target row, which lifts with a teal edge; a reticle bites onto it on the stop frame.',
	when: '«من بين مئة أداة… هذي هي»: picking one out of many, a search result, the one line in a long chat.',
	defaultSec: 3,
	props: z.object({
		items: z.array(z.string().min(1).max(28)).min(5).max(30),
		/** Index of the row to stop on. */
		target: z.number().int().min(0).max(29),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 330, w: 860, h: 660}),
	sfx: () => [{at: 0, sfx: 'whoosh-fast', volume: 0.45}, {at: 1.25, sfx: 'stamp', volume: 0.6}],
	source: {project: 'video-shotcraft', path: 'references/shots/data/scroll-brake-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {items: ['Notion', 'Canva', 'Gamma', 'Perplexity', 'ChatGPT', 'Claude', 'Gemini', 'Copilot', 'Midjourney', 'Suno'], target: 5},
});
