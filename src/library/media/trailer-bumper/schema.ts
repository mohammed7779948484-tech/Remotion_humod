import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'trailer-bumper',
	category: 'media',
	title: 'Trailer cold open',
	summary: 'Before the real opening: three shots cut at 9 frames each, then a beat of black silence, then the title.',
	when: 'A hook before the intro: three of the most striking frames of the video, then «طيب… خلني أوريك».',
	defaultSec: 2.4,
	plane: 'screen',
	props: z.object({
		shots: z.array(LayerAssetSchema).length(3),
		title: z.string().min(1).max(24),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [0, 0.3, 0.6].map((at) => ({at, sfx: 'mixkit-impact-cine' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/trailer-grammar-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {shots: ['episodes/0001-arabic-cv/proof.png', 'episodes/0001-arabic-cv/proof.png', 'episodes/0001-arabic-cv/proof.png'], title: 'خلني أوريك'},
});
