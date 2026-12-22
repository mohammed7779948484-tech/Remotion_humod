/* Hamoudi wrapper for OpenMontage PieChart. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'pie-chart',
	category: 'data',
	title: 'Pie / donut chart',
	summary: 'Slices sweep in (or expand) with a legend; donut mode puts a value in the middle (OpenMontage PieChart).',
	when: 'Parts of a whole: «٨٠٪ من وقتك يروح في…», a split of 2–5 parts.',
	defaultSec: 3,
	props: z.object({
		title: z.string().max(40).optional(),
		data: z.array(z.object({label: z.string().min(1).max(18), value: z.number().positive()})).min(2).max(5),
		donut: z.boolean().default(true),
		centerValue: z.string().max(8).optional(),
		centerLabel: z.string().max(16).optional(),
		style: z.enum(['spin', 'expand', 'sequential']).default('spin'),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 270, w: 960, h: 540}),
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/charts/PieChart.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {data: [{label: 'شغل مكرر', value: 80}, {label: 'إبداع', value: 20}], centerValue: '80%', centerLabel: 'مكرر'},
});
