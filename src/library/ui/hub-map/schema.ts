import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'hub-map',
	category: 'ui',
	title: 'Hub with connected apps',
	summary: 'A hub card in the middle; five app nodes pop in around it at the same moment, then five coloured tubes connect them all at once and pulses keep flowing along the tubes toward the hub.',
	when: 'An AI that connects your tools: «يربط الإيميل والتقويم والملفات في مكان واحد».',
	defaultSec: 3.4,
	props: z.object({
		hub: z.string().min(1).max(14),
		apps: z.array(z.string().min(1).max(4).describe('emoji or 1–2 letters')).min(3).max(6),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 90, y: PLACEMENT_Y[p.y] - 400, w: 900, h: 800}),
	sfx: () => [{at: 0, sfx: 'pop-bubble', volume: 0.45}, {at: 0.5, sfx: 'logo-spark', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/integration-hub-map.md', license: 'Apache-2.0', how: 'recipe'},
	example: {hub: 'Claude', apps: ['📧', '📅', '📁', '💬', '📊']},
});
