import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-roll',
	category: 'text',
	title: 'Word roll (vertical slot)',
	summary: 'The last word of a fixed line is a vertical drum: it rolls to the next word every ~0.55 s (fast then very slow with a small overshoot), the neighbours blurred and grey; the final word turns teal when it lands.',
	when: '«مفيد لـ ___» with 2–5 audiences or uses: «الطلاب، الموظفين، أصحاب المشاريع».',
	defaultSec: 3.2,
	props: z.object({
		stem: z.string().min(1).max(24),
		words: z.array(z.string().min(1).max(16)).min(2).max(5),
		y: PlacementSchema,
		size: z.number().min(56).max(110).default(84),
		/** Seconds per word. */
		every: z.number().min(0.4).max(1.5).default(0.7),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size * 1.6, w: 920, h: p.size * 3.2}),
	sfx: (p) => p.words.slice(1).map((_, i) => ({at: 0.5 + i * p.every, sfx: 'tick-wood' as const, volume: 0.4})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/vertical-word-roll-blur-cycle.md', license: 'Apache-2.0', how: 'recipe'},
	example: {stem: 'ينفع لـ', words: ['الطلاب', 'الموظفين', 'أصحاب المشاريع']},
});
