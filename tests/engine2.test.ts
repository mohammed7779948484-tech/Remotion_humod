/** Round 2 engine parts (taken from the Kunuz repos and rebuilt here): `npm test`. */
import assert from 'node:assert/strict';
import {test} from 'node:test';
import demo from '../episodes/0003-engine-demo/script';
import {impactKick} from '../src/brand/camera';
import {beatWeight, gesturePose, livingPose, weighPose} from '../src/character/motion';
import {planCamera} from '../src/engine/director';
import {MUSIC_BEATS} from '../src/templates/_registry/music-beats';
import {anchorFrame, BEAT_SNAP_MAX, findTerm, layerWeight, LayerSchema, propsFromScript, resolveLayers, type AnchorCtx, type Layer} from '../src/schema';

const ctx = (voiceover: string): AnchorCtx => ({fps: 30, durationInFrames: 300, voiceStartFrame: 0, voiceover, words: null, rate: 1});

test('anchors: phrases, split words, @end and short-word rule', () => {
	const times = [
		{key: 'افتح', start: 0, end: 0.4},
		{key: 'شات', start: 0.5, end: 0.7},
		{key: 'جي', start: 0.7, end: 0.8},
		{key: 'بي', start: 0.8, end: 0.9},
		{key: 'تي', start: 0.9, end: 1.1},
	];
	assert.deepEqual(findTerm(times, 'شات جي بي تي'), {start: 0.5, end: 1.1});
	assert.equal(findTerm(times, 'بي')?.start, 0.8);
	assert.equal(findTerm(times, 'ف'), null, 'a 1-letter term must be a whole word');
	const c = ctx('افتح الموقع والصق النص');
	assert.ok(anchorFrame('الموقع@end', c).frame > anchorFrame('الموقع', c).frame);
});

test('layers: auto row avoids the template and Hamoudi, same-row pieces hand over, weights fade', () => {
	const layers = [
		LayerSchema.parse({use: 'blur-slide', at: 0, forSec: 3, props: {text: 'أ ب', y: 'middle'}}),
		LayerSchema.parse({use: 'pill-slot', at: 1, forSec: 2, props: {stem: 'يقدر', items: ['أ', 'ب'], y: 'auto'}}),
		LayerSchema.parse({use: 'blur-slide', at: 2, forSec: 2, props: {text: 'ج د', y: 'middle'}}),
	] as Layer[];
	const r = resolveLayers(layers, ctx('x'), {placement: 'left', size: 'badge'}, 'diary');
	assert.equal(r[1].props.y, r[1].row);
	assert.notEqual(r[1].row, 'lower', 'Hamoudi stands in the lower row');
	assert.notEqual(r[1].row, 'upper', 'the diary card holds the upper row');
	assert.ok(r[0].from + r[0].durationInFrames <= r[2].from + 6, 'the first piece hands its row over');
	assert.equal(layerWeight(-1, 60), 0);
	assert.ok(layerWeight(0, 60) > 0 && layerWeight(0, 60) < 1);
	assert.equal(layerWeight(30, 60), 1);
});

test('cuts land on beats of the music bed, never more than BEAT_SNAP_MAX later', () => {
	const p = propsFromScript(demo);
	const beats = MUSIC_BEATS['calm-tech'];
	assert.ok(beats && beats.confidence > 0.3 && Math.abs(beats.bpm - 100) < 1);
	const raw = propsFromScript({...demo, sound: {...demo.sound, beatSync: false}});
	p.timeline.scenes.slice(1).forEach((t, i) => {
		const sc = demo.scenes[i];
		const cut = (t.from + t.transitionInFrames / 2) / 30;
		const onBeat = beats.beats.some((b) => Math.abs(b - cut) < 1 / 30 + 1e-6);
		const before = raw.timeline.scenes[i];
		const added = (p.timeline.scenes[i].durationInFrames - before.durationInFrames) / 30;
		assert.ok(added >= 0 && added <= BEAT_SNAP_MAX + 1e-6, `${t.id}: added ${added}`);
		if (!onBeat) assert.ok(sc.durationSec !== undefined || sc.template === 'hook' || added === 0, `${t.id} cut at ${cut} not on a beat`);
	});
});

test('camera: impact kick flips sign every frame and dies in 7 frames; far reframes cut', () => {
	assert.ok(impactKick(0).x > 0 && impactKick(1).x < 0 && impactKick(2).x > 0);
	assert.deepEqual(impactKick(7), {x: 0, y: 0});
	const keys = planCamera(
		[
			{from: 30, region: {x: 80, y: 180, w: 300, h: 200}},
			{from: 120, region: {x: 700, y: 1300, w: 300, h: 200}},
		],
		300,
		30,
	);
	assert.equal(keys[1].kind, 'cut');
});

test('hamoudi: gestures blend in and out, living motion follows and breathes', () => {
	assert.equal(beatWeight(9, 10, 30), 0);
	assert.equal(beatWeight(25, 10, 30), 1);
	const nod = gesturePose('nod', 5, 30, 1, 'right', 'neutral', 2);
	assert.ok(Math.abs(nod.lean ?? 0) > 0.01);
	assert.equal(weighPose({lean: 0.2, scale: 1.2}, 0.5).lean, 0.1);
	assert.equal(weighPose({lean: 0.2, scale: 1.2}, 0.5).scale, 1.1);
	// a step in lean: the spring overshoots after it, so the body is still moving a few frames later
	const step = (f: number) => ({lean: f >= 10 ? 0.3 : 0});
	const a = livingPose(step, 14, 30, 'cartoon');
	const b = livingPose(step, 30, 30, 'cartoon');
	assert.notEqual(a.lean, 0.3);
	assert.ok(Math.abs((b.lean ?? 0) - 0.3) < Math.abs((a.lean ?? 0) - 0.3));
	assert.equal(livingPose(step, 14, 30, 'none').lean, 0.3);
});
