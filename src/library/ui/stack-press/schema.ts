import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'stack-press',
	category: 'ui',
	title: 'Cards stack up with a counter',
	summary: 'List cards fly up from the bottom one after another and land on the pile; each landing presses the whole pile a little and a counter beside it ticks up by one.',
	when: 'Things adding up: «كل يوم مهمة… وصار عندي ٧».',
	defaultSec: 3,
	props: z.object({
		items: z.array(z.string().min(1).max(26)).min(2).max(7),
		label: z.string().max(16).default(''),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 360, w: 860, h: 720}),
	sfx: (p) => p.items.map((_, i) => ({at: (6 + i * 8) / 30, sfx: 'tick-wood' as const, volume: 0.4})),
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/list-stack-press.md', license: 'Apache-2.0', how: 'recipe'},
	example: {items: ['سيرة ذاتية', 'خطاب تغطية', 'رد على عميل', 'خطة أسبوع'], label: 'مهمة'},
});
