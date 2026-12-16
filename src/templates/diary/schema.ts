import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'diary',
	title: 'Diary / update',
	summary: 'Hamoudi\'s own log: a dated entry with 1–4 lines typed in, or a level-up reveal («وصلت المستوى 2!»).',
	when: 'Diary episodes (failure log, «كل 10 مهام», level-up, «داخل عقلي», «مهمة رفضتها»).',
	looks: ['log', 'levelup'],
	minSec: 3,
	props: z.object({
		look: z.enum(['log', 'levelup']).default('log').describe('log: a dated log card, lines typed one by one · levelup: Hamoudi plays the 4 s level-up and the new stage is revealed'),
		entry: z.string().max(30).describe('Entry title / date, e.g. «يومية · مهمة 10» or «16 ديسمبر»'),
		lines: z.array(z.string().max(60)).max(4).default([]).describe('Log lines (look log)'),
		stageLabel: z.string().max(30).optional().describe('Look levelup: «المستوى 2 · يدين»'),
	}),
	sfx: (p) => (p.look === 'levelup' ? [{at: 1.8, sfx: 'whoosh' as const}, {at: 2.0, sfx: 'ding' as const}] : p.lines.map((_, i) => ({at: 0.5 + i * 0.6, sfx: 'tap' as const, volume: 0.4}))),
	example: {
		id: 'diary',
		voiceover: 'يومية حمّودي. عشر مهام، وتعلمت ثلاث أشياء.',
		screen: {kicker: 'يومية', headline: 'إيش تعلمت؟', accent: 'تعلمت'},
		hamoudi: {expression: 'smug', placement: 'left'},
		props: {look: 'log', entry: 'يومية · مهمة 10', lines: ['البرومبت القصير أحسن', 'جرب الأداة قبل لا تحكم', 'العربي يحتاج خط يدعمه']},
	},
});
