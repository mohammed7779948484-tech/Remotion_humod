import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'speech-bubble',
	category: 'overlay',
	title: 'Hamoudi speech bubble',
	summary: 'Hamoudi\'s teal-bordered reply bubble («أبشر»، «تم!») popping in near him.',
	when: 'A short Hamoudi reaction on a word, on top of any template.',
	defaultSec: 1.6,
	props: z.object({
		text: z.string().min(1).max(20),
		x: z.number().min(0).max(1080).default(330),
		y: z.number().min(0).max(1920).default(980),
		tail: z.enum(['left', 'right', 'down']).default('left'),
	}),
	region: (p) => ({x: p.x - 40, y: p.y - 60, w: 420, h: 160}),
	sfx: () => [{at: 0, sfx: 'pop-pluck', volume: 0.6}],
	source: {project: 'Hamoudi system (SpeechBubble primitive)', license: 'own', how: 'wrapper'},
	example: {text: 'أبشر'},
});
