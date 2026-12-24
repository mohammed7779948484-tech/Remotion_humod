import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'gap-dial',
	category: 'ui',
	title: 'Gap dial pushes the layout',
	summary: 'A row of blocks with a selection outline and gap markers between them; a gap badge counts up step by step and the blocks are pushed apart live, hold a breath, then spring back into place.',
	when: '«غيّر رقم واحد وتتغير الصفحة كلها»: parameters drive the layout.',
	defaultSec: 3.4,
	props: z.object({
		blocks: z.array(z.string().min(1).max(10)).min(2).max(4),
		from: z.number().int().min(0).max(40).default(8),
		to: z.number().int().min(4).max(96).default(48),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 200, w: 960, h: 400}),
	sfx: () => [{at: 0.4, sfx: 'clock-tick', volume: 0.35}, {at: 2.2, sfx: 'pop-pluck', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/autolayout-gap-dial.md', license: 'Apache-2.0', how: 'recipe'},
	example: {blocks: ['الرئيسية', 'المتجر', 'تواصل'], from: 8, to: 48},
});
