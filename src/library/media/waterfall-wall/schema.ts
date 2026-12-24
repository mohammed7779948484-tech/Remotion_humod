import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'waterfall-wall',
	category: 'media',
	title: 'Waterfall wall of pages',
	summary: 'A screenshot cut into 3–4 columns on a wall leaning back in 3D; neighbouring columns scroll in opposite directions without end while the camera pushes in slowly: "more content than you can scroll".',
	when: 'Showing volume: «آلاف القوالب»، a huge library or feed.',
	defaultSec: 3.6,
	plane: 'screen',
	props: z.object({
		src: LayerAssetSchema,
		columns: z.number().int().min(3).max(4).default(3),
		/** Height of the screenshot when laid at the column width (px). */
		pageHeight: z.number().min(800).max(8000).default(2340),
	}),
	region: () => ({x: 0, y: 300, w: 1080, h: 1300}),
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/page-waterfall-wall.md', license: 'Apache-2.0', how: 'recipe'},
	example: {src: 'episodes/0001-arabic-cv/proof.png', columns: 3, pageHeight: 2340},
});
