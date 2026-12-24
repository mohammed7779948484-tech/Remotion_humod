import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'blueprint-assemble',
	category: 'fx',
	title: 'Scanline builds the page',
	summary: 'A blueprint board with only a grid and dashed slots; a bright scanline runs down from the top; as it passes each slot, that piece flies in from off-frame with a motion blur, overshoots and snaps in with corner marks — the page is complete exactly when the line finishes.',
	when: '«الذكاء يبني لك الموقع»: AI page builders, auto layout.',
	defaultSec: 4,
	props: z.object({
		blocks: z.array(z.string().min(1).max(20)).min(3).max(6),
	}),
	region: () => ({x: 90, y: 420, w: 900, h: 1080}),
	sfx: (p) => p.blocks.map((_, i) => ({at: (6 + ((i + 0.5) / p.blocks.length) * 90) / 30, sfx: 'click-snap' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/effects/scanline-assemble-flyin.md', license: 'Apache-2.0', how: 'recipe'},
	example: {blocks: ['الشعار', 'العنوان', 'الصور', 'الأسعار', 'زر الطلب']},
});
