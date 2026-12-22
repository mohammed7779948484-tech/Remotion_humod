import {z} from 'zod';
import {SCENE_SCHEMAS, TEMPLATE_IDS, TEMPLATE_SCHEMAS} from '../templates/_registry/schemas';
import {PersonSchema, SkillIdSchema, StageSchema} from './common';
import type {TemplateSchemaDef} from './template';

/**
 * THE script contract. Hamoudi (the script agent) writes the content; the motion agent puts it in
 * this shape and runs `npm run make -- <script>` (or `npx hamoudi final <script>`).
 * Scenes are a discriminated union over every registered template (src/templates/*, src/custom-shots/*).
 * JSON Schema: schema/hamoudi-script.schema.json (`npm run schema`).
 */
export const SceneSchema = z.discriminatedUnion('template', SCENE_SCHEMAS);
export type Scene = z.infer<typeof SceneSchema>;
export type TemplateId = Scene['template'];
export {TEMPLATE_IDS, TEMPLATE_SCHEMAS};
export const templateMeta = (id: string): TemplateSchemaDef | undefined => (TEMPLATE_SCHEMAS as readonly TemplateSchemaDef[]).find((t) => t.id === id);

export const VoiceConfigSchema = z
	.object({
		/**
		 * auto (default): edge if it is reachable, else piper. edge: Microsoft neural voice ar-YE-SalehNeural (online).
		 * piper: offline placeholder (ar_JO).
		 * elevenlabs: Mohammed's cloned voice (later). file: pre-recorded files in public/<episode>/vo/<sceneId>.mp3
		 */
		provider: z.enum(['auto', 'edge', 'piper', 'elevenlabs', 'file']).default('auto'),
		voiceId: z.string().optional().describe('Provider voice id. Defaults: piper ar_JO-kareem-medium, edge ar-YE-SalehNeural'),
		/** Speaking-rate multiplier (1 = normal). */
		rate: z.number().min(0.7).max(1.4).default(1.05),
	})
	.prefault({});

export const ScriptSchema = z
	.object({
		$schema: z.string().optional(),
		version: z.literal(1).default(1),
		meta: z.object({
			id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/).describe('Episode slug, e.g. "0001-arabic-cv". Output: out/<id>.mp4'),
			title: z.string().min(1).describe('Internal title (Arabic ok). Not rendered.'),
			kind: z.enum(['mission', 'discovery', 'diary']),
			missionNo: z.number().int().positive().optional(),
			requester: PersonSchema.optional(),
		}),
		voice: VoiceConfigSchema,
		hamoudi: z
			.object({
				stage: StageSchema.default(1),
				skills: z.array(SkillIdSchema).max(6).default([]).describe('Lit backpack slots (stage 3+)'),
				signatureItem: z.enum(['headphones', 'none']).default('headphones'),
				/** Secondary motion on top of every pose: breathing, follow-through, overshoot and settle (after Stickman MCP's living motion, MIT). */
				living: z.enum(['none', 'subtle', 'expressive', 'cartoon']).default('subtle').describe('How alive Hamoudi looks between and after his moves: none, subtle (default), expressive, cartoon'),
			})
			.prefault({}),
		/** The small corner counter «Skills 13/100». */
		skillCounter: z.object({count: z.number().int().min(0), total: z.number().int().min(1).default(100)}).optional(),
		/** Music bed (ducked under the voice) and auto sound effects. Philosophy: light music or none. */
		sound: z
			.object({
				music: z
					.enum(['soft-pad', 'calm-tech', 'focus-minimal', 'bright-step', 'playful-spark', 'gentle-story', 'none'])
					.default('soft-pad')
					.describe('soft-pad: generated placeholder bed. calm-tech (100 bpm, calm/precise), focus-minimal (97, explainer), bright-step (118, upbeat), playful-spark (125, playful), gentle-story (84, piano story): Huashu Motion library (author dedication, any use; see public/audio/music/CREDITS.md). none: no music'),
				/** Where in the track the video starts (skip a slow intro). */
				musicStartSec: z.number().min(0).max(120).default(0),
				/** Put scene cuts on the music's beats (Huashu Motion's beat map; tracks without a clear pulse are left alone). */
				beatSync: z.boolean().default(true).describe('Cuts land on a beat of the music bed: each scene is held up to ~0.35 s longer so the next one starts on a beat (never shorter, the voice keeps its time)'),
				musicVolume: z.number().min(0).max(1).default(0.16),
				/** Music level while the voice speaks (ducking). */
				duckTo: z.number().min(0).max(1).default(0.05),
				sfx: z.boolean().default(true).describe('whoosh on transitions, tap on UI taps, pop on reveals, ding on success'),
				sfxVolume: z.number().min(0).max(1).default(0.5),
			})
			.prefault({}),
		captions: z
			.object({
				enabled: z.boolean().default(false),
				platform: z.enum(['reels', 'tiktok', 'shorts']).default('reels'),
			})
			.prefault({}),
		scenes: z.array(SceneSchema).min(3).max(24),
	})
	.superRefine((s, ctx) => {
		const ids = new Set<string>();
		s.scenes.forEach((sc, i) => {
			if (ids.has(sc.id)) ctx.addIssue({code: 'custom', path: ['scenes', i, 'id'], message: `duplicate scene id «${sc.id}»`});
			ids.add(sc.id);
		});
		const first = s.scenes[0]?.template ?? '';
		if (first !== 'hook' && !first.startsWith('x-')) {
			ctx.addIssue({code: 'custom', path: ['scenes', 0, 'template'], message: 'the first scene must be a hook (or a custom x- shot)'});
		}
		if (s.meta.kind === 'mission' && !s.scenes.some((sc) => sc.template === 'proof' || (sc.template as string) === 'before-after')) {
			ctx.addIssue({code: 'custom', path: ['scenes'], message: 'a mission needs a proof (proof or before-after scene with the real screenshot from Mohammed\'s phone)'});
		}
	});

/** What the script author writes (defaults optional). */
export type ScriptInput = z.input<typeof ScriptSchema>;
/** After validation (defaults filled). */
export type Script = z.output<typeof ScriptSchema>;

/** Identity helper with autocomplete for script files: `export default defineScript({...})`. */
export const defineScript = (s: ScriptInput): ScriptInput => s;
