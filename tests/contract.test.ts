/** Contract tests: run with `npm test`. Fast (no browser, no TTS). */
import assert from 'node:assert/strict';
import {test} from 'node:test';
import sample from '../episodes/0001-arabic-cv/script';
import {ScriptSchema} from '../src/schema/script';
import {buildTimeline, propsFromScript} from '../src/schema/timeline';
import {TEMPLATE_EXAMPLES} from '../src/templates/examples';
import {MOTION} from '../src/tokens';
import {previewScript} from '../src/video/TemplatePreview';
import {staticQa} from '../pipeline/qa/static';
import {applyLexicon} from '../pipeline/voice/lexicon';

const clone = <T>(x: T): T => structuredClone(x);

test('sample episode is valid', () => {
	assert.equal(ScriptSchema.safeParse(sample).success, true);
});

test('every catalog example is a valid scene', () => {
	for (const [id, scene] of Object.entries(TEMPLATE_EXAMPLES)) assert.doesNotThrow(() => previewScript(scene as never), id);
});

test('accent must be one word of the headline (punctuation ignored)', () => {
	const s = clone(sample) as any;
	s.scenes[0].screen = {headline: 'تخرجت وما أحد رد؟', accent: 'رد'};
	assert.equal(ScriptSchema.safeParse(s).success, true);
	s.scenes[0].screen.accent = 'سيرة';
	assert.equal(ScriptSchema.safeParse(s).success, false);
	s.scenes[0].screen.accent = 'وما أحد';
	assert.equal(ScriptSchema.safeParse(s).success, false);
});

test('people need consent', () => {
	const s = clone(sample) as any;
	s.scenes[1].props.request.from = {name: 'أبو فهد', consentGiven: false};
	assert.equal(ScriptSchema.safeParse(s).success, false);
});

test('first scene must be a hook; missions need a proof; ids unique', () => {
	const a = clone(sample) as any;
	a.scenes = a.scenes.slice(1);
	assert.equal(ScriptSchema.safeParse(a).success, false);
	const b = clone(sample) as any;
	b.scenes = b.scenes.filter((x: any) => x.template !== 'proof');
	assert.equal(ScriptSchema.safeParse(b).success, false);
	const c = clone(sample) as any;
	c.scenes[2].id = c.scenes[3].id;
	assert.equal(ScriptSchema.safeParse(c).success, false);
});

test('timeline: transitions overlap, total = sum - overlaps, voice padding > transition', () => {
	const {script, timeline} = propsFromScript(sample);
	const sum = timeline.scenes.reduce((a, s) => a + s.durationInFrames, 0);
	const overlaps = timeline.scenes.reduce((a, s) => a + s.transitionInFrames, 0);
	assert.equal(timeline.totalFrames, sum - overlaps);
	assert.ok(MOTION.voicePadAfter * timeline.fps > MOTION.transitionFrames);
	assert.equal(timeline.scenes[3].transitionInFrames, 0, 'walkthrough steps cut with transition none');
	assert.equal(script.scenes.length, timeline.scenes.length);
});

test('fixed durationSec wins; proof adds its hold', () => {
	const s = ScriptSchema.parse(sample);
	s.scenes[2].durationSec = 4;
	const t = buildTimeline(s);
	assert.equal(t.scenes[2].durationInFrames, 120);
	const proofIdx = s.scenes.findIndex((x) => x.template === 'proof');
	const withHold = buildTimeline(s).scenes[proofIdx].durationInFrames;
	(s.scenes[proofIdx] as any).props.holdSec = 2;
	assert.equal(buildTimeline(s).scenes[proofIdx].durationInFrames, withHold + 30);
});

test('static QA flags the name as live text and overlong videos', () => {
	const s = ScriptSchema.parse(sample);
	s.scenes[1].screen.headline = 'حمّودي يساعدك';
	s.scenes[1].screen.accent = undefined;
	const issues = staticQa(s, buildTimeline(s));
	assert.ok(issues.some((i) => i.severity === 'error' && i.message.includes('never rendered as live text')));
	const long = ScriptSchema.parse(sample);
	long.scenes.forEach((x) => (x.durationSec = 9));
	assert.ok(staticQa(long, buildTimeline(long)).some((i) => i.where === 'total' && i.severity === 'error'));
});

test('lexicon spells tool names for Arabic TTS', () => {
	assert.equal(applyLexicon('افتح ChatGPT ونزّلها PDF'), 'افتح تشات جي بي تي ونزّلها بي دي إف');
});
