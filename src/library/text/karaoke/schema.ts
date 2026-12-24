import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'karaoke',
	category: 'text',
	title: 'Karaoke line (lights up with the voice)',
	summary: 'The whole line sits dim; each word lights up white (and the key word teal) as it is spoken, or swells in weight on the beat (pump). Word times come from the layer window split by word length.',
	when: 'Quoting exactly what Hamoudi says, or a key sentence to read along. Anchor it with at: the first word and until: the last word @end.',
	defaultSec: 3,
	props: z.object({
		text: z.string().min(1).max(60),
		accent: z.string().optional(),
		mode: z.enum(['fill', 'pump']).default('fill'),
		y: PlacementSchema,
		size: z.number().min(56).max(110).default(78),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2.4}),
	sfx: () => [],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/type-rhythm-sync.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'اكتب الطلب قصير وواضح', accent: 'قصير'},
});
