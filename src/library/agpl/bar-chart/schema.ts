/* Hamoudi wrapper for OpenMontage BarChart. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'bar-chart',
	category: 'data',
	title: 'Bar chart',
	summary: 'Bars grow up one after another with their values (OpenMontage BarChart), in a 16:9 card on the vertical frame.',
	when: 'Comparing 2–6 numbers: tools by price, minutes saved, before/after counts.',
	defaultSec: 3,
	props: z.object({
		title: z.string().max(40).optional(),
		data: z.array(z.object({label: z.string().min(1).max(18), value: z.number()})).min(2).max(6),
		style: z.enum(['grow-up', 'slide-in', 'pop']).default('grow-up'),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 270, w: 960, h: 540}),
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/charts/BarChart.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {title: 'كم دقيقة توفّر؟', data: [{label: 'يدوي', value: 45}, {label: 'مع الأداة', value: 5}]},
});
