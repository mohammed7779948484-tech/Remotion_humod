import {z} from 'zod';
import {AssetSchema, defineTemplateSchema} from '../../schema/define';

const Side = z.object({
	image: AssetSchema.optional().describe('Screenshot of this state (real)'),
	text: z.string().max(160).optional().describe('Or a short text sample of this state'),
	label: z.string().max(24).describe('«قبل» / «بعد» or «أمس» / «اليوم»'),
});

export default defineTemplateSchema({
	id: 'before-after',
	title: 'Before / after',
	summary: 'The same thing before and after: a wipe slider, side-by-side cards, or a flip. Each side is a real image or a short text sample.',
	when: 'Proof part (35 → 45 s), or the «الثأر» diary (a past failure redone). Counts as the mission proof.',
	looks: ['slider', 'side', 'flip'],
	minSec: 2.5,
	props: z.object({
		look: z.enum(['slider', 'side', 'flip']).default('slider').describe('slider: a teal divider wipes from before to after · side: two tilted cards side by side · flip: the card flips from before to after'),
		before: Side,
		after: Side,
		revealAtSec: z.number().min(0).default(1).describe('When the after state is revealed'),
		placeholder: z.boolean().default(false).describe('Stand-in images: shows «صورة تجريبية», QA warns'),
	}),
	sfx: (p) => [{at: p.revealAtSec, sfx: p.look === 'flip' ? 'whip' : 'swish'}, {at: p.revealAtSec + 0.45, sfx: 'ding', volume: 0.6}],
	example: {
		id: 'before-after',
		voiceover: 'نفس السيرة. الأولى قبل، والثانية بعد.',
		screen: {kicker: 'شوف الفرق', headline: 'نفس الملف', accent: 'الملف'},
		hamoudi: {expression: 'smug'},
		props: {look: 'slider', before: {text: 'الاسم: أحمد\nخبرة: لا يوجد\nمهارات: كمبيوتر', label: 'قبل'}, after: {image: 'episodes/0001-arabic-cv/proof.png', label: 'بعد'}, revealAtSec: 1, placeholder: true},
	},
});
