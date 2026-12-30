import {defineScript} from '../../src/schema';

/**
 * 3 Jan 2027: «جدولك جاهز» (Skill 4/100). Source: content/hamoudi-ideas,
 * 03_scripts/output/2027-01-03-exam-timetable-to-plan.md (import-script draft, finished by hand).
 *
 * WHAT IS LEFT FOR MOHAMMED: make a mock exam timetable (labelled «جدول مثال», no school or student names),
 * photograph it, upload it to free Gemini with the prompt, and replace in public/episodes/0007-exam-timetable-to-plan/:
 *   before.png (the timetable photo) · proof.png (Gemini's day-by-day plan) · after.png (the plan again, may be the same file)
 * then set `placeholder: false` on the proof scene. If the plan gets a date wrong, shot «list» says so (script rule).
 */
export default defineScript({
	meta: {id: "0007-exam-timetable-to-plan", title: "جدولك جاهز", kind: "mission", missionNo: 4},
	voice: {provider: "auto", rate: 1.15},
	hamoudi: {stage: 2, skills: []},
	skillCounter: {count: 4, total: 100},
	sound: {music: "soft-pad", sfx: true},
	scenes: [
		// 1 · hook (1.5 s): variant `pain` · الشاشة تنقسم: يسار روزنامة أيامها تطيح ورقة ورقة، يمين «باقي كم يوم؟»
		{id: "hook", template: "hook", voiceover: "كم باقي؟", voiceRate: 1.3, screen: {headline: "باقي كم يوم؟", accent: "كم"}, hamoudi: {expression: "oops", action: "enter"}, props: {look: "split"}},
		// 2 · request (4.5 s): بطاقة مشكلة + تعليق من «مهام من الناس على الإنترنت»: «الامتحانات قربت… وما أدري من وين أبدأ»
		{id: "request", template: "request", voiceover: "مهمة جديدة وصلت. جدول امتحانات… وما في خطة. أبشر.", screen: {kicker: "مهمة جديدة وصلت", headline: "من وين أبدأ؟", accent: "أبدأ", sub: "مهام من الناس على الإنترنت"}, hamoudi: {expression: "think", action: "abshir"}, props: {look: "card", request: {text: "الامتحانات قربت… وما أدري من وين أبدأ", platform: "web"}, reply: "أبشر"}},
		// 3 · tool-showcase (5 s): أيقونة Gemini + شيبس: «مجاني» · «تطبيق بالعربي» · «ترفع لين 10 ملفات»
		{id: "tool", template: "tool-showcase", voiceover: "قبل يومين: كيف تذاكر. اليوم: متى. الأداة… Gemini.", screen: {kicker: "الأداة", headline: "Gemini: متى تذاكر", accent: "متى", sub: "تكملة حلقة الملزمة"}, hamoudi: {expression: "smug", action: "point"}, props: {look: "card", name: "Gemini", tagline: "تكملة حلقة الملزمة", icon: "G", color: "#1D4ED8", facts: [{label: "مجاني", ok: true}, {label: "تطبيق بالعربي", ok: true}, {label: "ترفع لين 10 ملفات", ok: true}]}},
		// 4 · walkthrough (3 s): الكاميرا تلقط جدول امتحانات على ورقة، وعليه ختم صغير «جدول مثال»
		{id: "step-1", template: "walkthrough", voiceover: "صوّر جدول امتحاناتك.", screen: {kicker: "خطوة 1", headline: "صوّر الجدول", accent: "صوّر", sub: "هذا جدول مثال"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "Gemini"}, ui: [{type: "appBar", title: "الكاميرا"}, {type: "card", title: "جدول مثال", body: "الامتحانات · الأحد إلى الخميس"}, {type: "button", label: "صوّر"}], tap: {target: 2, atSec: 1}, step: {n: 1, total: 5}}},
		// 5 · walkthrough (2.5 s): أيقونة Gemini تنضغط
		{id: "step-2", template: "walkthrough", voiceover: "افتح Gemini.", screen: {kicker: "خطوة 2", headline: "افتح Gemini", accent: "افتح"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "Gemini"}, ui: [{type: "appBar", title: "Gemini"}, {type: "chat", from: "ai", text: "كيف أقدر أساعدك؟"}], step: {n: 2, total: 5}}},
		// 6 · walkthrough (3 s): زر الإضافة ← الصورة تنزل داخل خانة الكتابة
		{id: "step-3", template: "walkthrough", voiceover: "ارفع صورة الجدول.", screen: {kicker: "خطوة 3", headline: "ارفع الصورة", accent: "ارفع"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "Gemini"}, ui: [{type: "appBar", title: "Gemini"}, {type: "button", label: "+"}, {type: "file", name: "جدول الامتحانات", kind: "image"}], tap: {target: 1, atSec: 1}, step: {n: 3, total: 5}}},
		// 7 · walkthrough (4 s): الكاميرا تقرب على خانتين فاضيتين في البرومبت: [التاريخ] و[المادة] تتعبّى
		{id: "step-4", template: "walkthrough", voiceover: "اكتب تاريخ اليوم… والمادة الأصعب.", screen: {kicker: "خطوة 4", headline: "التاريخ والمادة الأصعب", accent: "الأصعب"}, hamoudi: {expression: "think", action: "point"}, props: {look: "focus", app: {name: "Gemini"}, ui: [{type: "appBar", title: "Gemini"}, {type: "file", name: "جدول الامتحانات", kind: "image"}, {type: "input", placeholder: "اليوم [التاريخ]، وأصعب مادة [المادة]…"}], tap: {target: 2, atSec: 1.2}, step: {n: 4, total: 5}}},
		// 8 · walkthrough (3 s): نص البرومبت (مختصر) وزر الإرسال ينضغط
		{id: "step-5", template: "walkthrough", voiceover: "الصق البرومبت… وأرسل.", screen: {kicker: "خطوة 5", headline: "الصق وأرسل", accent: "وأرسل", sub: "البرومبت كامل على واتساب"}, hamoudi: {expression: "cocky", action: "point"}, props: {look: "focus", app: {name: "Gemini"}, ui: [{type: "appBar", title: "Gemini"}, {type: "input", placeholder: "سوّ لي خطة مذاكرة يوم بيوم…"}, {type: "button", label: "إرسال"}], tap: {target: 2, atSec: 1.2}, step: {n: 5, total: 5}}},
		// 9 · proof (5 s): اللقطة الحقيقية: الخطة كجدول داخل جوال متحرك (حوالي ثانية)
		{id: "proof", template: "proof", voiceover: "وهذي الخطة… يوم بيوم، لين آخر امتحان.", screen: {kicker: "دليل", headline: "يوم بيوم", accent: "يوم", sub: "لين آخر امتحان"}, hamoudi: {expression: "happy", action: "celebrate"}, props: {look: "phone", image: "episodes/0007-exam-timetable-to-plan/proof.png", label: "لين آخر امتحان", holdSec: 1, placeholder: true}},
		// 10 · before-after (5 s): قبل: صورة جدول المثال · بعد: الخطة؛ خط teal يمسح بينهم
		{id: "before-after", template: "before-after", voiceover: "من صورة جدول… لخطة كاملة.", screen: {kicker: "قبل وبعد", headline: "من صورة لخطة", accent: "لخطة"}, hamoudi: {expression: "smug", action: "point"}, props: {look: "slider", placeholder: true, before: {label: "قبل", image: "episodes/0007-exam-timetable-to-plan/before.png"}, after: {label: "بعد", image: "episodes/0007-exam-timetable-to-plan/after.png"}}},
		// 11 · list-ranking (5 s): صفين: «شيك على التواريخ» · «عدّلها على كيفك»
		{id: "list", template: "list-ranking", voiceover: "بس شيك على التواريخ… والخطة اقتراح، عدّلها على كيفك.", screen: {kicker: "قبل ما تمشي عليها", headline: "شيك وعدّل", accent: "شيك"}, hamoudi: {expression: "think", action: "think"}, props: {look: "stack", items: [{text: "شيك على التواريخ"}, {text: "عدّلها على كيفك"}]}},
		// 12 · outro (5.5 s): شارة «Skill جديد انفتح ✓ 4/100» + بطاقة CTA
		{id: "outro", template: "outro", voiceover: "Skill جديد انفتح… أربعة من مية. البرومبت على واتساب. اكتب مهمتي الجاية.", screen: {headline: "اكتب مهمتي الجاية", accent: "مهمتي", sub: "البرومبت على واتساب"}, hamoudi: {expression: "happy", action: "levelUp", placement: "center"}, props: {look: "celebrate", variant: "next-mission", skill: {name: "جدولك جاهز", category: "study", count: 4, total: 100}, gift: "whatsapp"}},
	],
});
