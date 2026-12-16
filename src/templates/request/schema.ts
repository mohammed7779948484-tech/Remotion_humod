import {z} from 'zod';
import {PersonSchema, sceneBase} from '../../schema/common';

/**
 * Problem / request card (1.5 → 6 s). A follower's request shown as a comment card
 * («يا حمّودي، أبغاك…»), then Hamoudi's reply bubble (default «أبشر»).
 * Use `screen` for the problem line; `props.request` for the comment itself.
 */
export const RequestSceneSchema = z.object({
	...sceneBase,
	template: z.literal('request'),
	props: z.object({
		request: z.object({
			from: PersonSchema.optional().describe('Omit for «مهام من الناس على الإنترنت» (no name shown)'),
			text: z.string().min(1).max(140),
			platform: z.enum(['tiktok', 'instagram', 'youtube', 'whatsapp', 'x', 'web']).default('instagram'),
		}),
		reply: z.string().default('أبشر').describe('Hamoudi\'s reply bubble'),
		/** When the reply bubble pops, in seconds from scene start. */
		replyAtSec: z.number().min(0).default(1.2),
		missionNo: z.number().int().positive().optional().describe('Shown as «مهمة رقم N»'),
	}),
});
export type RequestScene = z.infer<typeof RequestSceneSchema>;
