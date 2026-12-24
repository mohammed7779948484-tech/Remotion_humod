import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'tilt-reveal',
	category: 'media',
	title: 'Tilt-up reveal',
	summary: 'The page starts lying almost flat, seen from above at a steep angle; the camera tilts up until it stands square to the viewer — an establishing reveal of a whole page.',
	when: 'Opening on a whole page or document: «هذي الصفحة اللي سواها لي».',
	defaultSec: 2.6,
	plane: 'screen',
	props: z.object({
		src: LayerAssetSchema,
	}),
	region: () => ({x: 90, y: 260, w: 900, h: 1400}),
	sfx: () => [{at: 0, sfx: 'whoosh-soft', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/camera/overhead-camera-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {src: 'episodes/0001-arabic-cv/proof.png'},
});
