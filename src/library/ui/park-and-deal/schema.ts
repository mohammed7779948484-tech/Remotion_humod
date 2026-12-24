import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'park-and-deal',
	category: 'ui',
	title: 'Park the document, deal the points',
	summary: 'The document does not fade: it slides to the side showing ~35 % of itself and shrinks to 0.92; on the free side three outlined pills are dealt in one by one with a soft bounce; under each, its caption darkens word by word.',
	when: 'Extracting points from a file: «طلع لي ثلاث نقاط من الملف».',
	defaultSec: 3.8,
	props: z.object({
		doc: z.string().min(1).max(24),
		points: z.array(z.object({pill: z.string().min(1).max(16), caption: z.string().max(40).default('')})).min(1).max(3),
	}),
	region: () => ({x: 60, y: 480, w: 960, h: 960}),
	sfx: (p) => p.points.map((_, i) => ({at: 0.8 + i * 0.8, sfx: 'pop-pluck' as const, volume: 0.45})),
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/doc-park-left-pill-deal.md', license: 'Apache-2.0', how: 'recipe'},
	example: {doc: 'تقرير الشهر', points: [{pill: 'المبيعات ↑', caption: 'زادت عشرين بالمية'}, {pill: 'التكاليف', caption: 'ثابتة تقريبًا'}, {pill: 'التوصية', caption: 'زيد الإعلانات'}]},
});
