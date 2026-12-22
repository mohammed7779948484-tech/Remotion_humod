import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'camera-focus',
	category: 'camera',
	title: 'Camera push-in',
	summary: 'The scene camera glides in on a spot (Hamoudi, the phone, top text…) on a word, and back out with a second layer (zoom 1).',
	when: 'To point the eye at one thing while it is named: «شوفوا هنا», the result on the phone, Hamoudi\'s reaction.',
	defaultSec: 1,
	props: z.object({
		spot: SpotSchema.default('center'),
		/** 1 = back to the wide shot. */
		zoom: z.number().min(1).max(1.6).default(1.25),
		kind: z.enum(['smooth', 'snap', 'cut']).default('smooth').describe('smooth glide, snap (crash zoom with an impact kick) or cut (jump to the framing on the word)'),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [],
	source: {project: 'Huashu Art Motion (camera maths) + Explainroo (director rules)', license: 'MIT', how: 'ported'},
	example: {spot: 'phone', zoom: 1.3},
});
