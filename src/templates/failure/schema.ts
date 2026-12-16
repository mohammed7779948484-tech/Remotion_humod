import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'failure',
	title: 'Honest failure beat',
	summary: '«المهمة فشلت»: coral accent, a glitch, the honest reason and the lesson. Funny on Hamoudi, never on the requester.',
	when: 'Failure episodes («سجل الفشل») or the «خربتها» flip inside a mission. Never mock the name: say «المهمة فشلت».',
	looks: ['glitch', 'calm'],
	minSec: 2.5,
	props: z.object({
		look: z.enum(['glitch', 'calm']).default('glitch').describe('glitch: a short screen glitch and shake, then the reason · calm: a quiet coral card, no glitch'),
		reason: z.string().max(80).describe('Why it failed, honestly («الأداة ما تدعم العربي»)'),
		lesson: z.string().max(80).optional().describe('What it teaches / what comes next («الحل في الحلقة الجاية»)'),
		tag: z.string().max(24).default('المهمة فشلت'),
	}),
	sfx: () => [{at: 0.1, sfx: 'fail' as const}],
	example: {
		id: 'fail',
		voiceover: 'أبشر، سهلة!… خربتها. الأداة ما تدعم العربي.',
		screen: {headline: 'خربتها', accent: 'خربتها'},
		hamoudi: {expression: 'oops', action: 'oops'},
		props: {look: 'glitch', reason: 'الأداة ما تدعم العربي', lesson: 'جربت بديل… في الحلقة الجاية'},
	},
});
