import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'marker-underline',
	category: 'text',
	title: 'Marker underline',
	summary: 'The line lands, then a hand marker stroke draws under the key word in ~10 frames (right to left, RTL), close under the letters, with a rough edge and a slight rise.',
	when: 'One word of a line needs a human «this one» mark: «مجاني»، «بدون»، «الحين».',
	defaultSec: 2.4,
	props: z.object({
		text: z.string().min(1).max(50),
		/** The word to underline (a word of text). */
		word: z.string().min(1),
		y: PlacementSchema,
		size: z.number().min(56).max(130).default(96),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2}),
	sfx: () => [{at: 0.45, sfx: 'swipe', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/marker-underline-title.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'والأداة مجانية تمامًا', word: 'مجانية'},
});
