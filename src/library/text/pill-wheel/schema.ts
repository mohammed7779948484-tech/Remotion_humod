import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'pill-wheel',
	category: 'text',
	title: 'Pill wheel (sentence with a rolling pill)',
	summary: 'A line with a dark pill inside it: the word in the pill rolls vertically to the next one, the pill width eases to fit each word and pushes the text around it; faint ghost words peek above and below the pill.',
	when: '«خلّ ___ يشتغل عنك» with 3–5 things: «الذكاء»، «الإيميل»، «الجدول».',
	defaultSec: 3.4,
	props: z.object({
		before: z.string().max(24).default(''),
		words: z.array(z.string().min(1).max(14)).min(2).max(5),
		after: z.string().max(24).default(''),
		every: z.number().min(0.4).max(1.4).default(0.75),
		y: PlacementSchema,
		size: z.number().min(56).max(110).default(76),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2}),
	sfx: (p) => p.words.slice(1).map((_, i) => ({at: 0.4 + i * p.every, sfx: 'tick-wood' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/pill-chip-slot-cycle-handled.md', license: 'Apache-2.0', how: 'recipe'},
	example: {before: 'خلّ', words: ['الذكاء', 'الإيميل', 'الجدول'], after: 'يشتغل عنك'},
});
