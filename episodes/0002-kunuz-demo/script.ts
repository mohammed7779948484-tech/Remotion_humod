import {defineScript} from '../../src/schema';

/**
 * Demo of the three-layer system (not a channel episode): templates are the stage, library components are
 * placed as `layers` on words of the voice-over, the camera director pushes in on them, sounds come with each
 * component, the music bed is from the Huashu library, and the mix is mastered to −14 LUFS.
 */
export default defineScript({
	meta: {id: '0002-kunuz-demo', title: 'عرض نظام الطبقات الثلاث', kind: 'discovery'},
	voice: {provider: 'auto', rate: 1.1},
	hamoudi: {stage: 2, skills: [], signatureItem: 'headphones'},
	sound: {music: 'calm-tech', musicVolume: 0.2, sfx: true},
	scenes: [
		{
			id: 'hook',
			template: 'hook',
			voiceover: 'سيرتك في دقيقة؟',
			voiceRate: 1.3,
			durationSec: 1.5,
			screen: {headline: 'سيرتك في دقيقة', accent: 'دقيقة'},
			hamoudi: {expression: 'cocky', action: 'enter'},
			props: {look: 'slam', variant: 'result'},
			layers: [{use: 'flying-words', at: 0, forSec: 1.4, props: {words: ['ChatGPT', 'Claude', 'Gemini', 'Canva', 'Notion', 'Gamma', 'CapCut'], intensity: 0.55}}],
		},
		{
			id: 'prompt',
			template: 'diary',
			voiceover: 'اكتب الطلب كذا، واضغط إرسال، والنتيجة مجانية.',
			screen: {kicker: 'الطريقة', headline: 'اكتب الطلب', accent: 'الطلب'},
			hamoudi: {expression: 'neutral', placement: 'left'},
			camera: 'director',
			props: {look: 'log', entry: 'خطوة واحدة', lines: ['طلب واضح وقصير', 'تخصصك ومهاراتك', 'صفحة وحدة PDF']},
			layers: [
				{use: 'prompt-pill', at: 'الطلب', until: 'end', props: {text: 'سيرة ذاتية لمهندس مدني', y: 'lower'}},
				{use: 'cursor-click', at: 'واضغط', forSec: 1.6, props: {x: 140, y: 1260, from: 'right', label: 'إرسال'}},
				{use: 'tag', at: 'مجانية', until: 'end', props: {text: 'مجاني', x: 760, y: 1120}},
			],
		},
		{
			id: 'outro',
			template: 'outro',
			transition: 'iris',
			voiceover: 'ثلاث أدوات بس، وكلها ببلاش.',
			screen: {headline: 'ثلاث أدوات بس', accent: 'أدوات'},
			hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'},
			camera: 'director',
			props: {look: 'minimal', variant: 'next-mission'},
			layers: [
				{use: 'card-stack', at: 'أدوات', until: 'end', props: {y: 'middle', cards: [{title: 'ChatGPT', body: 'يكتب'}, {title: 'Canva', body: 'يصمم'}, {title: 'CapCut', body: 'يمنتج', tone: 'accent'}]}},
				{use: 'impact-burst', at: 'ببلاش', props: {x: 540, y: 960}},
			],
		},
	],
});
