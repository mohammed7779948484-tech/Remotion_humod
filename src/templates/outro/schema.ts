import {z} from 'zod';
import {defineTemplateSchema, PersonSchema, SkillIdSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'outro',
	title: 'Outro / call to action',
	summary: '«Skill جديد انفتح ✓ N/100» (missions), then the call to action. The CTA wording is screen.headline.',
	when: 'Last ~5 s. Endings: next-mission («اكتب مهمتي الجاية»), keyword, send-friend, promise-next, challenge.',
	looks: ['celebrate', 'minimal', 'keyword'],
	minSec: 2.5,
	props: z
		.object({
			look: z.enum(['celebrate', 'minimal', 'keyword']).default('celebrate').describe('celebrate: skill badge + CTA card + happy Hamoudi · minimal: one big CTA, nothing else · keyword: the comment keyword as a big marked chip'),
			variant: z.enum(['next-mission', 'keyword', 'send-friend', 'promise-next', 'challenge']).default('next-mission'),
			keyword: z.string().max(20).optional().describe('The word viewers type in the comments (variant keyword)'),
			skill: z
				.object({
					name: z.string().max(40).describe('e.g. «السيرة الذاتية»'),
					category: SkillIdSchema,
					count: z.number().int().min(1),
					total: z.number().int().min(1).default(100),
					requester: PersonSchema.optional().describe('«بطلب من أبو فهد»'),
					stars: z.number().int().min(0).max(5).default(0).describe('Times this method was reused (skill level)'),
				})
				.optional(),
			gift: z.enum(['whatsapp', 'email', 'none']).default('none').describe('Where «الطريقة» (prompt + steps) is sent'),
		})
		.prefault({}),
	sfx: (p) => (p.skill ? [{at: 0.1, sfx: 'pop' as const}, {at: 0.55, sfx: 'ding' as const}] : [{at: 0.1, sfx: 'pop' as const}]),
	example: {
		id: 'outro',
		voiceover: 'سكيل جديد انفتح! اكتب مهمتي الجاية في التعليقات.',
		screen: {headline: 'اكتب مهمتي الجاية', accent: 'مهمتي', sub: 'في التعليقات'},
		hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'},
		props: {look: 'celebrate', variant: 'next-mission', skill: {name: 'السيرة الذاتية', category: 'work', count: 14, total: 100, requester: {name: 'أبو فهد', consentGiven: true}}, gift: 'whatsapp'},
	},
});
