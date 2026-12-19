import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'cursor-click',
	category: 'ui',
	title: 'Cursor glide + click',
	summary: 'A mouse cursor glides in on an arc, slows, clicks with a press and a teal ripple, with an optional name tag beside it.',
	when: 'Clicking a button on a desktop screenshot or a website shown on screen (use the template\'s tap for phones).',
	defaultSec: 1.8,
	props: z.object({
		/** Click point in the 1080×1920 frame. */
		x: z.number().min(0).max(1080),
		y: z.number().min(0).max(1920),
		from: z.enum(['right', 'left', 'bottom']).default('right'),
		label: z.string().max(24).optional(),
		clicks: z.number().int().min(1).max(3).default(1),
	}),
	region: (p) => ({x: p.x - 200, y: p.y - 200, w: 400, h: 400}),
	sfx: (p) => Array.from({length: p.clicks}, (_, i) => ({at: (22 + i * 9) / 30, sfx: 'click-mouse' as const, volume: 0.8})),
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/collab-cursor-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {x: 540, y: 1120, label: 'Generate'},
});
