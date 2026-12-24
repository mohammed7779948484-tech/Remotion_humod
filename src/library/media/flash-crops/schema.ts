import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'flash-crops',
	category: 'media',
	title: 'Flash crops',
	summary: 'The cut as a drum: three white flashes, each a hard cut to a tighter crop of the same picture (wide → card → close-up); the shutter afterglow settles and it stays on the close-up.',
	when: 'Crowning a key result: «والنتيجة… هنا».',
	defaultSec: 2.2,
	plane: 'screen',
	props: z.object({
		src: LayerAssetSchema,
		/** The close-up target as a fraction of the image (0..1). */
		x: z.number().min(0).max(1).default(0.5),
		y: z.number().min(0).max(1).default(0.35),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [0, 0.27, 0.53].map((at) => ({at, sfx: 'shutter' as const, volume: 0.45})),
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/beat-cut-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {src: 'episodes/0001-arabic-cv/proof.png', x: 0.5, y: 0.3},
});
