import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'mosaic-reframe',
	category: 'ui',
	title: 'Same tiles, three layouts',
	summary: 'Twelve tiles morph continuously between a regular grid, a feature mosaic (one big, the rest small) and a diagonal cascade; each tile interpolates its own position and size with a slight stagger, with a hold between layouts.',
	when: 'One set of content seen three ways: a gallery, templates, a portfolio: «نفس الصور… ثلاث تصاميم».',
	defaultSec: 4.4,
	props: z.object({
		labels: z.array(z.string().max(8)).max(12).default([]),
	}),
	region: () => ({x: 60, y: 360, w: 960, h: 1200}),
	sfx: () => [{at: 1.2, sfx: 'slide-paper', volume: 0.35}, {at: 2.7, sfx: 'slide-paper', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/transition/mosaic-reframe.md', license: 'Apache-2.0', how: 'recipe'},
	example: {labels: []},
});
