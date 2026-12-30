/** Ideas-branch script (.md) → draft episode script.ts: `npm test`. */
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ideasToScriptTs, parseIdeasScript} from '../pipeline/lib/ideas-script';

const MD = `---
title: "30 صفحة في صفحة"
date: 2027-01-07
skill_counter: "7/100"
---
# 30 صفحة في صفحة

## اللقطات
### 1 · hook (1.5 ث)
- يظهر: \`hook\` · look \`slam\` · كومة أوراق تنضغط
- يقول: «30 صفحة؟… وحدة!»
- الشاشة: kicker — · headline «30 ← 1» · accent «1» · sub —
- الوجه: cocky · enter

### 2 · walkthrough (3 ث)
- يظهر: \`walkthrough\` · look \`phone\` · التطبيق يفتح
- يقول: «افتح Gemini.»
- الشاشة: kicker «خطوة 1» · headline «افتح Gemini» · accent «افتح» · sub —
- الوجه: neutral · point

### 3 · walkthrough (3 ث)
- يظهر: \`walkthrough\` · look \`nope\` · زر الإضافة
- يقول: «ارفع الملف.»
- الشاشة: kicker «خطوة 2» · headline «ارفع الملف» · accent «ارفع» · sub «PDF»
- الوجه: grin · point

## الهدية (واتساب)
لا تُقرأ كلقطة
`;

test('parses shots, screen layers, face, look and the skill counter', () => {
	const s = parseIdeasScript(MD);
	assert.equal(s.title, '30 صفحة في صفحة');
	assert.equal(s.skillCount, 7);
	assert.equal(s.shots.length, 3);
	assert.deepEqual(s.shots[0].screen, {headline: '30 ← 1', accent: '1'});
	assert.equal(s.shots[0].voiceover, '30 صفحة؟… وحدة!');
	assert.equal(s.shots[0].look, 'slam');
	assert.equal(s.shots[0].seconds, 1.5);
	assert.deepEqual([s.shots[1].expression, s.shots[1].action], ['neutral', 'point']);
	assert.equal(s.shots[2].screen.sub, 'PDF');
	assert.equal(s.shots[2].look, undefined, 'unknown look is dropped');
	assert.equal(s.shots[2].expression, 'neutral', 'unknown face falls back');
	assert.ok(s.notes.some((n) => n.includes('nope')) && s.notes.some((n) => n.includes('grin')));
});

test('writes a draft script.ts with numbered steps and the hook rate', () => {
	const ts = ideasToScriptTs(parseIdeasScript(MD), '0009-test', 'x.md');
	assert.match(ts, /id: "hook", template: "hook", voiceover: "30 صفحة؟… وحدة!", voiceRate: 1.3/);
	assert.match(ts, /id: "step-1".*step: \{n: 1, total: 2\}/);
	assert.match(ts, /id: "step-2".*step: \{n: 2, total: 2\}/);
	assert.match(ts, /skillCounter: \{count: 7, total: 100\}/);
	assert.doesNotMatch(ts, /الهدية/);
});

test('fills the props a shot settles, never a result', () => {
	const md = MD.replace('## اللقطات\n', `## اللقطات
### 0 · tool-showcase (4 ث)
- يظهر: \`tool-showcase\` · look \`card\` · أيقونة + chips: «مجاني» · «يقبل PDF»
- يقول: «الأداة: Gemini.»
- الشاشة: kicker «الأداة» · headline «تطبيق Gemini مجاني» · accent «مجاني» · sub «يلخص ملفك»
- الوجه: smug · point

### 9 · proof (4 ث)
- يظهر: \`proof\` · look \`phone\` · اللقطة الحقيقية
- يقول: «وهذا هو.»
- الشاشة: kicker «دليل» · headline «صفحة وحدة» · accent «وحدة» · sub «من الملف نفسه»
- الوجه: happy · celebrate

`);
	const ts = ideasToScriptTs(parseIdeasScript(md), '0009-test', 'x.md');
	assert.match(ts, /template: "tool-showcase".*name: "Gemini", tagline: "يلخص ملفك", icon: "GE", facts: \[\{label: "مجاني", ok: true\}, \{label: "يقبل PDF", ok: true\}\]/);
	assert.match(ts, /id: "step-1".*app: \{name: "Gemini"\}, ui: \[\{type: "appBar", title: "Gemini"\}\]/);
	assert.match(ts, /image: "episodes\/0009-test\/proof.png", label: "من الملف نفسه"/);
});

test('readiness inputs: the plain-object draft and the real results a script still needs', async () => {
	const {ideasToScriptObject, neededResults} = await import('../pipeline/lib/ideas-script');
	const {ScriptSchema} = await import('../src/schema');
	const md = `${MD}\n## الملفات المطلوبة من محمد\n- [نتيجة حقيقية مطلوبة: لقطة الملخص]\n- [نتيجة حقيقية مطلوبة: لقطة الملخص]\n- [نتيجة حقيقية مطلوبة: عدد الصفحات]\n`;
	assert.deepEqual(neededResults(md), ['لقطة الملخص', 'عدد الصفحات']);
	const draft = ideasToScriptObject(parseIdeasScript(MD), '0009-test');
	assert.equal(draft.scenes.length, 3);
	const r = ScriptSchema.safeParse(draft);
	assert.ok(!r.success, 'a draft without app/ui props is not valid yet');
	assert.ok(r.error!.issues.every((i) => i.path[0] === 'scenes'), 'only scene props are missing, never the script head');
});

test('list-ranking items come from the shot: quoted rows, else the · list after the colon', async () => {
	const {autoProps} = await import('../pipeline/lib/ideas-script');
	const base = {n: 1, template: 'list-ranking', voiceover: '', screen: {}, expression: 'neutral', action: 'idle'} as const;
	assert.deepEqual(autoProps({...base, shows: 'أربعة صفوف تنزل: ChatGPT · Gemini · Meta AI'}, {id: 'x'}).items, [{text: 'ChatGPT'}, {text: 'Gemini'}, {text: 'Meta AI'}]);
	assert.deepEqual(autoProps({...base, shows: 'صفين: «النسخ في جوالك» · «حتى واتساب ما يسمعه»'}, {id: 'x'}).items, [{text: 'النسخ في جوالك'}, {text: 'حتى واتساب ما يسمعه'}]);
	assert.equal(autoProps({...base, shows: 'قائمة'}, {id: 'x'}).items, undefined);
});

test('comparison sides come from a: «…» · b: «…»; the rows and winner stay for the real test', async () => {
	const {autoProps} = await import('../pipeline/lib/ideas-script');
	const p = autoProps({n: 1, template: 'comparison', voiceover: '', screen: {}, expression: 'neutral', action: 'idle', shows: 'a: «Perplexity» · b: «Gemini» · winner: [يُختار بعد التجربة]'}, {id: 'x'});
	assert.deepEqual(p, {a: {name: 'Perplexity'}, b: {name: 'Gemini'}});
});

test('each tool-showcase shot names its own tool, not the first one', async () => {
	const {autoProps} = await import('../pipeline/lib/ideas-script');
	const shot = {n: 5, template: 'tool-showcase', voiceover: 'اثنين: Gemini.', screen: {headline: 'Gemini يدعم العربي', accent: 'العربي'}, expression: 'happy', action: 'point', shows: 'أيقونة'} as const;
	assert.equal(autoProps(shot, {id: 'x', tool: 'ChatGPT'}).name, 'Gemini');
	assert.equal(autoProps({...shot, voiceover: 'ثلاثة', screen: {headline: 'نفس القائمة'}}, {id: 'x', tool: 'ChatGPT'}).name, 'ChatGPT');
});

test('screen words keep a run of Latin words together, so «Meta AI» never reads «AI Meta» in RTL', async () => {
	const {screenWords} = await import('../src/schema/text');
	assert.deepEqual(screenWords('Meta AI في واتساب'), ['Meta AI', 'في', 'واتساب']);
	assert.deepEqual(screenWords('Gemini Notebook: نفس القائمة'), ['Gemini Notebook:', 'نفس', 'القائمة']);
	assert.deepEqual(screenWords('ChatGPT في اليمن'), ['ChatGPT', 'في', 'اليمن']);
	assert.deepEqual(screenWords('30 ← 1'), ['30', '←', '1']);
});

test('outro gets the Skill badge from its kicker (no duplicate kicker) and the WhatsApp gift; steps get their buttons', async () => {
	const {ideasToScriptObject} = await import('../pipeline/lib/ideas-script');
	const md = `${MD.replace('## اللقطات\n', `## اللقطات
### 0 · tool-showcase (4 ث)
- يظهر: \`tool-showcase\` · look \`card\` · أيقونة
- يقول: «الأداة: Gemini.»
- الشاشة: kicker «الأداة» · headline «Gemini مجاني» · accent «مجاني» · sub —
- الوجه: smug · point

### 4 · walkthrough (3 ث)
- يظهر: \`walkthrough\` · look \`phone\` · زر «دفتر جديد» ينضغط
- يقول: «سوّ دفتر جديد.»
- الشاشة: kicker «خطوة 3» · headline «دفتر جديد» · accent «جديد» · sub —
- الوجه: neutral · point

### 5 · outro (5 ث)
- يظهر: \`outro\` · look \`celebrate\` · شارة «Skill جديد انفتح ✓ 7/100» (category \`study\`)
- يقول: «Skill جديد انفتح.»
- الشاشة: kicker «Skill جديد انفتح ✓ 7/100» · headline «اكتب مهمتي الجاية» · accent «مهمتي» · sub —
- الوجه: happy · levelUp

`)}
`;
	const draft = ideasToScriptObject(parseIdeasScript(md), '0009-test');
	const outro = draft.scenes.find((s) => s.template === 'outro') as {screen: {kicker?: string}; props: Record<string, unknown>};
	assert.deepEqual(outro.props.skill, {name: '30 صفحة في صفحة', category: 'study', count: 7, total: 100});
	assert.equal(outro.props.gift, 'whatsapp');
	assert.equal(outro.screen.kicker, undefined);
	const step = draft.scenes.find((s) => s.id === 'step-1') as {props: {ui: unknown[]; tap?: unknown}};
	assert.deepEqual(step.props.ui[1], {type: 'button', label: 'دفتر جديد'});
	assert.deepEqual(step.props.tap, {target: 1, atSec: 1});
});

test('before-after gets labelled real-result slots', async () => {
	const {autoProps} = await import('../pipeline/lib/ideas-script');
	const p = autoProps({n: 1, template: 'before-after', voiceover: '', screen: {}, expression: 'neutral', action: 'idle', shows: 'قبل: صورة الجدول · بعد: الخطة'}, {id: '0009-x'});
	assert.deepEqual(p, {before: {label: 'قبل', image: 'episodes/0009-x/before.png'}, after: {label: 'بعد', image: 'episodes/0009-x/after.png'}});
});
