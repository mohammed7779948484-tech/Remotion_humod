import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'flow-lines',
	category: 'fx',
	title: 'Data landscape of flowing lines',
	summary: 'Dark-field abstract opening: many thin stream lines flow in from the edges and merge into one bright trunk; small made-up ID tags float on the lines; the camera glides low and slow with a deep depth of field.',
	when: 'An abstract "world of data" opening before the product: «كل يوم آلاف الرسائل…».',
	defaultSec: 4,
	plane: 'screen',
	props: z.object({
		tags: z.array(z.string().min(1).max(10)).max(5).default(['#A12', '#B07', '#C33']),
		label: z.string().max(20).default(''),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0, sfx: 'sub-swell', volume: 0.3}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/dataviz-landscape-open.md', license: 'Apache-2.0', how: 'recipe'},
	example: {tags: ['#A12', '#B07', '#C33'], label: 'كل شي يصب هنا'},
});
