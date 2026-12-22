import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'glitch-status',
	category: 'text',
	title: 'Glitch status line',
	summary: 'One line cycles through 2–4 status phrases: each starts and ends as scrambled letters, stays mostly clean in the middle with a rare flicker, an RGB split and a jolt on every switch, and a progress bar under it. The last phrase lands clean.',
	when: 'A process in progress: «يقرأ الملف… يحلل… يكتب… جاهز».',
	defaultSec: 3.6,
	props: z.object({
		lines: z.array(z.string().min(1).max(28)).min(2).max(4),
		y: PlacementSchema,
		size: z.number().min(44).max(96).default(64),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2.4}),
	sfx: (p) => p.lines.map((_, i) => ({at: i * 0.9, sfx: 'glitch-short' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/glitch-cycle.md', license: 'Apache-2.0', how: 'recipe'},
	example: {lines: ['يقرأ الملف', 'يحلل البيانات', 'يكتب التقرير', 'جاهز'] },
});
