import {z} from 'zod';
import {bareWord, splitWords} from './text';

/**
 * Shared building blocks of the script contract. Pure Zod, no React: the pipeline (Node) and the
 * video (browser) both import this.
 */

/** Hamoudi's six expressions, using the 3D source's ids. Arabic meaning in the comment. */
export const ExpressionSchema = z
	.enum(['neutral', 'cocky', 'think', 'oops', 'happy', 'smug'])
	.describe('neutral=عادي, cocky=واثق «أبشر», think=يفكر, oops=أوبس (عيون X), happy=فرحان ^^, smug=فخور/يمزح');

export const StageSchema = z
	.number()
	.int()
	.min(0)
	.max(5)
	.describe('Growth stage: 0 تجريبية (pixel screen, no mouth), 1 أول كلمة, 2 يدين, 3 حقيبة الأدوات, 4 يشتغل لحاله, 5 الكامل');

/** Same ids and order as SKILL_ORDER in src/hamoudi/tokens.ts (checked in scripts/check-tokens). */
export const SkillIdSchema = z.enum(['study', 'work', 'design', 'media', 'business', 'code']).describe('Skill category (colour on Hamoudi)');

/** Body-animation presets from Hamoudi's anim/presets.ts. `idle` always runs underneath. */
export const HamoudiActionSchema = z
	.enum(['idle', 'enter', 'abshir', 'think', 'oops', 'celebrate', 'point', 'levelUp'])
	.describe('enter=drops in, abshir=«أبشر» pop, think=struggling, oops=fail flinch, celebrate=happy hops, point=hand tap (stage 2+), levelUp=4s stage reveal');

export const HamoudiCueSchema = z
	.object({
		expression: ExpressionSchema.default('neutral'),
		action: HamoudiActionSchema.default('idle'),
		/** Overrides the script-level stage for this scene only (e.g. after a level-up). */
		stage: StageSchema.optional(),
		/** centre or left of the frame (philosophy), or hidden for this scene. */
		placement: z.enum(['left', 'center', 'hidden']).default('left'),
		/** badge ≈ 15 % of frame width (default). hero is larger, for «أبشر» and the outro only. */
		size: z.enum(['badge', 'hero']).default('badge'),
		/** Lip sync from the scene's voice track (default) or closed mouth. */
		talk: z.boolean().default(true),
	})
	.describe("Hamoudi's cue for one scene");

const wordsOf = splitWords;

/** The 3-layer screen rule: kicker (small, above), headline (2–4 words, one teal word), sub (small, below). */
export const ScreenTextSchema = z
	.object({
		kicker: z.string().max(48).optional().describe('Small connector line above: «أول خطوة»، «بعدين»، «وكمان…»'),
		headline: z.string().min(1).describe('The big sentence: 2–4 words (max 6). Arabic dialect, no فصحى.'),
		accent: z.string().optional().describe('ONE word of the headline shown in teal: the word that carries the meaning.'),
		sub: z.string().max(70).optional().describe('Small line below: a number, tool name or detail.'),
	})
	.superRefine((v, ctx) => {
		const words = wordsOf(v.headline);
		if (words.length > 6) {
			ctx.addIssue({code: 'custom', path: ['headline'], message: `headline has ${words.length} words; the rule is 2–4 (max 6)`});
		}
		if (v.accent !== undefined) {
			if (wordsOf(v.accent).length !== 1) {
				ctx.addIssue({code: 'custom', path: ['accent'], message: 'accent must be exactly ONE word (teal is rare)'});
			} else if (!words.map(bareWord).includes(bareWord(v.accent.trim()))) {
				ctx.addIssue({code: 'custom', path: ['accent'], message: `accent «${v.accent}» is not a word of the headline «${v.headline}»`});
			}
		}
	});

/** Path to a file under public/ (e.g. "episodes/0001-cv/proof.png") or an https URL. */
export const AssetSchema = z
	.string()
	.min(1)
	.describe('A path inside public/ (no leading slash), e.g. "episodes/0001-cv/proof.png", or an https:// URL');

export const TransitionSchema = z.enum(['none', 'fade', 'slide', 'wipe']).default('fade').describe('How this scene enters from the previous one');

export const PersonSchema = z.object({
	name: z.string().min(1).describe('Display name or nickname, e.g. «أبو فهد». Only with consent.'),
	handle: z.string().optional(),
	/** Must be true: we never show someone's name or comment without their consent in DMs. */
	consentGiven: z.literal(true).describe('Must be true. Never show a person without consent. Never show women\'s names or photos.'),
});

export const sceneBase = {
	id: z
		.string()
		.regex(/^[a-z0-9][a-z0-9-]*$/, 'lowercase slug: a-z, 0-9, dashes')
		.describe('Unique slug for the scene, used for audio file names'),
	/** Fixed length. Omit to size the scene to its voice-over (+ padding). */
	durationSec: z.number().min(0.5).max(15).optional().describe('Fixed duration in seconds. Omit = voice-over length + padding.'),
	voiceover: z.string().default('').describe('What Hamoudi says in this scene (dialect). Empty = silent scene.'),
	screen: ScreenTextSchema,
	hamoudi: HamoudiCueSchema.prefault({}),
	transition: TransitionSchema,
};
