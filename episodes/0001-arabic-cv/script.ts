import {defineScript} from '../../src/schema';

/**
 * Sample episode v2 (proves the system end to end). Mission: an Arabic CV with a free tool.
 * Dialect: simple, Gulf/Yemeni-friendly, short sentences, one idea per screen.
 * Uses: hook (slam) → request (thread) → tool-showcase → 3 walkthrough steps (match cuts, focus zoom)
 *       → stat (bar) → custom shot x-price-counter → proof (stamp) → outro (celebrate).
 * NOTE: the proof image is a labelled placeholder until Mohammed sends the real screenshot.
 */
export default defineScript({
	meta: {id: '0001-arabic-cv', title: 'سيرة ذاتية عربية بأداة مجانية', kind: 'mission', missionNo: 1},
	voice: {provider: 'auto', rate: 1.15},
	hamoudi: {stage: 2, skills: [], signatureItem: 'headphones'},
	skillCounter: {count: 0, total: 100},
	sound: {music: 'soft-pad', sfx: true},
	captions: {enabled: false, platform: 'reels'},
	scenes: [
		{
			id: 'hook',
			template: 'hook',
			voiceover: 'ما أحد رد؟',
			voiceRate: 1.3,
			screen: {headline: 'تخرجت وما أحد رد؟', accent: 'رد'},
			hamoudi: {expression: 'think', action: 'enter'},
			props: {look: 'slam', variant: 'pain'},
		},
		{
			id: 'request',
			template: 'request',
			voiceover: 'المشكلة مو فيك، المشكلة في السيرة. طلبتوها في التعليقات… أبشر!',
			screen: {kicker: 'المشكلة', headline: 'سيرتك ما تنقرأ', accent: 'تنقرأ'},
			hamoudi: {expression: 'cocky', action: 'abshir'},
			props: {
				look: 'thread',
				request: {text: 'أبغى سيرة ذاتية مرتبة، وأنا متخرج جديد وما عندي خبرة', platform: 'web'},
				reply: 'أبشر',
				replyAtSec: 3.4,
				missionNo: 1,
			},
		},
		{
			id: 'tool',
			template: 'tool-showcase',
			voiceover: 'الأداة: ChatGPT المجاني. ما يحتاج بطاقة، ويشتغل من الجوال.',
			screen: {kicker: 'الأداة', headline: 'مجاني وبدون بطاقة', accent: 'مجاني'},
			hamoudi: {expression: 'cocky', action: 'point'},
			props: {
				look: 'card',
				name: 'ChatGPT',
				tagline: 'يكتب لك ويرتب سيرتك',
				icon: 'AI',
				color: '#0F766E',
				facts: [
					{label: 'مجاني', ok: true},
					{label: 'يحتاج بطاقة', ok: false},
					{label: 'يشتغل من الجوال', ok: true},
				],
			},
		},
		{
			id: 'step-1',
			template: 'walkthrough',
			voiceover: 'أول شي، افتح المحادثة واضغط على خانة الكتابة.',
			screen: {kicker: 'أول خطوة', headline: 'افتح المحادثة', accent: 'افتح'},
			hamoudi: {expression: 'neutral', action: 'point'},
			props: {
				look: 'phone',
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
			voiceover: 'بعدين، الصق هذا البرومبت، وغيّر التخصص حقك.',
			screen: {kicker: 'بعدين', headline: 'الصق هذا البرومبت', accent: 'البرومبت', sub: 'غيّر التخصص حقك'},
			hamoudi: {expression: 'neutral', action: 'idle'},
			props: {
				look: 'focus',
				step: {n: 2, total: 3},
				app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
				ui: [
					{type: 'appBar', title: 'ChatGPT', subtitle: 'النسخة المجانية'},
					{type: 'input', text: 'اكتب لي سيرة ذاتية بالعربي لخريج محاسبة بدون خبرة. صفحة وحدة، مرتبة، وفيها: نبذة قصيرة، التعليم، المهارات، والدورات.', typing: true},
					{type: 'button', label: 'إرسال'},
				],
				tap: {target: 2, atSec: 2.8},
			},
		},
		{
			id: 'step-3',
			template: 'walkthrough',
			voiceover: 'وآخر شي، قل له: سوّها PDF، ونزّلها.',
			screen: {kicker: 'وآخر شي', headline: 'نزّلها ملف PDF', accent: 'PDF'},
			hamoudi: {expression: 'happy', action: 'idle'},
			props: {
				look: 'phone',
				step: {n: 3, total: 3},
				app: {name: 'ChatGPT', note: 'مجاني · بدون بطاقة', color: '#0F766E'},
				ui: [
					{type: 'appBar', title: 'ChatGPT', subtitle: 'النسخة المجانية'},
					{type: 'card', title: 'نبذة', body: 'خريج محاسبة، دقيق ومنظم، أتعامل مع Excel وأتعلم بسرعة.'},
					{type: 'list', items: ['بكالوريوس محاسبة', 'Excel متقدم', 'دورة محاسبة مالية'], checked: true},
					{type: 'file', name: 'سيرة-ذاتية.pdf', kind: 'pdf'},
				],
				tap: {target: 3, atSec: 2},
			},
		},
		{
			id: 'time',
			template: 'stat',
			voiceover: 'كذا خلصت في عشر دقايق، بدل يوم كامل.',
			screen: {kicker: 'الوقت', headline: 'بدل يوم كامل', accent: 'يوم'},
			hamoudi: {expression: 'happy', action: 'idle'},
			props: {look: 'bar', value: 10, from: 0, unit: 'دقايق', compare: {label: 'قبل', value: 480, unitLabel: 'يوم كامل'}},
		},
		{
			// custom shot (extension point): src/custom-shots/x-price-counter
			id: 'price',
			template: 'x-price-counter',
			voiceover: 'وكم تكلف؟ ولا ريال.',
			screen: {kicker: 'كم تكلف؟', headline: 'ولا ريال', accent: 'ريال'},
			hamoudi: {expression: 'cocky', action: 'idle'},
			props: {from: 20, to: 0, unit: 'دولار بالشهر', caption: 'النسخة المجانية تكفي'},
		},
		{
			id: 'proof',
			template: 'proof',
			voiceover: 'وهذي النتيجة من جوالي. نفس الملف، جاهز للإرسال.',
			screen: {headline: 'النتيجة الحقيقية', accent: 'الحقيقية'},
			hamoudi: {expression: 'smug', action: 'idle'},
			props: {look: 'stamp', image: 'episodes/0001-arabic-cv/proof.png', label: 'الصفحة الأولى · PDF', holdSec: 1, placeholder: true},
		},
		{
			id: 'outro',
			template: 'outro',
			voiceover: 'سكيل جديد انفتح! واكتب مهمتي الجاية في التعليقات.',
			screen: {headline: 'اكتب مهمتي الجاية', accent: 'مهمتي', sub: 'في التعليقات'},
			hamoudi: {expression: 'happy', action: 'celebrate', placement: 'center'},
			props: {look: 'celebrate', variant: 'next-mission', skill: {name: 'السيرة الذاتية', category: 'work', count: 1, total: 100}, gift: 'whatsapp'},
		},
	],
});
