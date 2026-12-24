import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'ink-title',
	category: 'text',
	title: 'Ink crosshair, stamped title',
	summary: 'Ink lines draw a crosshair; the title is stamped in word by word at its centre; a subtitle types under it; everything holds still for a full second, then floats up and dissolves.',
	when: 'The channel or series opening: «حمّودي يجرب».',
	defaultSec: 3.6,
	props: z.object({
		title: z.string().min(1).max(20),
		sub: z.string().max(36).default(''),
	}),
	region: () => ({x: 60, y: 700, w: 960, h: 520}),
	sfx: (p) => p.title.split(/\s+/).map((_, i) => ({at: 0.5 + i * 0.2, sfx: 'stamp' as const, volume: 0.45})),
	source: {project: 'video-shotcraft', path: 'references/shots/opening/brand-ink-open.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'حمّودي يجرب', sub: 'أدوات ذكاء اصطناعي مجانية'},
});
