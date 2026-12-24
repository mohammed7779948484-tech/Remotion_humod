import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'product-card',
	category: 'ui',
	title: 'Card that fills itself in',
	summary: 'A product card builds field by field as if scraped: a fill cursor jumps ahead; the image, the title and a category pill pop in; the old price appears and gets struck through, the new price springs out in teal; the description reveals line by line.',
	when: 'A deal or a price drop, or any record the AI fills: «كان بخمسين… الحين ببلاش».',
	defaultSec: 3.6,
	props: z.object({
		title: z.string().min(1).max(24),
		category: z.string().max(14).default(''),
		oldPrice: z.string().max(12).default(''),
		newPrice: z.string().min(1).max(12),
		lines: z.array(z.string().max(36)).max(3).default([]),
		image: LayerAssetSchema.optional(),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 140, y: PLACEMENT_Y[p.y] - 420, w: 800, h: 840}),
	sfx: () => [{at: 0.3, sfx: 'pop-soft', volume: 0.4}, {at: 1.3, sfx: 'cash-register', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/product-card-progressive-assemble.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'اشتراك Pro', category: 'أداة كتابة', oldPrice: '٢٠ دولار', newPrice: 'مجاني', lines: ['النسخة المجانية تكفي', 'بدون بطاقة']},
});
