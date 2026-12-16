import type {z} from 'zod';
import type {WalkthroughSceneSchema} from './schema';

export const walkthroughExample: z.input<typeof WalkthroughSceneSchema> = {
	id: 'step-2',
	template: 'walkthrough',
	voiceover: 'بعدين، الصق هذا البرومبت.',
	screen: {kicker: 'بعدين', headline: 'الصق هذا البرومبت', accent: 'البرومبت'},
	hamoudi: {expression: 'neutral', action: 'point'},
	props: {
		step: {n: 2, total: 3},
		app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
		ui: [
			{type: 'appBar', title: 'ChatGPT'},
			{type: 'input', text: 'اكتب لي سيرة ذاتية بالعربي لخريج محاسبة، صفحة وحدة.', typing: true},
			{type: 'button', label: 'إرسال'},
		],
		tap: {target: 2, atSec: 2},
	},
};
