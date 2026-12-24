import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'gradient-bg',
	category: 'fx',
	title: 'Living gradient background',
	summary: 'The background flows between linear, radial and conic gradients: angle, colour stops, centre and radius each interpolate; between types it cross-fades. A background layer that keeps a still layout alive.',
	when: 'Behind a quiet text-only beat or a chapter card.',
	defaultSec: 4,
	plane: 'screen',
	props: z.object({
		palette: z.enum(['brand', 'warm', 'night']).default('brand'),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [],
	source: {project: 'video-shotcraft', path: 'references/shots/transition/gradient-transition.md', license: 'Apache-2.0', how: 'recipe'},
	example: {palette: 'brand'},
});
