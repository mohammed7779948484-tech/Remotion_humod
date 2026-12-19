import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'before-after-slider',
	category: 'data',
	title: 'Before / after slider',
	summary: 'Two real images on top of each other; a divider handle winds up, flings across (overshoot and bounce), pauses, then scrubs slowly back.',
	when: 'One real before/after inside a scene (photo edit, CV redesign). For a whole before/after scene use the before-after template.',
	defaultSec: 4.4,
	props: z.object({
		before: LayerAssetSchema,
		after: LayerAssetSchema,
		beforeLabel: z.string().max(14).default('قبل'),
		afterLabel: z.string().max(14).default('بعد'),
		/** Frame box (px). */
		box: z.object({x: z.number(), y: z.number(), w: z.number(), h: z.number()}).default({x: 90, y: 420, w: 900, h: 1080}),
	}),
	region: (p) => p.box,
	sfx: () => [{at: 0.45, sfx: 'whoosh-fast', volume: 0.7}, {at: 1.9, sfx: 'swipe', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'demos/data/before-after-slider-scrub', license: 'Apache-2.0', how: 'ported'},
	example: {before: 'episodes/0001-arabic-cv/proof.png', after: 'episodes/0001-arabic-cv/proof.png'},
});
