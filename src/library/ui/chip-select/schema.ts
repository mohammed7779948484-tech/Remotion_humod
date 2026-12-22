import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'chip-select',
	category: 'ui',
	title: 'Chip choice (one picked, the rest go dark)',
	summary: 'Option chips fade in one by one; on the pick a grey press frame, then the chosen chip turns ink-solid with white text and a tiny 1→1.04→1 bounce, the others fade to 18 % without moving; optional result line rises under it.',
	when: 'Choosing an option in a tool: a plan, a style, a language, «اختار: احترافي».',
	defaultSec: 3,
	props: z.object({
		chips: z.array(z.string().min(1).max(16)).min(2).max(6),
		/** Index of the chosen chip. */
		pick: z.number().int().min(0).max(5),
		/** Seconds from the layer start when the pick happens. */
		pickAt: z.number().min(0.3).max(6).default(1.2),
		result: z.string().max(30).optional(),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 200, w: 920, h: 400}),
	sfx: (p) => [{at: p.pickAt, sfx: 'click-mouse', volume: 0.6}, ...(p.result ? [{at: p.pickAt + 0.5, sfx: 'success-done' as const, volume: 0.45}] : [])],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/chip-grid-single-select-blackout.md', license: 'Apache-2.0', how: 'recipe'},
	example: {chips: ['رسمي', 'ودّي', 'احترافي', 'مختصر'], pick: 2, result: 'تم تطبيق الأسلوب'},
});
