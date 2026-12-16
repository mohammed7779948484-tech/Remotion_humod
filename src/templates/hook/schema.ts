import {z} from 'zod';
import {AssetSchema, defineTemplateSchema, PersonSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'hook',
	title: 'Hook',
	summary: 'The first 1.5 s: a person\'s pain, the result first, a flip, the famous mistake, or a real comment. 2–4 words, readable instantly.',
	when: 'Always scene 1. Hard cap 1.5 s (QA fails above). Voice-over ≤ 4 short words.',
	looks: ['card', 'slam', 'split'],
	maxSec: 1.5,
	minSec: 1.1,
	props: z
		.object({
			look: z.enum(['card', 'slam', 'split']).default('card').describe('card: headline card in the top third · slam: huge bare headline slams in with a camera hit · split: image/result on the left half, words on the right'),
			variant: z.enum(['pain', 'result', 'flip', 'mistake', 'comment']).default('pain').describe('pain: speak to one person\'s pain · result: show the result first (image) · flip: kicker, beat, opposite headline · mistake: «لا تسوي كذا…» with the mistake (image) · comment: a real comment on screen'),
			image: AssetSchema.optional().describe('Result or mistake image (variants result / mistake, look split)'),
			comment: z.object({author: PersonSchema, text: z.string().min(1)}).optional().describe('Variant comment only'),
			showSkillCounter: z.boolean().default(true).describe('Small «Skills N/100» counter in the corner'),
		})
		.prefault({}),
	sfx: (p) => [{at: 0, sfx: p.look === 'slam' ? 'whip' : 'pop', volume: 0.8}],
	example: {
		id: 'hook',
		voiceover: 'تخرجت وما أحد رد؟',
		screen: {headline: 'تخرجت وما أحد رد؟', accent: 'رد'},
		hamoudi: {expression: 'think', action: 'enter'},
		props: {look: 'slam', variant: 'pain'},
	},
});
