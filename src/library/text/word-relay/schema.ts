import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'word-relay',
	category: 'text',
	title: 'Word relay with a filmstrip',
	summary: 'A column of page cards steps up one card per beat (the focused card bright, its neighbours dimmed); beside it a fixed noun stays while the verb in front of it is relayed in place, the strip moving only when the word changes.',
	when: '«الذكاء ___ » with 3–4 verbs and a screenshot each: يكتب، يرسم، يترجم.',
	defaultSec: 3.4,
	props: z.object({
		noun: z.string().min(1).max(14),
		verbs: z.array(z.string().min(1).max(12)).min(2).max(4),
		/** One image per verb (public/), optional: grey cards without. */
		images: z.array(LayerAssetSchema).max(4).default([]),
		every: z.number().min(0.4).max(1.5).default(0.8),
	}),
	region: () => ({x: 60, y: 520, w: 960, h: 880}),
	sfx: (p) => p.verbs.slice(1).map((_, i) => ({at: (i + 1) * p.every, sfx: 'slide-paper' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/typography/word-relay-filmstrip.md', license: 'Apache-2.0', how: 'recipe'},
	example: {noun: 'الذكاء', verbs: ['يكتب', 'يرسم', 'يترجم']},
});
