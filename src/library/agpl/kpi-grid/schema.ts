/* Hamoudi wrapper for OpenMontage KPIGrid. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'kpi-grid',
	category: 'data',
	title: 'KPI grid',
	summary: '2–4 metric cards count up with a change arrow each (OpenMontage KPIGrid).',
	when: 'Several results at once at the end of a walkthrough: time saved, cost, steps.',
	defaultSec: 3,
	props: z.object({
		title: z.string().max(40).optional(),
		metrics: z.array(z.object({label: z.string().min(1).max(20), value: z.number(), prefix: z.string().max(3).optional(), suffix: z.string().max(4).optional(), change: z.number().optional()})).min(2).max(4),
		style: z.enum(['count-up', 'pop', 'cascade']).default('count-up'),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 360, w: 960, h: 720}),
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/charts/KPIGrid.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {metrics: [{label: 'دقائق', value: 40, change: 80}, {label: 'خطوات', value: 3}]},
});
