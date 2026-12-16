import path from 'node:path';
import {VIDEO} from '../../src/brand/tokens';
import {run} from '../lib/exec';
import type {Issue} from '../lib/load-script';
import {PUBLIC} from '../lib/paths';

type Probe = {streams: {codec_type: string; width?: number; height?: number; r_frame_rate?: string; codec_name?: string}[]; format: {duration: string}};

/** Checks on the rendered MP4: it plays, has the right size/fps/length, has audio at a sane loudness. */
export const postQa = (mp4: string, expectedFrames: number, scale = 1): {issues: Issue[]; facts: Record<string, string>} => {
	const issues: Issue[] = [];
	const p = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4]).toString()) as Probe;
	const v = p.streams.find((s) => s.codec_type === 'video');
	const a = p.streams.find((s) => s.codec_type === 'audio');
	const dur = Number(p.format.duration);
	const [n, d] = (v?.r_frame_rate ?? '0/1').split('/').map(Number);
	const fps = n / d;
	if (!v) issues.push({severity: 'error', where: 'mp4', message: 'no video stream'});
	if (v && (v.width !== VIDEO.width * scale || v.height !== VIDEO.height * scale)) issues.push({severity: 'error', where: 'mp4', message: `size ${v.width}×${v.height}, expected ${VIDEO.width * scale}×${VIDEO.height * scale}`});
	if (Math.abs(fps - VIDEO.fps) > 0.01) issues.push({severity: 'error', where: 'mp4', message: `fps ${fps}, expected ${VIDEO.fps}`});
	if (dur > VIDEO.maxSeconds + 0.05) issues.push({severity: 'error', where: 'mp4', message: `duration ${dur.toFixed(2)} s > ${VIDEO.maxSeconds} s`});
	if (Math.abs(dur - expectedFrames / VIDEO.fps) > 0.2) issues.push({severity: 'warning', where: 'mp4', message: `duration ${dur.toFixed(2)} s differs from the timeline ${(expectedFrames / VIDEO.fps).toFixed(2)} s`});
	let lufs = 'n/a';
	if (!a) issues.push({severity: 'error', where: 'mp4', message: 'no audio stream'});
	else {
		const err = run('sh', ['-c', `ffmpeg -nostats -i "${mp4}" -af ebur128 -f null - 2>&1 | tail -12`]).toString();
		const m = err.match(/I:\s+(-?[\d.]+) LUFS/);
		if (m) {
			lufs = `${m[1]} LUFS`;
			const I = Number(m[1]);
			if (I < -22 || I > -10) issues.push({severity: 'warning', where: 'mp4', message: `integrated loudness ${I} LUFS (target about -16 to -14)`});
		}
	}
	return {issues, facts: {duration: `${dur.toFixed(2)} s`, size: `${v?.width}×${v?.height}`, fps: String(fps), video: v?.codec_name ?? '-', audio: a?.codec_name ?? '-', loudness: lufs}};
};

/** One review image: every scene's QA still side by side, with the Reels UI overlay at 40 %. */
export const contactSheet = (stills: string[], out: string) => {
	if (stills.length === 0) return null;
	const overlay = path.join(PUBLIC, 'qa', 'instagram-reels-interface.png');
	const cols = Math.min(4, stills.length);
	const rows = Math.ceil(stills.length / cols);
	const inputs = stills.flatMap((s) => ['-i', s]);
	const parts: string[] = [];
	stills.forEach((_, i) => {
		parts.push(`[${i}:v]scale=540:960[s${i}]`, `[ov${i}]scale=540:960,format=rgba,colorchannelmixer=aa=0.4[o${i}]`, `[s${i}][o${i}]overlay=0:0[c${i}]`);
	});
	const splits = `[${stills.length}:v]split=${stills.length}${stills.map((_, i) => `[ov${i}]`).join('')}`;
	const pads = Array.from({length: cols * rows - stills.length}, (_, k) => `color=c=white:s=540x960:d=1[e${k}]`);
	const cells = [...stills.map((_, i) => `[c${i}]`), ...pads.map((_, k) => `[e${k}]`)].join('');
	const layout = Array.from({length: cols * rows}, (_, i) => `${(i % cols) * 540}_${Math.floor(i / cols) * 960}`).join('|');
	const filter = [splits, ...parts, ...pads, `${cells}xstack=inputs=${cols * rows}:layout=${layout}[out]`].join(';');
	run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-i', overlay, '-filter_complex', filter, '-map', '[out]', '-frames:v', '1', out]);
	return out;
};
