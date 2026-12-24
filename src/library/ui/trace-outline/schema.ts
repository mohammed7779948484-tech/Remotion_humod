import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'trace-outline',
	category: 'ui',
	title: 'Ink line traces the outline',
	summary: 'A line with a pen tip runs once around a spot and draws its outline; at the moment it closes there is a short dark blink and the content inside fades in (or it underlines a title).',
	when: 'Revealing a card, a button or a box by drawing it: «وهنا الخانة المهمة».',
	defaultSec: 2,
	props: z.object({
		spot: SpotSchema.default('center'),
		label: z.string().max(24).optional(),
		/** underline = draw a line under the spot instead of around it. */
		shape: z.enum(['box', 'underline']).default('box'),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: 0, sfx: 'swipe', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/draw-svg-trace.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'center', label: 'الخانة المهمة'},
});
