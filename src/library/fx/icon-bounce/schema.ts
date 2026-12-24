import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'icon-bounce',
	category: 'fx',
	title: 'Icon asks for attention',
	summary: 'A big icon jumps two or three times, each jump higher, squashing on every landing; on the last landing the camera is drawn in slightly toward it and its label pops beside it.',
	when: 'Introducing a new feature or app icon: «وفيه ميزة جديدة…».',
	defaultSec: 2.6,
	props: z.object({
		icon: z.string().min(1).max(4).describe('An emoji'),
		label: z.string().max(20).default(''),
		jumps: z.number().int().min(1).max(4).default(3),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 240, y: PLACEMENT_Y[p.y] - 300, w: 600, h: 600}),
	sfx: (p) => Array.from({length: p.jumps}, (_, i) => ({at: (i + 1) * 0.37, sfx: 'pop-mouth' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/effects/icon-performance-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {icon: '🔔', label: 'ميزة جديدة', jumps: 3},
});
