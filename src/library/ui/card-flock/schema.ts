import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'card-flock',
	category: 'ui',
	title: 'Pages tumble into a slogan',
	summary: 'Three page cards tumble in from their thin edges in 3D and stand as a staircase (sharp the whole time, one continuous spline), keep turning slowly, then are sucked into the centre; a turbulent smoke ring bursts out and a huge word crosses the frame.',
	when: 'An energy peak: many pages → one slogan: «كل هذا… بضغطة».',
	defaultSec: 3.8,
	plane: 'screen',
	props: z.object({
		pages: z.array(z.string().min(1).max(14)).length(3),
		slogan: z.string().min(1).max(14),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0, sfx: 'whoosh-heavy', volume: 0.4}, {at: 2.2, sfx: 'impact-suck', volume: 0.5}, {at: 2.4, sfx: 'boom-deep', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/transition/card-flock-tumble.md', license: 'Apache-2.0', how: 'recipe'},
	example: {pages: ['التصميم', 'المحتوى', 'النشر'], slogan: 'بضغطة'},
});
