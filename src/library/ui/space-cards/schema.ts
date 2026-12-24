import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'space-cards',
	category: 'ui',
	title: 'Cards in 3D space',
	summary: 'Cards are scattered through 3D space with their own position, rotation and size; the camera flies to each one in turn (the inverse of its pose) so it faces the viewer squarely, and at the end pulls out to an overview of all of them.',
	when: 'A three-step method or a roadmap, each step its own place in space: «أول شي… بعدين… وأخيرًا».',
	defaultSec: 4.8,
	plane: 'screen',
	props: z.object({
		steps: z.array(z.object({title: z.string().min(1).max(18), body: z.string().max(36).default('')})).min(2).max(4),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: (p) => p.steps.map((_, i) => ({at: i * (4.8 / (p.steps.length + 1)), sfx: 'whoosh-soft' as const, volume: 0.3})),
	source: {project: 'video-shotcraft', path: 'references/shots/camera/basic-3d-scene.md', license: 'Apache-2.0', how: 'recipe'},
	example: {steps: [{title: '١. اكتب الطلب', body: 'جملة وحدة واضحة'}, {title: '٢. عدّل النتيجة', body: 'اطلب تغيير بسيط'}, {title: '٣. صدّر', body: 'PDF أو صورة'}]},
});
