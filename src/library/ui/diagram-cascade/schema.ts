import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'diagram-cascade',
	category: 'ui',
	title: 'A sentence grows a tree',
	summary: 'A prompt types itself, then a tree grows from it level by level: each connector line grows first and the node pops at its end, children after parents.',
	when: '«كتبت جملة وحدة وطلع لي خطة كاملة»: plans, mind maps, outlines.',
	defaultSec: 4.4,
	props: z.object({
		prompt: z.string().min(1).max(36),
		root: z.string().min(1).max(16),
		children: z.array(z.object({label: z.string().min(1).max(14), kids: z.array(z.string().min(1).max(12)).max(2).default([])})).min(2).max(3),
	}),
	region: () => ({x: 40, y: 380, w: 1000, h: 1200}),
	sfx: () => [{at: 0, sfx: 'type-key', volume: 0.3}, {at: 1.4, sfx: 'pop-bubble', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/canvas-materialize-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {prompt: 'خطة لإطلاق قناتي', root: 'الإطلاق', children: [{label: 'المحتوى', kids: ['أفكار', 'جدول']}, {label: 'التصميم', kids: ['شعار']}, {label: 'النشر', kids: ['مواعيد']}]},
});
