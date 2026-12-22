import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export const GESTURES = ['nod', 'shake-head', 'shrug', 'wave', 'point', 'think', 'celebrate', 'oops', 'surprise', 'lean-in', 'look', 'abshir'] as const;

export default defineComponentSchema({
	id: 'hamoudi-gesture',
	category: 'hamoudi',
	title: 'Hamoudi gesture on a word',
	summary: 'One body gesture of Hamoudi, started on a word and blended in and out over the idle (it never pops): nod, shake-head, shrug, wave, point, think, celebrate, oops, surprise, lean-in, look (eyes and head toward a spot), abshir (the «أبشر» pop).',
	when: 'Make Hamoudi react to what he says: nod on «صح», shake-head on «لا», shrug on «ما أدري», wave on «هلا», point/look on the thing that appears, surprise on a big number. One gesture at a time; the scene action (hamoudi.action) still runs underneath.',
	defaultSec: 1.2,
	props: z.object({
		gesture: z.enum(GESTURES),
		/** 0.3 … 1.5 how big the move is. */
		intensity: z.number().min(0.3).max(1.5).default(1),
		/** For look / point: where on the frame (eyes and head turn there). */
		toward: z.enum(['up', 'right', 'left', 'down', 'camera']).default('right'),
	}),
	sfx: (p) => (p.gesture === 'abshir' ? [{at: 0.05, sfx: 'pop-mouth', volume: 0.6}] : p.gesture === 'surprise' ? [{at: 0, sfx: 'pop-soft', volume: 0.5}] : []),
	source: {project: 'Stickman MCP (secondary-motion.ts, motion-layers.ts)', path: 'src/motion-layers.ts', license: 'MIT', how: 'recipe'},
	example: {gesture: 'nod'},
});
