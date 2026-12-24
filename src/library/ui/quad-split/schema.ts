import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'quad-split',
	category: 'ui',
	title: 'Four things at once',
	summary: 'A hard cut to a 2×2 grid; each quarter runs its own micro-scene (typing, a push-in, word by word, a tap chain) and their key beats are offset by 3–6 frames for an information burst.',
	when: '«يسوي كل هذا بنفس الوقت»: many features happening together; the density peak of a video.',
	defaultSec: 3.2,
	plane: 'screen',
	props: z.object({
		cells: z.array(z.object({title: z.string().min(1).max(14), kind: z.enum(['type', 'push', 'words', 'taps'])})).length(4),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0, sfx: 'click-snap', volume: 0.45}, {at: 0.3, sfx: 'type-key', volume: 0.3}, {at: 0.5, sfx: 'tap-finger', volume: 0.3}],
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/quad-split-parallel-scenes.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cells: [{title: 'يكتب', kind: 'type'}, {title: 'يصمم', kind: 'push'}, {title: 'يترجم', kind: 'words'}, {title: 'ينشر', kind: 'taps'}]},
});
