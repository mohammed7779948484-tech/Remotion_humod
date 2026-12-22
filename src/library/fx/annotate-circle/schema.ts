import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'annotate-circle',
	category: 'fx',
	title: 'Hand-drawn circle + arrow',
	summary: 'A rough marker ellipse draws itself around a spot in ~12 frames, an arrow flicks in toward it, and an optional handwritten-style note lands at its tail.',
	when: 'Pointing at the important line of a screenshot or the button to press: «هنا».',
	defaultSec: 2.4,
	props: z.object({
		spot: SpotSchema.default('center'),
		note: z.string().max(18).optional(),
		/** Which side the arrow comes from. */
		from: z.enum(['top', 'bottom', 'left', 'right']).default('top'),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: 0.05, sfx: 'swipe', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/scanline-annotate-focus.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'top', note: 'اضغط هنا', from: 'bottom'},
});
