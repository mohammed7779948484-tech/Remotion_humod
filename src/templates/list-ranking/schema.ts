import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'list-ranking',
	title: 'List / ranking',
	summary: 'Up to 5 numbered items that arrive one by one, timed across the scene; one item can be highlighted as the winner.',
	when: '«ثلاث أدوات بدون بطاقة…», top-N lists, checklists. One idea per item, 1–5 words each.',
	looks: ['stack', 'countdown'],
	minSec: 3,
	props: z.object({
		look: z.enum(['stack', 'countdown']).default('stack').describe('stack: rows stack from the top · countdown: one big number at a time, last one is #1'),
		items: z.array(z.object({text: z.string().max(40), note: z.string().max(40).optional()})).min(2).max(5),
		highlight: z.number().int().min(0).optional().describe('Index (0-based) of the item shown in teal (the best one)'),
	}),
	sfx: (p) => p.items.map((_, i) => ({at: 0.4 + i * 0.7, sfx: 'pop' as const, volume: 0.7})),
	example: {
		id: 'list',
		voiceover: 'ثلاث أدوات بدون بطاقة. الثالثة أقواهم.',
		screen: {kicker: 'بدون بطاقة', headline: 'ثلاث أدوات', accent: 'ثلاث'},
		hamoudi: {expression: 'cocky'},
		props: {look: 'stack', items: [{text: 'ChatGPT', note: 'كتابة وترتيب'}, {text: 'Canva', note: 'تصميم'}, {text: 'Gemini', note: 'بحث وملخصات'}], highlight: 2},
	},
});
