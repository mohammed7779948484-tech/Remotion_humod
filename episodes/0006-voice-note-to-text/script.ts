import {defineScript} from '../../src/schema';

/**
 * 2 Jan 2027: «الفويس صار كلام» (Skill 3/100). Source: content/hamoudi-ideas,
 * 03_scripts/output/2027-01-02-voice-note-to-text.md (import-script draft, finished by hand).
 *
 * WHAT IS LEFT FOR MOHAMMED: turn on WhatsApp voice-message transcripts, pick Arabic, record a ~2-minute voice note
 * in his own dialect, transcribe it, and replace public/episodes/0006-voice-note-to-text/proof.png with a screenshot of
 * the voice note and its text (cropped, no contact names). Then set `placeholder: false` on the proof scene.
 * If Arabic is not offered or the text is badly wrong, say so honestly or switch to the failure angle (script rule).
 * If his voice note is not 2 minutes, change the hook («فويس دقيقتين؟») and the proof together.
 */
export default defineScript({
	meta: {id: "0006-voice-note-to-text", title: "الفويس صار كلام", kind: "mission", missionNo: 3},
	voice: {provider: "auto", rate: 1.15},
	hamoudi: {stage: 2, skills: []},
	skillCounter: {count: 3, total: 100},
	sound: {music: "soft-pad", sfx: true},
	scenes: [
		// 1 · hook (1.5 s): variant `pain` · بطاقة تنزل في الثلث العلوي فيها «فويس دقيقتين؟»، وتحتها فقاعة فويس طويلة والعدّاد يوقف على 2:00 (نفس طول فويس الدليل في اللقطة 9؛ لو طول فويس محمد الحقيقي اختلف، تتغير اللقطتين 1 و9 مع بعض)
		{id: "hook", template: "hook", voiceover: "فويس دقيقتين؟", voiceRate: 1.3, screen: {headline: "فويس دقيقتين؟", accent: "دقيقتين"}, hamoudi: {expression: "oops", action: "enter"}, props: {look: "card"}},
		// 2 · request (4.5 s): رسالة من «مهام من الناس على الإنترنت»: «القروب كله فويسات… وأنا في المحاضرة»، وبعدها فقاعة رد حمّودي «أبشر»
		{id: "request", template: "request", voiceover: "مهمة جديدة وصلت. فويسات طويلة… وما تقدر تسمع. أبشر.", screen: {kicker: "مهمة جديدة وصلت", headline: "ما أقدر أسمع", accent: "أسمع", sub: "مهام من الناس على الإنترنت"}, hamoudi: {expression: "think", action: "abshir"}, props: {look: "thread", request: {text: "القروب كله فويسات… وأنا في المحاضرة", platform: "web"}, reply: "أبشر"}},
		// 3 · tool-showcase (4.5 s): أيقونة واتساب في النص، وحولها: «بدون تطبيق جديد» · «يقلب الفويس نص»
		{id: "tool", template: "tool-showcase", voiceover: "الحل… داخل واتساب نفسه. بدون أي تطبيق.", screen: {kicker: "الأداة", headline: "داخل واتساب", accent: "واتساب", sub: "نصوص الرسائل الصوتية"}, hamoudi: {expression: "smug", action: "point"}, props: {look: "spotlight", name: "واتساب", tagline: "نصوص الرسائل الصوتية", icon: "و", color: "#15803D", facts: [{label: "بدون تطبيق جديد", ok: true}, {label: "يقلب الفويس نص", ok: true}]}},
		// 4 · walkthrough (2.5 s): أيقونة الإعدادات تنضغط
		{id: "step-1", template: "walkthrough", voiceover: "افتح الإعدادات.", screen: {kicker: "خطوة 1", headline: "الإعدادات", accent: "الإعدادات"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "واتساب"}, ui: [{type: "appBar", title: "واتساب"}, {type: "button", label: "الإعدادات"}], tap: {target: 1, atSec: 1}, step: {n: 1, total: 5}}},
		// 5 · walkthrough (2.5 s): قائمة «الدردشات» تنضغط
		{id: "step-2", template: "walkthrough", voiceover: "ادخل الدردشات.", screen: {kicker: "خطوة 2", headline: "الدردشات", accent: "الدردشات"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "واتساب"}, ui: [{type: "appBar", title: "واتساب"}, {type: "button", label: "الدردشات"}], tap: {target: 1, atSec: 1}, step: {n: 2, total: 5}}},
		// 6 · walkthrough (3.5 s): الكاميرا تقرب على مفتاح «نصوص الرسائل الصوتية» وهو يتشغّل
		{id: "step-3", template: "walkthrough", voiceover: "شغّل نصوص الرسائل الصوتية.", screen: {kicker: "خطوة 3", headline: "شغّل النصوص", accent: "شغّل", sub: "الاسم كما يظهر في جوالك"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "focus", app: {name: "واتساب"}, ui: [{type: "appBar", title: "واتساب"}, {type: "button", label: "نصوص الرسائل الصوتية"}], tap: {target: 1, atSec: 1}, step: {n: 3, total: 5}}},
		// 7 · walkthrough (2.5 s): قائمة اللغات، و«العربية» تتعلّم
		{id: "step-4", template: "walkthrough", voiceover: "اختار العربي.", screen: {kicker: "خطوة 4", headline: "اللغة: العربي", accent: "العربي"}, hamoudi: {expression: "happy", action: "point"}, props: {look: "focus", app: {name: "واتساب"}, ui: [{type: "appBar", title: "واتساب"}, {type: "button", label: "العربية"}], tap: {target: 1, atSec: 1}, step: {n: 4, total: 5}}},
		// 8 · walkthrough (4 s): إصبع يضغط مطوّل على فقاعة الفويس، ويطلع خيار التحويل لنص
		{id: "step-5", template: "walkthrough", voiceover: "ارجع للفويس… اضغط مطوّل، وحوّله نص.", screen: {kicker: "خطوة 5", headline: "اضغط مطوّل", accent: "مطوّل"}, hamoudi: {expression: "cocky", action: "point"}, props: {look: "phone", app: {name: "واتساب"}, ui: [{type: "appBar", title: "واتساب", subtitle: "القروب"}, {type: "card", title: "رسالة صوتية", body: "2:00"}, {type: "button", label: "تحويل لنص"}], tap: {target: 2, atSec: 1.4}, step: {n: 5, total: 5}}},
		// 9 · proof (5 s): اللقطة الحقيقية: الفويس والنص تحته (حوالي ثانية) داخل جوال متحرك
		{id: "proof", template: "proof", voiceover: "وهذا فويس دقيقتين بصوتي… صار كلام.", screen: {kicker: "دليل", headline: "صار كلام", accent: "كلام", sub: "فويس دقيقتين"}, hamoudi: {expression: "happy", action: "celebrate"}, props: {look: "phone", image: "episodes/0006-voice-note-to-text/proof.png", label: "فويس دقيقتين", holdSec: 1, placeholder: true}},
		// 10 · list-ranking (5 s): صفين: «النسخ في جوالك» · «حتى واتساب ما يسمعه»
		{id: "list", template: "list-ranking", voiceover: "وكمان… النسخ يصير في جوالك. حتى واتساب ما يسمعه.", screen: {kicker: "وكمان", headline: "في جوالك بس", accent: "جوالك", sub: "حسب مدونة واتساب الرسمية"}, hamoudi: {expression: "smug", action: "point"}, props: {look: "stack", items: [{text: "النسخ في جوالك"}, {text: "حتى واتساب ما يسمعه"}]}},
		// 11 · outro (7 s): شارة «Skill جديد انفتح ✓ 3/100» + بطاقة CTA
		{id: "outro", template: "outro", voiceover: "Skill جديد انفتح… ثلاثة من مية. جرّبه على فويس بلهجتك، وقل لي فهم؟ اكتب مهمتي الجاية.", screen: {headline: "اكتب مهمتي الجاية", accent: "مهمتي", sub: "الخطوات على واتساب"}, hamoudi: {expression: "happy", action: "levelUp", placement: "center"}, props: {look: "celebrate", variant: "next-mission", skill: {name: "الفويس صار كلام", category: "study", count: 3, total: 100}, gift: "whatsapp"}},
	],
});
