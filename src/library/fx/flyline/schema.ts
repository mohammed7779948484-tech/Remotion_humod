import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'flyline',
	category: 'fx',
	title: 'Glow orbs and flylines',
	summary: 'Dark-field data story: soft glow orbs breathe in the background; glowing arcs fly from one point to the others with a bright head; when a line lands, the orb it reaches swells once in resonance.',
	when: 'Data or messages travelling: «يوصل رسالتك لكل عملائك».',
	defaultSec: 3.6,
	props: z.object({
		from: z.string().min(1).max(14),
		to: z.array(z.string().min(1).max(14)).min(1).max(4),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 420, w: 960, h: 840}),
	sfx: (p) => p.to.map((_, i) => ({at: 0.3 + i * 0.35, sfx: 'swoosh-out' as const, volume: 0.3})),
	source: {project: 'video-shotcraft', path: 'references/shots/effects/glow-flyline-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {from: 'أنت', to: ['عميل', 'عميل', 'عميل']},
});
