import {defineScript} from '../../src/schema';

/**
 * 1 Jan 2027: «ملزمتك تصير اختبار» (Skill 2/100). Source: content/hamoudi-ideas,
 * 03_scripts/output/2027-01-01-exam-notes-to-quiz.md (import-script draft, finished by hand).
 *
 * WHAT IS LEFT FOR MOHAMMED: run the test on a real ~20-page Arabic ملزمة (his own or a public one, no names)
 * in free Gemini Notebook, then replace in public/episodes/0005-exam-notes-to-quiz/ (same names):
 *   proof.png (the 10 questions) · before-question.png (one question with its page number) · after-page.png (that page)
 * and set `placeholder: false` on the proof scene. If the questions or page numbers are wrong, the episode becomes
 * an honest failure episode (counter stays 1/100) — script rule.
 * Facts read 2026-12-30; re-check before filming.
 */
export default defineScript({
	meta: {id: "0005-exam-notes-to-quiz", title: "ملزمتك تصير اختبار", kind: "mission", missionNo: 2},
	voice: {provider: "auto", rate: 1.15},
	hamoudi: {stage: 2, skills: []},
	skillCounter: {count: 2, total: 100},
	sound: {music: "soft-pad", sfx: true},
	scenes: [
		// 1 · hook (1.5 s): variant `result` · «ملزمتك تختبرك» تضرب الشاشة، والملزمة وراها تطير وتتحول ورقة اختبار
		{id: "hook", template: "hook", voiceover: "ملزمتك تختبرك!", voiceRate: 1.3, screen: {headline: "ملزمتك تختبرك", accent: "تختبرك"}, hamoudi: {expression: "cocky", action: "enter"}, props: {look: "slam"}},
		// 2 · request (4.5 s): بطاقة مشكلة + بطاقة تعليق من «مهام من الناس على الإنترنت»: «الامتحان بعد أسبوع والملزمة 20 صفحة»
		{id: "request", template: "request", voiceover: "مهمة جديدة وصلت. ملزمة 20 صفحة… والامتحان قريب. أبشر.", screen: {kicker: "مهمة جديدة وصلت", headline: "20 صفحة… ووقت ما في", accent: "20", sub: "مهام من الناس على الإنترنت"}, hamoudi: {expression: "think", action: "abshir"}, props: {look: "card", request: {text: "الامتحان بعد أسبوع والملزمة 20 صفحة", platform: "web"}, reply: "أبشر"}},
		// 3 · tool-showcase (5 s): أيقونة Gemini Notebook + شيبس: «مجاني» · «50 مصدر لكل دفتر» · «تطبيق جوال»
		{id: "tool", template: "tool-showcase", voiceover: "الأداة: Gemini Notebook. مجاني… ويشتغل على ملفك أنت.", screen: {kicker: "الأداة", headline: "Gemini Notebook مجاني", accent: "مجاني", sub: "كان اسمه NotebookLM"}, hamoudi: {expression: "smug", action: "point"}, props: {look: "card", name: "Gemini Notebook", tagline: "كان اسمه NotebookLM", icon: "GN", color: "#4338CA", facts: [{label: "مجاني", ok: true}, {label: "50 مصدر لكل دفتر", ok: true}, {label: "تطبيق جوال", ok: true}]}},
		// 4 · walkthrough (3 s): جوال يمين حمّودي، أيقونة التطبيق تنضغط
		{id: "step-1", template: "walkthrough", voiceover: "افتح التطبيق.", screen: {kicker: "خطوة 1", headline: "افتح التطبيق", accent: "افتح"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "Gemini Notebook"}, ui: [{type: "appBar", title: "Gemini Notebook"}, {type: "card", title: "دفاترك", body: "ابدأ دفتر جديد"}], tap: {target: 1, atSec: 1}, step: {n: 1, total: 4}}},
		// 5 · walkthrough (3 s): زر «دفتر جديد» ينضغط
		{id: "step-2", template: "walkthrough", voiceover: "سوّ دفتر جديد.", screen: {kicker: "خطوة 2", headline: "دفتر جديد", accent: "جديد"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "Gemini Notebook"}, ui: [{type: "appBar", title: "Gemini Notebook"}, {type: "button", label: "دفتر جديد"}], tap: {target: 1, atSec: 1}, step: {n: 2, total: 4}}},
		// 6 · walkthrough (3.5 s): ملف PDF ينزل داخل الدفتر
		{id: "step-3", template: "walkthrough", voiceover: "ارفع ملزمتك… PDF.", screen: {kicker: "خطوة 3", headline: "ارفع الملزمة", accent: "ارفع", sub: "ملف PDF"}, hamoudi: {expression: "neutral", action: "point"}, props: {look: "phone", app: {name: "Gemini Notebook"}, ui: [{type: "appBar", title: "Gemini Notebook", subtitle: "دفتر جديد"}, {type: "button", label: "إضافة مصدر"}, {type: "file", name: "الملزمة", kind: "pdf"}], tap: {target: 1, atSec: 1}, step: {n: 3, total: 4}}},
		// 7 · walkthrough (4.5 s): الكاميرا تقرب على خانة الكتابة، ونص البرومبت يتكتب (مختصر)
		{id: "step-4", template: "walkthrough", voiceover: "الصق البرومبت هذا… وخلّه من ملفك بس.", screen: {kicker: "خطوة 4", headline: "الصق البرومبت", accent: "البرومبت", sub: "البرومبت كامل على واتساب"}, hamoudi: {expression: "think", action: "point"}, props: {look: "focus", app: {name: "Gemini Notebook"}, ui: [{type: "appBar", title: "Gemini Notebook", subtitle: "مصدر واحد"}, {type: "file", name: "الملزمة", kind: "pdf"}, {type: "input", placeholder: "سوّ لي 10 أسئلة من الملف بس…"}], tap: {target: 2, atSec: 1.2}, step: {n: 4, total: 4}}},
		// 8 · proof (5 s): اللقطة الحقيقية لشاشة الأسئلة داخل جوال متحرك (حوالي ثانية)
		{id: "proof", template: "proof", voiceover: "وهذي النتيجة… 10 أسئلة، بإجاباتها.", screen: {kicker: "دليل", headline: "10 أسئلة", accent: "10", sub: "من الملزمة نفسها"}, hamoudi: {expression: "happy", action: "celebrate"}, props: {look: "phone", image: "episodes/0005-exam-notes-to-quiz/proof.png", label: "من الملزمة نفسها", holdSec: 1, placeholder: true}},
		// 9 · before-after (6 s): بطاقتين: يسار سؤال وإجابته «صفحة X»، يمين صفحة X من الملزمة والسطر معلّم
		{id: "before-after", template: "before-after", voiceover: "بس لا تصدّق على طول… افتح الصفحة، وتأكد.", screen: {kicker: "تأكد بنفسك", headline: "افتح الصفحة وتأكد", accent: "وتأكد"}, hamoudi: {expression: "think", action: "think"}, props: {look: "side", before: {label: "السؤال", image: "episodes/0005-exam-notes-to-quiz/before-question.png"}, after: {label: "الصفحة", image: "episodes/0005-exam-notes-to-quiz/after-page.png"}}},
		// 10 · list-ranking (4 s): صفين: «جاوب أول» · «بعدين شوف الإجابة»
		{id: "list", template: "list-ranking", voiceover: "وجاوب أنت أول… بعدين شوف الإجابة.", screen: {kicker: "طريقة المراجعة", headline: "جاوب أول", accent: "أول"}, hamoudi: {expression: "smug", action: "point"}, props: {look: "stack", items: [{text: "جاوب أول"}, {text: "بعدين شوف الإجابة"}]}},
		// 11 · outro (5.5 s): شارة «Skill جديد انفتح ✓ 2/100» + بطاقة CTA
		{id: "outro", template: "outro", voiceover: "Skill جديد انفتح… اثنين من مية. البرومبت على واتساب. اكتب مهمتي الجاية.", screen: {headline: "اكتب مهمتي الجاية", accent: "مهمتي", sub: "البرومبت على واتساب"}, hamoudi: {expression: "happy", action: "levelUp", placement: "center"}, props: {look: "celebrate", variant: "next-mission", skill: {name: "مراجعة الامتحان من الملزمة", category: "study", count: 2, total: 100}, gift: "whatsapp"}},
	],
});
