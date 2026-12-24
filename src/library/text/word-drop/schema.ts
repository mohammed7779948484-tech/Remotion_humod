import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-drop',
	category: 'text',
	title: 'Words drop with gravity',
	summary: 'Each word falls from above with gravity, hits the line, bounces and lands a little tilted; on the last beat all of them stand up straight together.',
	when: 'A playful title or a punchline: «وطاح النظام كله».',
	defaultSec: 2.6,
	props: z.object({
		text: z.string().min(1).max(40),
		y: PlacementSchema,
		size: z.number().min(60).max(140).default(100),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2.4}),
	sfx: (p) => p.text.trim().split(/\s+/).map((_, i) => ({at: (10 + i * 4) / 30, sfx: 'tick-wood' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/type-entrance-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'وطاح النظام كله'},
});
