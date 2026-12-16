import {defineScript} from '../../src/schema/script';

/**
 * Sample episode (proves the system end to end). Mission: an Arabic CV with a free tool.
 * Dialect: simple, Gulf/Yemeni-friendly, short sentences, one idea per screen.
 * NOTE: the proof image is a labelled placeholder until Mohammed sends the real screenshot.
 */
export default defineScript({
	meta: {id: '0001-arabic-cv', title: 'سيرة ذاتية عربية بأداة مجانية', kind: 'mission', missionNo: 1},
	voice: {provider: 'piper', rate: 1.15},
	hamoudi: {stage: 2, skills: [], signatureItem: 'headphones'},
	skillCounter: {count: 0, total: 100},
	captions: {enabled: false, platform: 'reels'},
	scenes: [
		{
			id: 'hook',
			template: 'hook',
			voiceover: 'تخرجت، وما أحد رد؟',
			screen: {headline: 'تخرجت وما أحد رد؟', accent: 'رد'},
			hamoudi: {expression: 'think', action: 'enter'},
			props: {variant: 'pain'},
		},
		{
			id: 'request',
			template: 'request',
			voiceover: 'المشكلة مو فيك، المشكلة في السيرة. طلبتوها في التعليقات. أبشر!',
			screen: {kicker: 'المشكلة', headline: 'سيرتك ما تنقرأ', accent: 'تنقرأ'},
			hamoudi: {expression: 'cocky', action: 'abshir'},
			props: {
				request: {text: 'أبغى سيرة ذاتية مرتبة، وأنا متخرج جديد وما عندي خبرة', platform: 'web'},
				reply: 'أبشر',
				replyAtSec: 3,
				missionNo: 1,
			},
		},
		{
			id: 'step-1',
			template: 'walkthrough',
			voiceover: 'أول شي، افتح ChatGPT المجاني. ما يحتاج بطاقة.',
			screen: {kicker: 'أول خطوة', headline: 'افتح ChatGPT المجاني', accent: 'المجاني', sub: 'بدون بطاقة دفع'},
			hamoudi: {expression: 'neutral', action: 'point'},
			props: {
				step: {n: 1, total: 3},
				app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
				ui: [
					{type: 'appBar', title: 'ChatGPT', subtitle: 'النسخة المجانية'},
					{type: 'chat', from: 'ai', text: 'كيف أقدر أساعدك اليوم؟'},
					{type: 'input', placeholder: 'اكتب رسالتك…'},
				],
				tap: {target: 2, atSec: 1.6},
			},
		},
		{
			id: 'step-2',
			template: 'walkthrough',
			transition: 'none',
			voiceover: 'بعدين، الصق هذا البرومبت، وغيّر التخصص حقك.',
			screen: {kicker: 'بعدين', headline: 'الصق هذا البرومبت', accent: 'البرومبت', sub: 'غيّر التخصص والمهارات'},
			hamoudi: {expression: 'neutral', action: 'idle'},
			props: {
				step: {n: 2, total: 3},
				app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
				ui: [
					{type: 'appBar', title: 'ChatGPT', subtitle: 'النسخة المجانية'},
					{
						type: 'input',
						text: 'اكتب لي سيرة ذاتية بالعربي لخريج محاسبة بدون خبرة. صفحة وحدة، مرتبة، وفيها: نبذة قصيرة، التعليم، المهارات، والدورات.',
						typing: true,
					},
					{type: 'button', label: 'إرسال'},
				],
				tap: {target: 2, atSec: 3.2},
			},
		},
		{
			id: 'step-3',
			template: 'walkthrough',
			transition: 'none',
			voiceover: 'وآخر شي، قل له: سوّها PDF، ونزّلها.',
			screen: {kicker: 'وآخر شي', headline: 'نزّلها ملف PDF', accent: 'PDF'},
			hamoudi: {expression: 'happy', action: 'idle'},
			props: {
				step: {n: 3, total: 3},
				app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
				ui: [
					{type: 'appBar', title: 'ChatGPT', subtitle: 'النسخة المجانية'},
					{type: 'card', title: 'نبذة', body: 'خريج محاسبة، دقيق ومنظم، أتعامل مع Excel وأتعلم بسرعة.'},
					{type: 'list', items: ['بكالوريوس محاسبة', 'Excel متقدم', 'دورة محاسبة مالية'], checked: true},
					{type: 'file', name: 'سيرة-ذاتية.pdf', kind: 'pdf'},
				],
				tap: {target: 3, atSec: 2.2},
			},
		},
		{
			// custom shot (extension point): src/custom-shots/example-counter
			id: 'price',
			template: 'custom',
			voiceover: 'وكم تكلف؟ ولا ريال.',
			screen: {kicker: 'كم تكلف؟', headline: 'ولا ريال', accent: 'ريال'},
			hamoudi: {expression: 'cocky', action: 'idle'},
			props: {shotId: 'example-counter', props: {from: 20, to: 0, unit: 'دولار بالشهر', caption: 'النسخة المجانية تكفي'}},
		},
		{
			id: 'proof',
			template: 'proof',
			voiceover: 'وهذي النتيجة من جوالي. نفس الملف، جاهز للإرسال.',
			screen: {headline: 'النتيجة الحقيقية', accent: 'الحقيقية'},
			hamoudi: {expression: 'smug', action: 'idle'},
			props: {
				image: 'episodes/0001-arabic-cv/proof.png',
				frame: 'phone',
				label: 'الصفحة الأولى · PDF',
				holdSec: 1,
				placeholder: true,
			},
		},
		{
			id: 'outro',
			template: 'outro',
			voiceover: 'سكيل جديد انفتح! واكتب مهمتي الجاية في التعليقات.',
			screen: {headline: 'اكتب مهمتي الجاية', accent: 'مهمتي', sub: 'في التعليقات'},
			hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'},
			props: {
				variant: 'next-mission',
				skill: {name: 'السيرة الذاتية', category: 'work', count: 1, total: 100},
				gift: 'whatsapp',
			},
		},
	],
});
