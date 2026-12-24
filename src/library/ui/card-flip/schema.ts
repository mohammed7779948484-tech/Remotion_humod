import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'card-flip',
	category: 'ui',
	title: 'Feature cards flip to results',
	summary: 'A row of feature cards flips on Y one after another; at the thinnest edge a light sweeps across that moves with the angle; the back shows a big result number.',
	when: 'Feature → result pairs: «يلخص ← ٥ دقايق بدل ساعة».',
	defaultSec: 3.2,
	props: z.object({
		cards: z.array(z.object({front: z.string().min(1).max(14), back: z.string().min(1).max(10), sub: z.string().max(16).default('')})).min(1).max(3),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 220, w: 960, h: 440}),
	sfx: (p) => p.cards.map((_, i) => ({at: 0.4 + i * 0.3, sfx: 'swoosh-in' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/transition/card-flip-reveal.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: [{front: 'يلخص', back: '٥ د', sub: 'بدل ساعة'}, {front: 'يترجم', back: '٣٠+', sub: 'لغة'}, {front: 'يكتب', back: '٢×', sub: 'أسرع'}]},
});
