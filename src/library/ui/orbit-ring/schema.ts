import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'orbit-ring',
	category: 'ui',
	title: 'Cards orbit a title',
	summary: 'Eight dark content cards sit evenly on an ellipse and revolve at a steady speed; the cards never tilt — depth is only a ±12% scale, z-order and dimming at the back; the centred two-level title sharpens word by word and drops into place.',
	when: 'A library or a set of templates as one claim: «مكتبة كاملة… كلها مجانية».',
	defaultSec: 4,
	plane: 'screen',
	props: z.object({
		cards: z.array(z.string().min(1).max(12)).min(4).max(8),
		title: z.string().min(1).max(20),
		sub: z.string().max(30).default(''),
	}),
	region: () => ({x: 0, y: 500, w: 1080, h: 900}),
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.35}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/orbit-ring-title-open.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: ['سيرة ذاتية', 'فاتورة', 'عرض', 'إيميل', 'خطة', 'منشور', 'تقرير', 'دعوة'], title: 'قوالب جاهزة', sub: 'كلها مجانية'},
});
