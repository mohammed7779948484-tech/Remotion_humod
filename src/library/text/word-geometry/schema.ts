import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-geometry',
	category: 'text',
	title: 'Benefit words with geometry',
	summary: 'Two or three benefit words in turn, each with its own geometric flourish: a dashed circle that turns and a comet that runs around it; three rings that grow and close in; a metallic sheen that sweeps and settles to white. The old word shrinks to 0.86 and fades.',
	when: 'Three short promises one after another: «أسرع»، «أرخص»، «أسهل».',
	defaultSec: 3.6,
	props: z.object({
		words: z.array(z.string().min(1).max(10)).min(1).max(3),
		y: PlacementSchema.default('middle'),
		size: z.number().min(80).max(160).default(120),
	}),
	region: (p) => ({x: 120, y: PLACEMENT_Y[p.y] - 300, w: 840, h: 600}),
	sfx: (p) => p.words.map((_, i) => ({at: i * 1.2, sfx: 'logo-spark' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/word-relay-geometry.md', license: 'Apache-2.0', how: 'recipe'},
	example: {words: ['أسرع', 'أرخص', 'أسهل']},
});
