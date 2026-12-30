import {defineScript} from '../../src/schema';

/**
 * 31 Dec 2026, the channel's first video: «شغال في اليمن؟» (Skill 1/100).
 * Source: branch content/hamoudi-ideas, 03_scripts/output/2026-12-31-ai-apps-official-in-yemen.md
 * (drafted with `npx hamoudi import-script`, then finished by hand).
 *
 * WHAT IS LEFT FOR MOHAMMED (the only open slots):
 *   Send one simple Arabic request to each app on his phone and save a screenshot of each reply, cropped,
 *   no contact names. Replace these four files in public/episodes/0004-ai-apps-in-yemen/ (same names):
 *     proof-chatgpt.png · proof-gemini.png · proof-notebook.png · proof-meta-ai.png
 *   then set `placeholder: false` on the four proof scenes. Until then `final` warns PLACEHOLDER: never hand off.
 *   If an app does not answer, drop its tool scene and its proof scene and say so (script rule).
 * Facts (country lists) were read 2026-12-30; re-check them the day before filming.
 */
export default defineScript({
	meta: {id: '0004-ai-apps-in-yemen', title: 'شغال في اليمن؟', kind: 'mission', missionNo: 1},
	voice: {provider: 'auto', rate: 1.15},
	hamoudi: {stage: 2, skills: []},
	skillCounter: {count: 1, total: 100},
	sound: {music: 'soft-pad', sfx: true},
	scenes: [
		{id: 'hook', template: 'hook', voiceover: 'محظور؟ لا!', voiceRate: 1.3, screen: {kicker: 'سؤال الكل', headline: 'محظور علينا؟', accent: 'محظور'}, hamoudi: {expression: 'think', action: 'enter'}, props: {look: 'split', variant: 'flip'}},
		{
			id: 'request',
			template: 'request',
			voiceover: 'أول مهمة لي. الكل يسأل: يشتغل عندنا؟ … أبشر.',
			screen: {kicker: 'مهمة جديدة وصلت', headline: 'يشتغل في اليمن؟', accent: 'اليمن', sub: 'مهام من الناس على الإنترنت'},
			hamoudi: {expression: 'cocky', action: 'abshir'},
			props: {look: 'spotlight', request: {text: 'الذكاء الاصطناعي يشتغل في اليمن؟', platform: 'web'}, reply: 'أبشر', replyAtSec: 3.4, missionNo: 1},
		},
		{
			id: 'list',
			template: 'list-ranking',
			voiceover: 'فتحت الصفحات الرسمية. أربع أدوات… فيها اليمن.',
			screen: {kicker: 'من المصدر الرسمي', headline: 'أربع أدوات', accent: 'أربع', sub: 'قوائم الدول الرسمية'},
			hamoudi: {expression: 'smug', action: 'point'},
			props: {look: 'stack', items: [{text: 'ChatGPT'}, {text: 'Gemini'}, {text: 'Notebook', note: 'من Gemini'}, {text: 'Meta AI'}]},
		},
		{
			id: 'tool-chatgpt',
			template: 'tool-showcase',
			voiceover: 'واحد: ChatGPT. قائمة دوله الرسمية… فيها اليمن. وكمان الخليج كله.',
			screen: {kicker: '1', headline: 'ChatGPT في اليمن', accent: 'اليمن', sub: 'قائمة OpenAI الرسمية'},
			hamoudi: {expression: 'happy', action: 'point'},
			props: {look: 'card', name: 'ChatGPT', tagline: 'اليمن في قائمة دوله الرسمية', icon: 'AI', color: '#0F766E', facts: [{label: 'اليمن ✓', ok: true}, {label: 'الخليج كله ✓', ok: true}, {label: 'ويب وجوال', ok: true}]},
		},
		{
			id: 'tool-gemini',
			template: 'tool-showcase',
			voiceover: 'اثنين: Gemini. اليمن في القائمة… والعربي مدعوم.',
			screen: {kicker: '2', headline: 'Gemini يدعم العربي', accent: 'العربي', sub: 'صفحة مساعدة Google'},
			hamoudi: {expression: 'happy', action: 'point'},
			props: {look: 'card', name: 'Gemini', tagline: 'اليمن في القائمة والعربي مدعوم', icon: 'G', color: '#1D4ED8', facts: [{label: 'اليمن ✓', ok: true}, {label: 'العربي مدعوم', ok: true}]},
		},
		{
			id: 'tool-notebook',
			template: 'tool-showcase',
			voiceover: 'ثلاثة: Gemini Notebook. نفس قائمة Gemini.',
			screen: {kicker: '3', headline: 'نفس قائمة Gemini', accent: 'نفس', sub: 'نفس قائمة دول Gemini'},
			hamoudi: {expression: 'think', action: 'point'},
			props: {look: 'card', name: 'Gemini Notebook', tagline: 'نفس قائمة دول Gemini', icon: 'GN', color: '#4338CA', facts: [{label: 'نفس قائمة Gemini', ok: true}, {label: 'اليمن ✓', ok: true}]},
		},
		{
			id: 'tool-meta',
			template: 'tool-showcase',
			voiceover: 'أربعة: Meta AI. بالعربي في اليمن… داخل واتساب نفسه.',
			screen: {kicker: '4', headline: 'Meta AI في واتساب', accent: 'واتساب', sub: 'بالعربي من فبراير 2025'},
			hamoudi: {expression: 'cocky', action: 'point'},
			props: {look: 'spotlight', name: 'Meta AI', tagline: 'داخل واتساب وإنستغرام وفيسبوك', icon: 'M', color: '#0F766E', facts: [{label: 'بالعربي', ok: true}, {label: 'اليمن ✓', ok: true}]},
		},
		// Proof: four real screenshots, about one second each (philosophy). PLACEHOLDERS until Mohammed's test.
		{
			id: 'proof',
			template: 'proof',
			voiceover: 'بس الكلام ما يكفي… جربتها من جوالي هنا.',
			screen: {kicker: 'دليل · من جوال في اليمن', headline: 'جربتها بنفسي', accent: 'بنفسي'},
			hamoudi: {expression: 'smug', action: 'celebrate'},
			props: {look: 'phone', image: 'episodes/0004-ai-apps-in-yemen/proof-chatgpt.png', label: 'ChatGPT · رد بالعربي', holdSec: 0.6, placeholder: true},
		},
		{id: 'proof-gemini', template: 'proof', voiceover: 'Gemini…', screen: {headline: 'Gemini رد', accent: 'رد'}, hamoudi: {expression: 'happy', action: 'idle'}, props: {look: 'phone', image: 'episodes/0004-ai-apps-in-yemen/proof-gemini.png', label: 'Gemini · رد بالعربي', holdSec: 0.6, placeholder: true}},
		{id: 'proof-notebook', template: 'proof', voiceover: 'Notebook…', screen: {headline: 'Notebook رد', accent: 'رد'}, hamoudi: {expression: 'happy', action: 'idle'}, props: {look: 'phone', image: 'episodes/0004-ai-apps-in-yemen/proof-notebook.png', label: 'Gemini Notebook · رد بالعربي', holdSec: 0.6, placeholder: true}},
		{id: 'proof-meta', template: 'proof', voiceover: 'وMeta AI.', screen: {headline: 'Meta AI رد', accent: 'رد'}, hamoudi: {expression: 'happy', action: 'idle'}, props: {look: 'phone', image: 'episodes/0004-ai-apps-in-yemen/proof-meta-ai.png', label: 'Meta AI · داخل واتساب', holdSec: 0.6, placeholder: true}},
		{
			id: 'warn',
			template: 'list-ranking',
			voiceover: 'بس انتبه… مدعوم ما يعني كل الميزات. والقوائم تتغير.',
			screen: {kicker: 'قبل ما تبدأ', headline: 'انتبه لهذي', accent: 'انتبه'},
			hamoudi: {expression: 'think', action: 'think'},
			props: {look: 'stack', items: [{text: 'مدعوم ≠ كل الميزات'}, {text: 'القوائم تتغير'}]},
		},
		{
			id: 'outro',
			template: 'outro',
			voiceover: 'Skill جديد انفتح… واحد من مية. اكتب مهمتي الجاية.',
			screen: {kicker: 'Skill جديد انفتح ✓ 1/100', headline: 'اكتب مهمتي الجاية', accent: 'مهمتي', sub: 'الروابط الرسمية على واتساب'},
			hamoudi: {expression: 'happy', action: 'levelUp', placement: 'center'},
			props: {look: 'celebrate', variant: 'next-mission', skill: {name: 'أدوات الذكاء في اليمن', category: 'work', count: 1, total: 100}, gift: 'whatsapp'},
		},
	],
});
