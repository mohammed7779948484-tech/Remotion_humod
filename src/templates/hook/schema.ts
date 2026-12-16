import {z} from 'zod';
import {AssetSchema, PersonSchema, sceneBase} from '../../schema/common';

/**
 * Hook (0 → 1.5 s). The headline lands in the top third within the first ~0.3 s.
 * Variants (from the philosophy's approved hooks):
 * - pain:    speaks to one person's pain («تخرجت وما أحد رد على سيرتك؟»)
 * - result:  shows the final result first (`image`), then «تبغى تعرف كيف؟»
 * - flip:    a line, a pause, its opposite («أبشر، سهلة!… خربتها.»): kicker then headline
 * - mistake: «لا تسوي كذا…» with the mistake on screen (`image` optional)
 * - comment: a real comment on screen (`comment`), Hamoudi answers «أبشر»
 */
export const HookSceneSchema = z.object({
	...sceneBase,
	template: z.literal('hook'),
	props: z
		.object({
			variant: z.enum(['pain', 'result', 'flip', 'mistake', 'comment']).default('pain'),
			image: AssetSchema.optional().describe('Result or mistake image (variants result / mistake)'),
			comment: z.object({author: PersonSchema, text: z.string().min(1)}).optional().describe('Variant comment only'),
			/** Show the small skill counter in the corner (philosophy: «عدّاد المهارات صغير في الزاوية»). */
			showSkillCounter: z.boolean().default(true),
		})
		.prefault({}),
});
export type HookScene = z.infer<typeof HookSceneSchema>;
