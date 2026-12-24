import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'sheen',
	category: 'fx',
	title: 'Light sweep',
	summary: 'Light as a brush: a soft diagonal sheen sweeps once across a card or a title (crowning it), or a spotlight sweeps across a dark title and leaves it lit.',
	when: 'Crowning the winner card, revealing a headline in the dark: «وهذا الأفضل».',
	defaultSec: 2,
	props: z.object({
		text: z.string().min(1).max(30),
		mode: z.enum(['sheen', 'spotlight']).default('sheen'),
		y: PlacementSchema.default('middle'),
		size: z.number().min(60).max(140).default(96),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - p.size, w: 960, h: p.size * 2}),
	sfx: () => [{at: 0.2, sfx: 'sparkle', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/light-play-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'الأفضل للمبتدئين', mode: 'sheen'},
});
