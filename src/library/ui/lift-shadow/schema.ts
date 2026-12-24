import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'lift-shadow',
	category: 'ui',
	title: 'Card lifts off the table',
	summary: 'A card lies flat; it lifts toward the camera while its contact shadow on the table grows bigger and softer — the shadow proves it left the surface — then it settles down again.',
	when: 'Picking one option out of many, or making one card feel physical: «هذي هي».',
	defaultSec: 2.4,
	props: z.object({
		title: z.string().min(1).max(22),
		body: z.string().max(40).default(''),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 190, y: PLACEMENT_Y[p.y] - 220, w: 700, h: 440}),
	sfx: () => [{at: 0.2, sfx: 'notify-lift', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/element-body-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'الخطة المجانية', body: 'تكفيك للبداية'},
});
