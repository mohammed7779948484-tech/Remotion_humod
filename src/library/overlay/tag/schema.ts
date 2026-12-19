import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'tag',
	category: 'overlay',
	title: 'Tag pill',
	summary: 'A small pill label («مجاني»، «2/3»، «تجريبي») that pops in at a point.',
	when: 'Labelling one thing on screen on the word that names it.',
	defaultSec: 2,
	plane: 'screen',
	props: z.object({
		text: z.string().min(1).max(24),
		tone: z.enum(['accent', 'muted', 'fail']).default('accent'),
		x: z.number().min(0).max(1080).default(540),
		y: z.number().min(0).max(1920).default(300),
	}),
	region: (p) => ({x: p.x - 150, y: p.y - 40, w: 300, h: 80}),
	sfx: () => [{at: 0, sfx: 'pop-bubble', volume: 0.5}],
	source: {project: 'Hamoudi system (Tag primitive)', license: 'own', how: 'wrapper'},
	example: {text: 'مجاني', x: 540, y: 300},
});
