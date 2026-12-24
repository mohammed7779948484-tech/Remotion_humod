import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'carousel-3d',
	category: 'ui',
	title: '3D card carousel',
	summary: 'Cards stand on a ring and the ring turns once: a steady spin with a short stop every step; each card turns around the ring but always faces outward, so it never shows its back; the front card is bright, the far ones dim.',
	when: 'Showing a family of tools or templates: «كل هذي الأدوات مجانية».',
	defaultSec: 3.6,
	props: z.object({
		cards: z.array(z.string().min(1).max(14)).min(4).max(8),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 60, y: PLACEMENT_Y[p.y] - 260, w: 960, h: 520}),
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/carousel-3d.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: ['ChatGPT', 'Claude', 'Gemini', 'Canva', 'Notion', 'Gamma']},
});
