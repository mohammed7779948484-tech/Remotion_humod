import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'crane-rows',
	category: 'ui',
	title: 'Crane rises over a dashboard',
	summary: 'Opens tight on one data row; the camera rises along Y and pulls back with a slow ease-out while more rows flood in above and below until the whole dashboard fills the frame.',
	when: 'From one detail to the whole picture: «هذا طلب واحد… وهذي كل طلباتك».',
	defaultSec: 4,
	plane: 'screen',
	props: z.object({
		rows: z.array(z.object({name: z.string().min(1).max(16), value: z.string().max(10).default('')})).min(3).max(9),
		/** Which row the shot opens on. */
		focus: z.number().int().min(0).max(8).default(0),
	}),
	region: () => ({x: 60, y: 300, w: 960, h: 1320}),
	sfx: () => [{at: 0.4, sfx: 'whoosh-soft', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/crane-rise-reveal.md', license: 'Apache-2.0', how: 'recipe'},
	example: {rows: [{name: 'طلب أحمد', value: '١٢٠'}, {name: 'طلب سارة', value: '٨٥'}, {name: 'طلب خالد', value: '٢٠٠'}, {name: 'طلب منى', value: '٦٠'}, {name: 'طلب علي', value: '١٤٠'}, {name: 'طلب ريم', value: '٩٥'}], focus: 2},
});
