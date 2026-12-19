import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'kinetic-line',
	category: 'overlay',
	title: 'Kinetic line',
	summary: 'An extra line of kinetic Arabic text (the system\'s 8 word-by-word styles) placed anywhere on a scene.',
	when: 'A second line that appears on a later word: a price, a warning, a tool name.',
	defaultSec: 2,
	props: z.object({
		text: z.string().min(1).max(60),
		accent: z.string().optional(),
		style: z.enum(['rise', 'pop', 'slam', 'mask', 'blur', 'marker', 'typewriter', 'split']).default('rise'),
		size: z.number().min(36).max(140).default(72),
		y: PlacementSchema,
		muted: z.boolean().default(false),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 80, w: 920, h: 160}),
	sfx: (p) => (p.style === 'slam' ? [{at: 0, sfx: 'boom-short', volume: 0.6}] : [{at: 0, sfx: 'pop-soft', volume: 0.4}]),
	source: {project: 'Hamoudi system (KineticText primitive)', license: 'own', how: 'wrapper'},
	example: {text: 'ببلاش تماماً', accent: 'ببلاش', style: 'marker'},
});
