import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'comic-panels',
	category: 'media',
	title: 'Comic panels',
	summary: 'Slanted comic panels split the frame into three angles of the same subject — snap, snap, snap, each panel lands on a beat — then the slanted edge of the last panel eats the whole screen and becomes the poster.',
	when: 'Three views of one thing on three beats: «سريع. سهل. مجاني.»',
	defaultSec: 2.8,
	plane: 'screen',
	props: z.object({
		src: LayerAssetSchema,
		captions: z.array(z.string().max(12)).length(3).default(['سريع', 'سهل', 'مجاني']),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [0.1, 0.4, 0.7].map((at) => ({at, sfx: 'impact-punch' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/panel-grid-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {src: 'episodes/0001-arabic-cv/proof.png', captions: ['سريع', 'سهل', 'مجاني']},
});
