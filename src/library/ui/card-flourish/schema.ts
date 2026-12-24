import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'card-flourish',
	category: 'ui',
	title: 'Card conjured from a flash',
	summary: 'A blue star flash (an X of needle beams turning 90° with a glow) for 0.3 s; the card shoots out of the flash spinning along an arc toward the camera, its spin dying as it nears, and freezes hard; a light pulse and a sheen; lines of copy reveal beside it.',
	when: 'A magic reveal of one card, cover or offer: «وهذي هديتك».',
	defaultSec: 3.6,
	plane: 'screen',
	props: z.object({
		title: z.string().min(1).max(20),
		lines: z.array(z.string().min(1).max(30)).max(3).default([]),
		image: LayerAssetSchema.optional(),
	}),
	region: () => ({x: 120, y: 360, w: 840, h: 1200}),
	sfx: () => [{at: 0, sfx: 'magic', volume: 0.45}, {at: 0.75, sfx: 'impact-suck', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/magician-card-flourish.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'قالب مجاني', lines: ['جاهز للتعديل', 'بدون تسجيل']},
});
