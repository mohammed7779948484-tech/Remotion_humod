import fs from 'node:fs';
import path from 'node:path';
import {anchorCtxFor, componentMeta, layerWindow, templateMeta, type Script} from '../../src/schema';
import type {VideoProps} from '../../src/schema';
import {MOTION, VIDEO} from '../../src/brand/tokens';
import {revealFramesPure} from '../lib/text';
import type {Issue} from '../lib/load-script';
import {PUBLIC} from '../lib/paths';

const NAME_RE = /حم+ّ?ودي/;

const assetExists = (src: string) => /^https?:\/\//.test(src) || fs.existsSync(path.join(PUBLIC, src));

/** Checks that need no browser: durations, hook timing, assets, channel rules. */
export const staticQa = (script: Script, timeline: VideoProps['timeline']): Issue[] => {
	const issues: Issue[] = [];
	const fps = timeline.fps;
	const total = timeline.totalFrames / fps;
	if (total > VIDEO.maxSeconds) issues.push({severity: 'error', where: 'total', message: `video is ${total.toFixed(1)} s; the limit is ${VIDEO.maxSeconds} s`});
	else if (total < VIDEO.targetSeconds[0] || total > VIDEO.targetSeconds[1]) issues.push({severity: 'warning', where: 'total', message: `video is ${total.toFixed(1)} s; the target is ${VIDEO.targetSeconds[0]}–${VIDEO.targetSeconds[1]} s`});
	if (timeline.estimated) issues.push({severity: 'warning', where: 'voice', message: 'durations are estimated (no audio generated)'});

	script.scenes.forEach((s, i) => {
		const t = timeline.scenes[i];
		const where = `scenes[${i}] ${s.id}`;
		const sec = t.durationInFrames / fps;
		const onScreen = [s.screen.kicker, s.screen.headline, s.screen.sub].filter(Boolean).join(' ');
		if (NAME_RE.test(onScreen)) issues.push({severity: 'error', where, message: 'the name «حمّودي» is never rendered as live text (reads as «حقودي» small); use the logo or remove it'});
		if (s.template === 'request' && NAME_RE.test(s.props.request.text)) issues.push({severity: 'error', where, message: 'the request text shows the name «حمّودي» as live text; remove it'});
		if (t.voice && s.durationSec !== undefined) {
			const need = MOTION.voicePadBefore + t.voice.durationSec + 0.1;
			if (need > s.durationSec) issues.push({severity: 'error', where, message: `voice is ${t.voice.durationSec.toFixed(2)} s but the scene is fixed at ${s.durationSec} s; shorten the voice-over or remove durationSec`});
		}
		if (s.template === 'hook' && i === 0) {
			const landed = 1 + (s.screen.kicker ? 4 : 0) + revealFramesPure(s.screen.headline);
			if (landed > VIDEO.hookSeconds * fps) issues.push({severity: 'error', where, message: `hook headline lands at ${(landed / fps).toFixed(2)} s (> ${VIDEO.hookSeconds} s); use fewer words`});
		}
		if (s.template === 'walkthrough' && sec > 6.5) issues.push({severity: 'warning', where, message: `step lasts ${sec.toFixed(1)} s; one idea per screen is 2–3 s, consider splitting`});
		const assets: string[] = [];
		if (s.template === 'hook' && s.props.image) assets.push(s.props.image);
		if (s.template === 'proof') {
			assets.push(s.props.image);
			if (s.props.placeholder) issues.push({severity: 'warning', where, message: 'proof image is a PLACEHOLDER («صورة تجريبية» is on screen); replace it with the real screenshot before publishing'});
		}
		if (s.template === 'walkthrough') s.props.ui.forEach((b) => b.type === 'image' && assets.push(b.src));
		if (s.template === 'before-after') {
			for (const side of [s.props.before, s.props.after]) if (side.image) assets.push(side.image);
			if (s.props.placeholder) issues.push({severity: 'warning', where, message: 'before/after uses PLACEHOLDER images («صورة تجريبية» is on screen); replace them before publishing'});
			if (!s.props.before.image && !s.props.before.text) issues.push({severity: 'error', where, message: 'before needs an image or a text'});
			if (!s.props.after.image && !s.props.after.text) issues.push({severity: 'error', where, message: 'after needs an image or a text'});
		}
		const meta = templateMeta(s.template);
		if (meta?.maxSec && sec > meta.maxSec + 0.001) issues.push({severity: 'error', where, message: `${s.template} lasts ${sec.toFixed(2)} s; the hard cap is ${meta.maxSec} s${s.template === 'hook' ? ' (shorten the hook voice-over to ~3 words)' : ''}`});
		for (const a of assets) if (!assetExists(a)) issues.push({severity: 'error', where, message: `missing asset public/${a}`});
		if (s.template === 'walkthrough' && s.props.tap && s.props.tap.target >= s.props.ui.length) issues.push({severity: 'error', where, message: `tap.target ${s.props.tap.target} but the screen has ${s.props.ui.length} blocks`});
		if (t.voice && t.voice.durationSec > 0 && !fs.existsSync(path.join(PUBLIC, t.voice.src))) issues.push({severity: 'error', where, message: `missing audio public/${t.voice.src}`});
		// layer 2: every layer's anchor word must be in the voice-over, its window inside the scene, its assets present
		const ctx = anchorCtxFor(script, i, timeline);
		(s.layers ?? []).forEach((layer, j) => {
			const lw = `${where} layers[${j}] ${layer.use}`;
			if (!componentMeta(layer.use)) return void issues.push({severity: 'error', where: lw, message: `unknown component «${layer.use}» (npx hamoudi list-components)`});
			const w = layerWindow(layer, ctx);
			for (const u of w.unresolved) issues.push({severity: 'error', where: lw, message: `anchor «${u}» is not a word of the voice-over «${s.voiceover}»`});
			if (w.durationInFrames < 8) issues.push({severity: 'warning', where: lw, message: `only ${w.durationInFrames} frames on screen (anchor too close to the scene end)`});
			const p = layer.props as Record<string, unknown>;
			for (const k of ['before', 'after', 'image', 'src']) if (typeof p[k] === 'string' && !assetExists(p[k] as string)) issues.push({severity: 'error', where: lw, message: `missing asset public/${p[k] as string}`});
		});
		const big = (s.layers ?? []).filter((l) => ['camera-punch', 'impact-burst'].includes(l.use)).length;
		if (big > 2) issues.push({severity: 'warning', where, message: `${big} crash zooms / impact bursts in one scene; the recipe says once or twice per VIDEO`});
	});
	if (script.meta.kind === 'mission') {
		const outro = script.scenes.find((s) => s.template === 'outro');
		if (outro?.template === 'outro' && !outro.props.skill) issues.push({severity: 'warning', where: 'outro', message: 'a successful mission usually ends with «Skill جديد انفتح ✓ N/100» (props.skill)'});
	}
	return issues;
};
