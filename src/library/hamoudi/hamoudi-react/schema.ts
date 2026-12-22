import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'hamoudi-react',
	category: 'hamoudi',
	title: 'Hamoudi changes expression',
	summary: "Hamoudi's face changes on a word (blended over 6 frames) and goes back to the scene's expression after holdSec. Draws nothing itself: it drives the Hamoudi of the scene.",
	when: 'Any word that deserves a face: «أوبس» → oops, «سهلة» → happy, «يعني؟» → think, «أبشر» → cocky. Several per scene are fine; keep each at least ~1 s apart.',
	defaultSec: 1.6,
	props: z.object({
		expression: z.enum(['neutral', 'cocky', 'think', 'oops', 'happy', 'smug']),
		/** true = keep it to the end of the scene instead of going back. */
		keep: z.boolean().default(false),
	}),
	sfx: () => [],
	source: {project: 'own (timing model after Stickman MCP motion layers)', license: 'own', how: 'recipe'},
	example: {expression: 'happy'},
});
