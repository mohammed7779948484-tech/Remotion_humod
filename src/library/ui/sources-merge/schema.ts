import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'sources-merge',
	category: 'ui',
	title: 'Sources converge into one',
	summary: 'Four source nodes on one side, each with a thin curve to one point on the other side: the curves draw on one after another, then each node slides along its curve, speeding up and shrinking, and a teal packet arrives at the merge point, which lights up with its label.',
	when: '«ياخذ من الإيميل والملفات والمواقع… ويطلع لك ملخص واحد».',
	defaultSec: 3.4,
	props: z.object({
		sources: z.array(z.string().min(1).max(12)).min(2).max(5),
		result: z.string().min(1).max(16),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 330, w: 960, h: 660}),
	sfx: () => [{at: 1.7, sfx: 'success-rise', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/bezier-source-converge-merge.md', license: 'Apache-2.0', how: 'recipe'},
	example: {sources: ['الإيميل', 'الملفات', 'المواقع', 'الملاحظات'], result: 'ملخص واحد'},
});
