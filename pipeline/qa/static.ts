import fs from 'node:fs';
import path from 'node:path';
import type {Script} from '../../src/schema/script';
import type {VideoProps} from '../../src/schema/timeline';
import {MOTION, VIDEO} from '../../src/tokens';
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
			if (sec > 2.5) issues.push({severity: 'error', where, message: `hook lasts ${sec.toFixed(2)} s; keep it ≤ 2.5 s (target 1.5 s): shorten the hook voice-over`});
			else if (sec > 2) issues.push({severity: 'warning', where, message: `hook lasts ${sec.toFixed(2)} s (target 1.5 s)`});
		}
		if (s.template === 'walkthrough' && sec > 6.5) issues.push({severity: 'warning', where, message: `step lasts ${sec.toFixed(1)} s; one idea per screen is 2–3 s, consider splitting`});
		const assets: string[] = [];
		if (s.template === 'hook' && s.props.image) assets.push(s.props.image);
		if (s.template === 'proof') {
			assets.push(s.props.image);
			if (s.props.before) assets.push(s.props.before.image);
			if (s.props.placeholder) issues.push({severity: 'warning', where, message: 'proof image is a PLACEHOLDER («صورة تجريبية» is on screen); replace it with the real screenshot before publishing'});
		}
		if (s.template === 'walkthrough') s.props.ui.forEach((b) => b.type === 'image' && assets.push(b.src));
		for (const a of assets) if (!assetExists(a)) issues.push({severity: 'error', where, message: `missing asset public/${a}`});
		if (s.template === 'walkthrough' && s.props.tap && s.props.tap.target >= s.props.ui.length) issues.push({severity: 'error', where, message: `tap.target ${s.props.tap.target} but the screen has ${s.props.ui.length} blocks`});
		if (t.voice && t.voice.durationSec > 0 && !fs.existsSync(path.join(PUBLIC, t.voice.src))) issues.push({severity: 'error', where, message: `missing audio public/${t.voice.src}`});
	});
	if (script.meta.kind === 'mission') {
		const outro = script.scenes.find((s) => s.template === 'outro');
		if (outro?.template === 'outro' && !outro.props.skill) issues.push({severity: 'warning', where: 'outro', message: 'a successful mission usually ends with «Skill جديد انفتح ✓ N/100» (props.skill)'});
	}
	return issues;
};
