import {z} from 'zod';
import {defineTemplateSchema, UiBlockSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'walkthrough',
	title: 'Step-by-step walkthrough',
	summary: 'ONE step per scene: the imperative step on top, the app drawn as motion UI inside a phone, with typing and a tap.',
	when: 'The solution part (6 → 35 s). Consecutive steps match-cut automatically, so the phone stays in place.',
	looks: ['phone', 'focus', 'tilt'],
	minSec: 2,
	props: z.object({
		look: z.enum(['phone', 'focus', 'tilt']).default('phone').describe('phone: upright phone right of Hamoudi · focus: the camera zooms into the tapped block · tilt: 3D-tilted phone with depth'),
		step: z.object({n: z.number().int().min(1), total: z.number().int().min(1)}).optional().describe('Step counter «1/3» (shown when total > 2)'),
		app: z.object({
			name: z.string().describe('Tool name for the lower third, e.g. «ChatGPT»'),
			note: z.string().optional().describe('e.g. «مجاني · بدون بطاقة»'),
			color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().describe('App colour (app bar and buttons only)'),
		}),
		ui: z.array(UiBlockSchema).min(1).max(7).describe('The screen, top to bottom. Text must be the REAL text Hamoudi produced.'),
		tap: z.object({target: z.number().int().min(0), atSec: z.number().min(0).default(1)}).optional().describe('Finger taps block #target (0-based) at atSec'),
		scroll: z.number().min(0).max(1200).default(0).describe('Scroll the screen up by N px (long results)'),
	}),
	sfx: (p) => (p.tap ? [{at: p.tap.atSec, sfx: 'tap' as const}] : []),
	example: {
		id: 'step-2',
		voiceover: 'بعدين، الصق هذا البرومبت.',
		screen: {kicker: 'بعدين', headline: 'الصق هذا البرومبت', accent: 'البرومبت'},
		hamoudi: {expression: 'neutral', action: 'point'},
		props: {
			look: 'focus',
			step: {n: 2, total: 3},
			app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
			ui: [
				{type: 'appBar', title: 'ChatGPT'},
				{type: 'input', text: 'اكتب لي سيرة ذاتية بالعربي لخريج محاسبة، صفحة وحدة.', typing: true},
				{type: 'button', label: 'إرسال'},
			],
			tap: {target: 2, atSec: 1.4},
		},
	},
});
