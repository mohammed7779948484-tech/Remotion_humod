import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'dot-wave',
	category: 'fx',
	title: 'Dot grid wave',
	summary: 'A 7×9 grid of dots lights up in a wave by distance from a source point; each dot overshoots to 1.5× and settles lit; then a second, brighter pulse runs back from the outside into the centre.',
	when: 'A "data", "spreading" or "network" beat behind a short line; a calm backdrop that still moves.',
	defaultSec: 2.6,
	props: z.object({
		spot: SpotSchema.default('center'),
		/** Where the wave starts inside the grid (0..1). */
		originX: z.number().min(0).max(1).default(0.5),
		originY: z.number().min(0).max(1).default(0.5),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: 0, sfx: 'sparkle', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/radial-wave.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'center'},
});
