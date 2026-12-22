import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'scan-bracket',
	category: 'fx',
	title: 'Scan brackets',
	summary: 'Four L-shaped corner brackets spring in onto a spot (one overshoot) and a scan band with a gradient tail sweeps over it a few times; a small machine label types itself beside it.',
	when: 'The AI "reading" or analysing something: a CV, a photo, a page. «يحلل…».',
	defaultSec: 2.6,
	props: z.object({
		spot: SpotSchema.default('center'),
		label: z.string().max(24).optional(),
		passes: z.number().int().min(1).max(5).default(3),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: 0, sfx: 'click-snap', volume: 0.45}, {at: 0.25, sfx: 'glitch-data', volume: 0.3}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/scan-bracket-sweep.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'center', label: 'يحلل السيرة'},
});
