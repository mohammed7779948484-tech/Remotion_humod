import {z} from 'zod';
import {AssetSchema, sceneBase} from '../../schema/common';

/**
 * Proof frame (35 → 45 s): the REAL screenshot from Mohammed's phone, held ~1 s inside a motion frame.
 * - phone:          the screenshot slides into an animated phone
 * - hamoudi-screen: the screenshot appears inside Hamoudi's screen face
 * Optional `before` image makes it a before/after.
 */
export const ProofSceneSchema = z.object({
	...sceneBase,
	template: z.literal('proof'),
	props: z.object({
		image: AssetSchema.describe('Real screenshot of the final result (portrait PNG/JPG)'),
		frame: z.enum(['phone', 'hamoudi-screen']).default('phone'),
		label: z.string().max(60).describe('Small line under the proof, e.g. «النتيجة النهائية · من جوالي»'),
		holdSec: z.number().min(0.6).max(2.5).default(1),
		before: z.object({image: AssetSchema, label: z.string().max(40)}).optional(),
		/** Marks a stand-in image. Renders a visible «صورة تجريبية» tag; QA warns. Never publish with this true. */
		placeholder: z.boolean().default(false),
	}),
});
export type ProofScene = z.infer<typeof ProofSceneSchema>;
