import {z} from 'zod';
import {AssetSchema, sceneBase} from '../../schema/common';

/**
 * Motion-graphics app UI, drawn as blocks. The phone shows these top-to-bottom.
 * Text inside the blocks must be the REAL text and results Hamoudi produced.
 */
export const UiBlockSchema = z.discriminatedUnion('type', [
	z.object({type: z.literal('appBar'), title: z.string(), subtitle: z.string().optional()}),
	z.object({type: z.literal('chat'), from: z.enum(['user', 'ai']), text: z.string()}),
	z.object({
		type: z.literal('input'),
		placeholder: z.string().optional(),
		text: z.string().default(''),
		/** Types `text` letter by letter (word by word for Arabic) during the scene. */
		typing: z.boolean().default(false),
		dir: z.enum(['rtl', 'ltr']).default('rtl'),
	}),
	z.object({type: z.literal('button'), label: z.string(), primary: z.boolean().default(true)}),
	z.object({type: z.literal('card'), title: z.string().optional(), body: z.string()}),
	z.object({type: z.literal('list'), items: z.array(z.string()).min(1).max(6), checked: z.boolean().default(false)}),
	z.object({type: z.literal('file'), name: z.string(), kind: z.enum(['pdf', 'docx', 'xlsx', 'pptx', 'image', 'link'])}),
	z.object({type: z.literal('image'), src: AssetSchema, height: z.number().min(80).max(900).default(360)}),
]);
export type UiBlock = z.infer<typeof UiBlockSchema>;

/**
 * Step-by-step walkthrough (6 → 35 s): ONE scene = ONE step (one idea per screen, 2–3 s).
 * Several walkthrough scenes in a row keep the phone in place, so the cut feels continuous.
 * `screen.headline` is the imperative step («ارفع ملفك»، «اكتب كذا»).
 */
export const WalkthroughSceneSchema = z.object({
	...sceneBase,
	template: z.literal('walkthrough'),
	props: z.object({
		step: z.object({n: z.number().int().min(1), total: z.number().int().min(1)}).optional().describe('Shows the step counter «1/3» (use when there are more than 2 steps)'),
		app: z.object({
			name: z.string().describe('Tool name, shown in the lower third, e.g. «ChatGPT»'),
			note: z.string().optional().describe('e.g. «مجاني · بدون بطاقة»'),
			color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().describe('App brand colour for the app bar only'),
		}),
		ui: z.array(UiBlockSchema).min(1).max(7),
		/** Index (0-based) of the block the finger taps, and when. */
		tap: z.object({target: z.number().int().min(0), atSec: z.number().min(0).default(1)}).optional(),
		/** Scroll the phone content up by this many px over the scene (long results). */
		scroll: z.number().min(0).max(1200).default(0),
	}),
});
export type WalkthroughScene = z.infer<typeof WalkthroughSceneSchema>;
