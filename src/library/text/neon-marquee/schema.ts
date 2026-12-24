import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'neon-marquee',
	category: 'text',
	title: 'Three neon marquees',
	summary: 'A recap: three outline-neon words fill top, middle and bottom of a slanted brick wall; odd and even rows scroll in opposite directions forever; the rows light up in turn by thirds; at the end they switch off row by row.',
	when: 'A three-word slogan or recap over music: «اسأل. جرّب. وفّر.»',
	defaultSec: 4,
	plane: 'screen',
	props: z.object({
		words: z.array(z.string().min(1).max(10)).length(3),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0, sfx: 'riser', volume: 0.3}],
	source: {project: 'video-shotcraft', path: 'references/shots/outro/neon-triple-marquee.md', license: 'Apache-2.0', how: 'recipe'},
	example: {words: ['اسأل', 'جرّب', 'وفّر']},
});
