import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'segmented-toggle',
	category: 'ui',
	title: 'Segmented control close-up',
	summary: 'A huge segmented control floats in on a spring; an outlined arrow cursor slides in and presses; the white thumb slides to the other segment in 8 frames with an ease-out; on arrival the new icon springs out and the old one tucks away.',
	when: 'A mode switch as the whole shot: «من شات… إلى وكيل».',
	defaultSec: 3.4,
	props: z.object({
		a: z.object({icon: z.string().min(1).max(4), label: z.string().min(1).max(12)}),
		b: z.object({icon: z.string().min(1).max(4), label: z.string().min(1).max(12)}),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 160, w: 960, h: 320}),
	sfx: () => [{at: 1.4, sfx: 'click-trackpad', volume: 0.55}, {at: 1.5, sfx: 'pop-soft', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/segmented-thumb-hero.md', license: 'Apache-2.0', how: 'recipe'},
	example: {a: {icon: '💬', label: 'شات'}, b: {icon: '🤖', label: 'وكيل'}},
});
