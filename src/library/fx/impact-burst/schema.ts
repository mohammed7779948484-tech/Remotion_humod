import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'impact-burst',
	category: 'fx',
	title: 'Impact burst',
	summary: 'An anime-style hit at a point: a white flash frame, speed lines bursting out, a shock ring and a few sparks, all in under half a second.',
	when: 'The moment something lands: a big number, «تم!», a result appearing. Not more than twice per video.',
	defaultSec: 0.8,
	plane: 'screen',
	props: z.object({
		x: z.number().min(0).max(1080).default(540),
		y: z.number().min(0).max(1920).default(820),
		tone: z.enum(['accent', 'white', 'fail']).default('accent'),
		size: z.number().min(0.4).max(2).default(1),
	}),
	region: (p) => ({x: p.x - 260, y: p.y - 260, w: 520, h: 520}),
	sfx: () => [{at: 0, sfx: 'hit-drop', volume: 0.8}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/impact-feedback.md', license: 'Apache-2.0', how: 'recipe'},
	example: {x: 540, y: 820},
});
