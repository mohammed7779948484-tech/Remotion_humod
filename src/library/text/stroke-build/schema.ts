import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'stroke-build',
	category: 'text',
	title: 'Strokes build the word',
	summary: 'A word is drawn as an outline in many short disconnected stroke segments lighting up out of order (unreadable for most of it), then it fills in one frame and the meaning lands.',
	when: 'A title that should "click" at the end: a reveal of a name or the answer word.',
	defaultSec: 2.6,
	props: z.object({
		word: z.string().min(1).max(14),
		y: PlacementSchema.default('middle'),
		size: z.number().min(100).max(220).default(160),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2}),
	sfx: () => [{at: 1.4, sfx: 'logo-spark', volume: 0.55}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/stroke-segment-build.md', license: 'Apache-2.0', how: 'recipe'},
	example: {word: 'أتمتة'},
});
