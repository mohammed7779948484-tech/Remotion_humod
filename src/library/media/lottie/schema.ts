import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'lottie',
	category: 'media',
	title: 'Lottie animation',
	summary: 'Plays a Lottie JSON (an icon, a micro-animation, a sticker) from public/, frame-exact through @remotion/lottie.',
	when: 'Layer 3: the agent needs a small animated icon or graphic the library lacks. Write it with the text-to-lottie skill (agent/07-build-missing) and save it under public/episodes/<id>/ or public/lottie/.',
	defaultSec: 2,
	props: z.object({
		/** Path inside public/, e.g. "lottie/check.json". */
		src: z.string().min(1),
		x: z.number().min(0).max(1080).default(540),
		y: z.number().min(0).max(1920).default(900),
		/** Width in px (height follows the animation's aspect). */
		size: z.number().min(60).max(1080).default(420),
		loop: z.boolean().default(false),
		speed: z.number().min(0.25).max(4).default(1),
	}),
	region: (p) => ({x: p.x - p.size / 2, y: p.y - p.size / 2, w: p.size, h: p.size}),
	sfx: () => [],
	source: {project: '@remotion/lottie (official) + Text to Lottie skill (diffusionstudio, MIT)', license: 'MIT', how: 'wrapper'},
	example: {src: 'lottie/text-to-lottie-sample.json', size: 420},
});
