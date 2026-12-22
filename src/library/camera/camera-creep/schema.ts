import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'camera-creep',
	category: 'camera',
	title: 'Tension creep',
	summary: 'A very slow push toward a spot over the whole layer window (no settle, it keeps creeping), to build tension or let a line sink in. End it with a camera-focus zoom 1 (or the scene end returns wide).',
	when: 'The pause before a reveal, a serious line, «وهنا المشكلة…». Not with other camera moves in the same window.',
	defaultSec: 3,
	props: z.object({
		spot: SpotSchema.default('center'),
		zoom: z.number().min(1.03).max(1.25).default(1.12),
		creep: z.literal(true).default(true),
	}),
	region: (p) => SPOTS[p.spot],
	sfx: () => [{at: 0, sfx: 'sub-swell', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/camera/tension-camera-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'center', zoom: 1.12},
});
