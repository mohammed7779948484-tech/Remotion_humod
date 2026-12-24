import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'camera-jump',
	category: 'camera',
	title: 'Jump-cut punch-in',
	summary: 'Same framing, two to four hard jumps closer to a spot with no tween between them: the broken continuity is the rhythm. Return wide with a camera-focus zoom 1 (or let the scene end).',
	when: 'A beat of emphasis on one thing: «وهنا… هنا… هنا!». At most once or twice a video; not with other camera moves in the same window.',
	defaultSec: 1.2,
	props: z.object({
		spot: SpotSchema.default('center'),
		zoom: z.number().min(1.2).max(2.2).default(1.6),
		jumps: z.number().int().min(2).max(4).default(3),
		every: z.number().min(0.15).max(0.6).default(0.33),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: (p) => Array.from({length: p.jumps}, (_, i) => ({at: i * p.every, sfx: 'impact-punch' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/rhythm-interrupt-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'center', zoom: 1.6, jumps: 3},
});
