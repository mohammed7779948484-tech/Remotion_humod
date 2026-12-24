import {z} from 'zod';
import {defineComponentSchema, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'line-carry',
	category: 'ui',
	title: 'A line carries to the next scene',
	summary: 'No cut: the progress bar of scene A grows out of frame, the camera follows it sideways, and while moving the line turns corners and draws the frame of the card of scene B.',
	when: 'Joining two scenes that share a shape (a progress bar → a card frame): «خلص التحميل… وهذا الناتج».',
	defaultSec: 2.8,
	plane: 'screen',
	props: z.object({
		label: z.string().max(18).default(''),
		title: z.string().min(1).max(20),
		y: PlacementSchema.default('middle'),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0.2, sfx: 'slide-panel', volume: 0.35}, {at: 1.5, sfx: 'click-snap', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/transition/line-carry-transition.md', license: 'Apache-2.0', how: 'recipe'},
	example: {label: 'جاري التحميل', title: 'جاهز ✓'},
});
