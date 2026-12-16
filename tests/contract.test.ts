/** Contract tests: `npm test`. Fast (no browser, no TTS). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import sample from '../episodes/0001-arabic-cv/script';
import {staticQa} from '../pipeline/qa/static';
import {applyLexicon} from '../pipeline/voice/lexicon';
import {normalizeAr} from '../pipeline/voice/align';
import {MOTION} from '../src/brand/tokens';
import {buildMusicGain, buildSoundCues, buildTimeline, propsFromScript, resolveTransition, SceneSchema, ScriptSchema, TEMPLATE_SCHEMAS, TRANSITION_FRAMES} from '../src/schema';

const clone = <T>(x: T): T => structuredClone(x);

test('sample episode is valid', () => {
	const r = ScriptSchema.safeParse(sample);
	assert.equal(r.success, true, r.success ? '' : JSON.stringify(r.error.issues));
});

test('registry: every template folder registered, ids match folders, example valid for every look', () => {
	for (const t of TEMPLATE_SCHEMAS) {
		const folder = t.kind === 'custom' ? `src/custom-shots/${t.id}` : `src/templates/${t.id}`;
		assert.ok(fs.existsSync(`${folder}/schema.ts`) && fs.existsSync(`${folder}/index.tsx`), folder);
		const looks = t.looks?.length ? t.looks : [undefined];
		for (const look of looks) {
			const scene = {...t.example, template: t.id, props: look ? {...(t.example.props as object), look} : t.example.props};
			const r = SceneSchema.safeParse(scene);
			assert.equal(r.success, true, `${t.id}/${look}: ${r.success ? '' : JSON.stringify(r.error.issues)}`);
		}
	}
	assert.ok(TEMPLATE_SCHEMAS.length >= 12);
});

test('accent must be one word of the headline (punctuation ignored)', () => {
	const s = clone(sample) as any;
	s.scenes[0].screen = {headline: 'تخرجت وما أحد رد؟', accent: 'رد'};
	assert.equal(ScriptSchema.safeParse(s).success, true);
	s.scenes[0].screen.accent = 'سيرة';
	assert.equal(ScriptSchema.safeParse(s).success, false);
});

test('people need consent; first scene must be a hook; missions need proof; ids unique', () => {
	const a = clone(sample) as any;
	a.scenes[1].props.request.from = {name: 'أبو فهد', consentGiven: false};
	assert.equal(ScriptSchema.safeParse(a).success, false);
	const b = clone(sample) as any;
	b.scenes = b.scenes.slice(1);
	assert.equal(ScriptSchema.safeParse(b).success, false);
	const c = clone(sample) as any;
	c.scenes = c.scenes.filter((x: any) => x.template !== 'proof' && x.template !== 'before-after');
	assert.equal(ScriptSchema.safeParse(c).success, false);
	const d = clone(sample) as any;
	d.scenes[2].id = d.scenes[3].id;
	assert.equal(ScriptSchema.safeParse(d).success, false);
});

test('auto transitions: match cut between same templates, whip after the hook, cut into the first scene', () => {
	assert.equal(resolveTransition('auto', 'walkthrough', 'walkthrough'), 'match');
	assert.equal(resolveTransition('auto', 'request', 'hook'), 'whip');
	assert.equal(resolveTransition('auto', 'proof', 'walkthrough'), 'zoom');
	assert.equal(resolveTransition('auto', 'hook', null), 'cut');
	assert.equal(resolveTransition('none', 'outro', 'proof'), 'cut');
});

test('timeline: total = sum - overlaps, every overlap shorter than the voice tail', () => {
	const {timeline} = propsFromScript(sample);
	const sum = timeline.scenes.reduce((a, s) => a + s.durationInFrames, 0);
	const overlaps = timeline.scenes.reduce((a, s) => a + s.transitionInFrames, 0);
	assert.equal(timeline.totalFrames, sum - overlaps);
	for (const f of Object.values(TRANSITION_FRAMES)) assert.ok(f < MOTION.voicePadAfter * timeline.fps);
});

test('hook over 1.5 s is a QA error', () => {
	const s = ScriptSchema.parse(sample);
	s.scenes[0].voiceover = 'تخرجت من الجامعة وما أحد رد عليك ولا مرة ولا اتصل فيك أحد';
	const issues = staticQa(s, buildTimeline(s));
	assert.ok(issues.some((i) => i.severity === 'error' && i.message.includes('hard cap is 1.5')));
});

test('static QA flags the name as live text', () => {
	const s = ScriptSchema.parse(sample);
	s.scenes[1].screen.headline = 'حمّودي يساعدك';
	s.scenes[1].screen.accent = undefined;
	assert.ok(staticQa(s, buildTimeline(s)).some((i) => i.severity === 'error' && i.message.includes('never rendered as live text')));
});

test('sound: music ducks under the voice; transitions and taps get sfx cues', () => {
	const s = ScriptSchema.parse(sample);
	const voices = Object.fromEntries(s.scenes.map((sc) => [sc.id, sc.voiceover ? {src: 'x.wav', durationSec: 1, words: [], mouth: []} : null]));
	const t = buildTimeline(s, voices);
	const gain = buildMusicGain(s, t);
	assert.equal(gain.length, t.totalFrames);
	const voiced = t.scenes[1].from + t.scenes[1].voiceStartFrame + 10;
	assert.ok(gain[voiced] <= s.sound.duckTo + 1e-6 && Math.max(...gain) <= s.sound.musicVolume + 1e-6);
	const cues = buildSoundCues(s, t);
	assert.ok(cues.some((c) => c.sfx === 'tap') && cues.some((c) => c.sfx === 'whip' || c.sfx === 'whoosh'));
});

test('lexicon + Arabic normalisation for alignment', () => {
	assert.equal(applyLexicon('افتح ChatGPT ونزّلها PDF'), 'افتح تشات جي بي تي ونزّلها بي دي إف');
	assert.equal(normalizeAr('أبشرْ!'), normalizeAr('ابشر'));
	assert.equal(normalizeAr('سيرةٌ'), 'سيره');
});
