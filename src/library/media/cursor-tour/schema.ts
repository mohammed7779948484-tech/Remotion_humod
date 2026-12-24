import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'cursor-tour',
	category: 'media',
	title: 'Cursor tour of a page',
	summary: 'Overview of a whole page; the camera flies to each area in turn and zooms in, an SVG cursor arrives a moment earlier and points, clicks leave a ripple and the area responds (it glows), and at the end the camera pulls back to the overview.',
	when: 'A guided tour of one screen: «هنا تكتب… هنا تختار… هنا تحفظ».',
	defaultSec: 4.8,
	plane: 'screen',
	props: z.object({
		src: LayerAssetSchema,
		/** Areas to visit, as fractions of the image (0..1). */
		stops: z.array(z.object({x: z.number().min(0).max(1), y: z.number().min(0).max(1), label: z.string().max(16).default('')})).min(1).max(4),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: (p) => p.stops.map((_, i) => ({at: (i + 0.7) * (4.8 / (p.stops.length + 1)), sfx: 'click-mouse' as const, volume: 0.45})),
	source: {project: 'video-shotcraft', path: 'references/shots/camera/cursor-flyover.md', license: 'Apache-2.0', how: 'recipe'},
	example: {src: 'episodes/0001-arabic-cv/proof.png', stops: [{x: 0.5, y: 0.2, label: 'العنوان'}, {x: 0.3, y: 0.55, label: 'الخبرات'}, {x: 0.7, y: 0.8, label: 'المهارات'}]},
});
