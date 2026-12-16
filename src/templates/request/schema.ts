import {z} from 'zod';
import {defineTemplateSchema, PersonSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'request',
	title: 'Problem / request card',
	summary: 'The follower\'s request or the problem, then Hamoudi answers «أبشر» (1.5 → 6 s).',
	when: 'Right after the hook in missions. Names only with consent; otherwise «من الناس على الإنترنت».',
	looks: ['card', 'thread', 'spotlight'],
	minSec: 2.2,
	props: z.object({
		look: z.enum(['card', 'thread', 'spotlight']).default('card').describe('card: problem card + comment card · thread: a DM thread (their message, then Hamoudi\'s reply bubble) · spotlight: the comment big in the centre, key words marked'),
		request: z.object({
			from: PersonSchema.optional().describe('Omit for «مهام من الناس على الإنترنت» (no name shown)'),
			text: z.string().min(1).max(140),
			platform: z.enum(['tiktok', 'instagram', 'youtube', 'whatsapp', 'x', 'web']).default('instagram'),
		}),
		reply: z.string().default('أبشر').describe("Hamoudi's reply bubble"),
		replyAtSec: z.number().min(0).default(1.2).describe('When the reply pops (s from scene start); align it with «أبشر» in the voice'),
		missionNo: z.number().int().positive().optional().describe('Shown as «مهمة رقم N»'),
	}),
	sfx: (p) => [
		{at: 0.15, sfx: 'swish', volume: 0.6},
		{at: p.replyAtSec + 0.25, sfx: 'pop'},
	],
	example: {
		id: 'request',
		voiceover: 'وصلني طلب في التعليقات. أبشر!',
		screen: {kicker: 'المشكلة', headline: 'سيرتك ما تنقرأ', accent: 'تنقرأ'},
		hamoudi: {expression: 'cocky', action: 'abshir'},
		props: {look: 'thread', request: {text: 'أبغى سيرة ذاتية مرتبة، وأنا متخرج جديد', platform: 'web'}, reply: 'أبشر', replyAtSec: 1.2, missionNo: 14},
	},
});
