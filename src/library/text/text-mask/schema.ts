import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'text-mask',
	category: 'text',
	title: 'Word as a window',
	summary: 'A very bold big word cut out of a light plate; inside the letters a slow-moving image (a screenshot or the brand gradient) shows through; at the end the word takes a breath and rushes toward the camera so the picture inside takes the whole frame.',
	when: 'An opening or a reveal: the tool name or the big word, with its screenshot living inside it.',
	defaultSec: 2.8,
	plane: 'screen',
	props: z.object({
		word: z.string().min(1).max(10),
		/** Image seen through the letters (public/ path). Without it: the teal-navy gradient. */
		src: z.string().optional(),
		size: z.number().min(140).max(320).default(230),
		/** Fly through at the end (the inside takes the frame). */
		flyThrough: z.boolean().default(true),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 40, y: PLACEMENT_Y[p.y] - 260, w: 1000, h: 520}),
	sfx: (p) => (p.flyThrough ? [{at: 2.1, sfx: 'whoosh-heavy', volume: 0.6}] : []),
	source: {project: 'video-shotcraft', path: 'references/shots/opening/text-as-mask.md', license: 'Apache-2.0', how: 'recipe'},
	example: {word: 'Claude'},
});
