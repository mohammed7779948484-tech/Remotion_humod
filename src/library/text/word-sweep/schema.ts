import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-sweep',
	category: 'text',
	title: 'Gradient word sweep',
	summary: 'A line rises in word by word, then a teal light wave fills ONE key word from right to left with a soft glow that settles.',
	when: 'To make the meaning word glow once it is said: the tool name, the result, the number.',
	defaultSec: 2.8,
	props: z.object({
		text: z.string().min(1),
		/** The word that gets the light (a word of `text`). */
		word: z.string(),
		y: PlacementSchema,
		size: z.number().min(56).max(150).default(104),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 110, w: 920, h: 220}),
	sfx: () => [{at: 0.4, sfx: 'swoosh-in', volume: 0.55}, {at: 0.9, sfx: 'sparkle', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/gradient-word-sweep.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'خلّها على ChatGPT', word: 'ChatGPT'},
});
