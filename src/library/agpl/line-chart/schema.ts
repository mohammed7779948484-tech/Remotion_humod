/* Hamoudi wrapper for OpenMontage LineChart. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'line-chart',
	category: 'data',
	title: 'Line chart',
	summary: 'One or two lines draw themselves across a grid (OpenMontage LineChart), in a 16:9 card.',
	when: 'A trend over time: growth, price over months, a number that keeps rising.',
	defaultSec: 3,
	props: z.object({
		title: z.string().max(40).optional(),
		series: z.array(z.object({label: z.string().max(18), data: z.array(z.object({x: z.number(), y: z.number()})).min(2).max(24)})).min(1).max(2),
		xLabel: z.string().max(20).optional(),
		yLabel: z.string().max(20).optional(),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 270, w: 960, h: 540}),
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/charts/LineChart.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {title: 'المستخدمين', series: [{label: 'شهريًا', data: [{x: 1, y: 2}, {x: 2, y: 5}, {x: 3, y: 9}, {x: 4, y: 16}]}]},
});
