import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'camera-punch',
	category: 'camera',
	title: 'Crash zoom',
	summary: 'A 5-frame crash zoom with a short shake onto a spot, on the punch word. Add a camera-focus with zoom 1 to come back.',
	when: 'Once per video at most, on the strongest word («مجاناً!», «في دقيقة»).',
	defaultSec: 0.6,
	props: z.object({
		spot: SpotSchema.default('center'),
		zoom: z.number().min(1.05).max(1.5).default(1.18),
		kind: z.literal('snap').default('snap'),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: -0.45, sfx: 'impact-suck', volume: 0.8}],
	source: {project: 'video-shotcraft', path: 'references/shots/camera/crash-zoom-punch.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'top', zoom: 1.2},
});
