/** Layer 2 (component library + word-anchored layers) contract tests: `npm test`. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import sample from '../episodes/0001-arabic-cv/script';
import {staticQa} from '../pipeline/qa/static';
import {COMPONENT_SCHEMAS} from '../src/library/_registry/schemas';
import {focusAt, zlerp} from '../src/brand/camera';
import {planCamera} from '../src/engine/director';
import {anchorCtxFor, anchorFrame, buildMusicGain, buildSoundCues, LayerSchema, propsFromScript, sfxFile, SFX_IDS, wordKey, type ComponentSchemaDef} from '../src/schema';

const clone = <T>(x: T): T => structuredClone(x);

test('library: every component folder registered, example layer valid, sounds exist, source declared', () => {
	assert.ok(COMPONENT_SCHEMAS.length >= 18);
	for (const c of COMPONENT_SCHEMAS as readonly ComponentSchemaDef[]) {
		const r = LayerSchema.safeParse({use: c.id, at: 0, props: c.example});
		assert.equal(r.success, true, `${c.id}: ${r.success ? '' : JSON.stringify(r.error.issues)}`);
		assert.ok(c.source.project && c.source.license, `${c.id} needs a source and licence`);
		if (c.source.license === 'AGPL-3.0') assert.ok(fs.existsSync(`src/library/agpl/${c.id}`), `${c.id}: AGPL components live in src/library/agpl/`);
		for (const s of c.sfx?.(r.success ? (r.data.props as never) : (c.example as never)) ?? []) {
			assert.ok((SFX_IDS as readonly string[]).includes(s.sfx), `${c.id}: unknown sound ${s.sfx}`);
		}
	}
	for (const id of SFX_IDS) assert.ok(fs.existsSync(path.join('public', sfxFile(id))), `missing sound file for ${id}`);
});

test('anchors: Arabic-insensitive word match, nth occurrence, offsets, voice/end keywords', () => {
	assert.equal(wordKey('الأداة؟'), wordKey('الاداه'));
	const ctx = {fps: 30, durationInFrames: 150, voiceStartFrame: 5, voiceover: 'افتح الموقع واكتب الطلب ثم افتح الملف', words: [
		{text: 'افتح', startMs: 0, endMs: 300}, {text: 'الموقع', startMs: 300, endMs: 700}, {text: 'واكتب', startMs: 700, endMs: 1100}, {text: 'الطلب', startMs: 1100, endMs: 1500},
		{text: 'ثم', startMs: 1500, endMs: 1700}, {text: 'افتح', startMs: 1700, endMs: 2000}, {text: 'الملف', startMs: 2000, endMs: 2400},
	], rate: 1};
	assert.deepEqual(anchorFrame('الموقع', ctx), {frame: 5 + 9, ok: true});
	assert.equal(anchorFrame('افتح#2', ctx).frame, 5 + 51);
	assert.equal(anchorFrame('الطلب+0.5', ctx).frame, 5 + 48);
	assert.equal(anchorFrame(1, ctx).frame, 30);
	assert.equal(anchorFrame('end-1', ctx).frame, 120);
	assert.equal(anchorFrame('voice-end', ctx).frame, 5 + 72);
	assert.equal(anchorFrame('غير-موجود', ctx).ok, false);
});

test('layers: sounds become cues at the layer start; unknown anchors fail QA', () => {
	const s = clone(sample) as any;
	const i = s.scenes.findIndex((x: any) => x.voiceover.trim().split(/\s+/).length >= 3);
	const word = s.scenes[i].voiceover.trim().split(/\s+/)[2];
	s.scenes[i].layers = [{use: 'word-slam', at: word, props: {text: 'جاهزة في دقيقة', lead: 'دقيقة'}}];
	const props = propsFromScript(s);
	const ctx = anchorCtxFor(props.script, i, props.timeline);
	const start = props.timeline.scenes[i].from + anchorFrame(word, ctx).frame;
	const cues = buildSoundCues(props.script, props.timeline);
	assert.ok(cues.some((c) => c.sfx === 'boom-short' && c.frame === start), 'word-slam boom on its anchor');
	assert.equal(staticQa(props.script, props.timeline).filter((x) => x.message.includes('anchor')).length, 0);
	s.scenes[i].layers[0].at = 'كلمةغيرموجودة';
	const bad = propsFromScript(s);
	assert.ok(staticQa(bad.script, bad.timeline).some((x) => x.severity === 'error' && x.message.includes('not a word of the voice-over')));
});

test('camera: log zoom, focus keys continuous, director pushes in and returns wide', () => {
	assert.ok(Math.abs(zlerp(1, 4, 0.5) - 2) < 1e-9);
	assert.deepEqual(focusAt([], 10), {x: 0, y: 0, scale: 1});
	const keys = planCamera([{from: 40, region: {x: 210, y: 380, w: 660, h: 500}}, {from: 140, region: {x: 80, y: 180, w: 300, h: 200}}], 240, 30);
	assert.ok(keys.length >= 2 && keys[0].zoom > 1 && keys[keys.length - 1].zoom === 1);
	const a = focusAt(keys, keys[0].at);
	assert.ok(Math.abs(a.scale - 1) < 0.01 && Math.abs(a.x) < 1 && Math.abs(a.y) < 1, 'a push starts from the wide shot without a jump');
});

test('music ducks per word and fades at both ends', () => {
	const s = clone(sample) as any;
	const voices: Record<string, any> = {};
	voices[s.scenes[1].id] = {src: 'x.wav', durationSec: 2, words: [{text: 'a', startMs: 0, endMs: 400}, {text: 'b', startMs: 1400, endMs: 1800}], mouth: []};
	const props = propsFromScript(s, voices);
	const g = buildMusicGain(props.script, props.timeline);
	const t = props.timeline.scenes[1];
	const at = (sec: number) => g[t.from + t.voiceStartFrame + Math.round(sec * 30)];
	assert.ok(at(0.2) < props.script.sound.musicVolume * 0.6, 'ducked under a word');
	assert.ok(at(0.95) > at(0.2), 'recovers in the 1 s gap between words');
	assert.ok(g[g.length - 1] < 0.01 && g[0] < props.script.sound.musicVolume);
});
