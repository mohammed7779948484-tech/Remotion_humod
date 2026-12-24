/** Round 3: the rest of video-shotcraft, six transitions, jump-cut keys: `npm test`. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {directorItems} from '../src/engine/Layers';
import {presentationFor} from '../src/engine/transitions';
import {COMPONENT_SCHEMAS} from '../src/library/_registry/schemas';
import {LayerSchema, TRANSITION_FRAMES, TRANSITION_SFX, type AnchorCtx, type Layer} from '../src/schema';
import {TRANSITIONS} from '../src/schema/common';

const ctx: AnchorCtx = {fps: 30, durationInFrames: 300, voiceStartFrame: 0, voiceover: 'شوف هنا', words: null, rate: 1};
const NEW = ['blinds', 'barn', 'glitch', 'lift', 'leak', 'whiteout'] as const;

test('round 3 transitions: in the schema, short enough, with a sound and a real presentation', () => {
	for (const t of NEW) {
		assert.ok((TRANSITIONS as readonly string[]).includes(t), `${t} in the script schema`);
		assert.ok(TRANSITION_FRAMES[t] > 0 && TRANSITION_FRAMES[t] <= 12, `${t} fits the 12-frame voice tail`);
		assert.ok(TRANSITION_SFX[t], `${t} has a sound`);
		assert.equal(presentationFor(t).component, presentationFor('tiles').component, `${t} is drawn by the motion presentation, not the fade fallback`);
	}
});

test('camera-jump: hard cut keys, closer every jump', () => {
	const layer = LayerSchema.parse({use: 'camera-jump', at: 0, props: {spot: 'center', zoom: 1.6, jumps: 3, every: 0.2}}) as Layer;
	const keys = directorItems([layer], ctx).map((i) => i.forced);
	assert.equal(keys.length, 3);
	assert.ok(keys.every((k) => k?.kind === 'cut' && k.dur === 1));
	assert.deepEqual(keys.map((k) => k?.at), [0, 6, 12]);
	assert.ok(keys[0]!.zoom < keys[1]!.zoom && keys[1]!.zoom < keys[2]!.zoom && Math.abs(keys[2]!.zoom - 1.6) < 1e-9);
});

test('every video-shotcraft piece points at a recipe or demo that is in vendor/', () => {
	const pieces = Object.values(COMPONENT_SCHEMAS).filter((c) => c.source.project === 'video-shotcraft' && c.source.path);
	assert.ok(pieces.length >= 95, `expected ~100 Shotcraft pieces, got ${pieces.length}`);
	for (const c of pieces) {
		const p = c.source.path!.replace(/^references\//, '');
		if (p.startsWith('template/')) continue;
		assert.ok(fs.existsSync(`vendor/video-shotcraft/${p}`) || fs.existsSync(`vendor/video-shotcraft/${p}.md`), `${c.id}: ${p} missing from vendor/video-shotcraft`);
	}
	const ids = new Set(pieces.map((c) => c.source.path));
	assert.equal(ids.size, pieces.length, 'no recipe is ported twice');
});
