import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'spotlight',
	category: 'fx',
	title: 'Spotlight on a spot',
	summary: 'The frame dims to near black and a soft spotlight sweeps in from the side and settles on a spot, so only that part stays lit; it opens back up at the end.',
	when: 'Making the viewer look at one place of a busy screen: a button, a number, the line in a screenshot.',
	defaultSec: 2.4,
	plane: 'screen',
	props: z.object({
		spot: SpotSchema.default('center'),
		/** 0.4 … 0.9 how dark the rest gets. */
		dim: z.number().min(0.3).max(0.92).default(0.72),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/spotlight-sweep-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'top'},
});
