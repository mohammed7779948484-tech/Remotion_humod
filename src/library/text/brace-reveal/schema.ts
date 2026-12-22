import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'brace-reveal',
	category: 'text',
	title: 'Brace reveal',
	summary: 'A blinking caret, then a tight pair of small braces in the centre that spring apart with one overshoot; the text is revealed exactly between their inner edges like a curtain, then its spacing relaxes a little.',
	when: 'A technical title or a tool name: «{ Claude Code }», «{ أتمتة }». Developer flavour.',
	defaultSec: 2.6,
	props: z.object({
		text: z.string().min(1).max(24),
		y: PlacementSchema,
		size: z.number().min(60).max(140).default(100),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2}),
	sfx: () => [{at: 0.2, sfx: 'click-snap', volume: 0.5}, {at: 0.45, sfx: 'swoosh-out', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/brace-expand.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'Claude Code'},
});
