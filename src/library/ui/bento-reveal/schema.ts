import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'bento-reveal',
	category: 'ui',
	title: 'Bento grid lights up',
	summary: 'A bento grid of tiles in place: either each tile lights up in turn (no movement), or its outlines are drawn first like a blueprint and then the tiles fill in.',
	when: 'An overview of features without movement: «كل هذا في أداة وحدة».',
	defaultSec: 3,
	props: z.object({
		tiles: z.array(z.string().min(1).max(20)).min(3).max(6),
		mode: z.enum(['light', 'blueprint']).default('light'),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 90, y: PLACEMENT_Y[p.y] - 400, w: 900, h: 800}),
	sfx: (p) => p.tiles.map((_, i) => ({at: (6 + i * 6) / 30, sfx: 'tap-tone' as const, volume: 0.3})),
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/wall-reveal-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {tiles: ['يكتب', 'يلخص', 'يترجم', 'يحلل', 'يبرمج'], mode: 'light'},
});
