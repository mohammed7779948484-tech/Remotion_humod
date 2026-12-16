import {z} from 'zod';
import {PersonSchema, SkillIdSchema, sceneBase} from '../../schema/common';

/**
 * Outro / call to action (last ~5 s). Approved endings:
 * - next-mission: «اكتب مهمتي الجاية في التعليقات»
 * - keyword:      «تبغى البرومبت؟ اكتب [كلمة]» (set `keyword`)
 * - send-friend:  «أرسله لصاحبك اللي دايماً يسألك…»
 * - promise-next: «تبغى تعرف كيف سويته؟ في الفيديو الجاي»
 * - challenge:    «لو ما قلت لك… كنت بتعرف؟»
 * `skill` shows «Skill جديد انفتح ✓ 14/100» before the CTA (missions only).
 */
export const OutroSceneSchema = z.object({
	...sceneBase,
	template: z.literal('outro'),
	props: z
		.object({
			variant: z.enum(['next-mission', 'keyword', 'send-friend', 'promise-next', 'challenge']).default('next-mission'),
			keyword: z.string().max(20).optional(),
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
			/** Where the free «الطريقة» (prompt + steps) is sent. */
			gift: z.enum(['whatsapp', 'email', 'none']).default('none'),
		})
		.prefault({}),
});
export type OutroScene = z.infer<typeof OutroSceneSchema>;
