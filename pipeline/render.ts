import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition, type BrowserLog} from '@remotion/renderer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {VideoProps} from '../src/schema';
import {masterAudio} from './audio/master';
import {run} from './lib/exec';
import {browserExecutable, CACHE, ensureDir, ENTRY, PUBLIC, ROOT} from './lib/paths';

export const COMPOSITION_ID = 'HamoudiVideo';
/** ANGLE by default (GPU); REMOTION_GL=swangle for machines without a GPU (software WebGL). */
const chromiumOptions = {gl: (process.env.REMOTION_GL as 'angle' | 'swangle' | 'swiftshader' | 'egl' | undefined) ?? ('angle' as const)};
const logLevel = (process.env.REMOTION_LOG as 'error' | 'warn' | 'info' | 'verbose' | undefined) ?? 'error';

export const makeBundle = (log: (s: string) => void) =>
	bundle({
		entryPoint: ENTRY,
		publicDir: PUBLIC,
		rspack: true,
		enableCaching: true,
		onProgress: (p) => {
			if (p % 25 === 0) log(`  bundle ${p}%`);
		},
	});

export const openChrome = () => openBrowser('chrome', {browserExecutable: browserExecutable(), chromiumOptions, logLevel});

export const select = async (serveUrl: string, inputProps: VideoProps, puppeteerInstance: Awaited<ReturnType<typeof openChrome>>) =>
	selectComposition({serveUrl, id: COMPOSITION_ID, inputProps, puppeteerInstance, browserExecutable: browserExecutable(), chromiumOptions, logLevel});

export const still = async (opts: {serveUrl: string; inputProps: VideoProps; frame: number; output: string; puppeteerInstance: Awaited<ReturnType<typeof openChrome>>; onLog?: (l: BrowserLog) => void; scale?: number}) => {
	const composition = await select(opts.serveUrl, opts.inputProps, opts.puppeteerInstance);
	await renderStill({
		composition,
		serveUrl: opts.serveUrl,
		inputProps: opts.inputProps,
		frame: opts.frame,
		output: opts.output,
		imageFormat: 'jpeg',
		jpegQuality: 85,
		scale: opts.scale ?? 0.5,
		puppeteerInstance: opts.puppeteerInstance,
		browserExecutable: browserExecutable(),
		chromiumOptions,
		onBrowserLog: opts.onLog,
		logLevel,
	});
};

/** Hash of everything that changes how frames LOOK (code + assets), so cached chunks are reused only when valid. */
const codeHash = (() => {
	let memo: string | null = null;
	return () => {
		if (memo) return memo;
		const h = crypto.createHash('sha1');
		const walk = (dir: string) => {
			if (!fs.existsSync(dir)) return;
			for (const e of fs.readdirSync(dir, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))) {
				const p = path.join(dir, e.name);
				if (e.isDirectory()) {
					if (p === path.join(PUBLIC, 'build')) continue;
					walk(p);
				} else {
					h.update(path.relative(ROOT, p));
					h.update(fs.readFileSync(p));
				}
			}
		};
		walk(path.join(ROOT, 'src'));
		walk(PUBLIC);
		h.update(fs.readFileSync(path.join(ROOT, 'package-lock.json')));
		memo = h.digest('hex').slice(0, 12);
		return memo;
	};
})();

/**
 * Chunks = one per scene, cut where the scene's entry transition starts, so a chunk depends only on
 * that scene and the tail of the previous one. Each chunk's key hashes the code, the global look and
 * the scenes it shows: editing one scene re-renders one or two chunks; everything else comes from cache.
 */
const planChunks = (props: VideoProps) => {
	const {script, timeline} = props;
	const starts = timeline.scenes.map((t) => Math.max(0, t.from));
	const global = JSON.stringify({meta: script.meta.id, hamoudi: script.hamoudi, counter: script.skillCounter, captions: script.captions, quality: props.quality});
	return timeline.scenes.map((t, i) => {
		const a = starts[i];
		const b = i + 1 < starts.length ? starts[i + 1] : timeline.totalFrames;
		const involved = [i - 1, i].filter((k) => k >= 0).map((k) => ({scene: script.scenes[k], t: timeline.scenes[k]}));
		const key = crypto.createHash('sha1').update(codeHash()).update(global).update(JSON.stringify({a, b, involved})).digest('hex').slice(0, 16);
		return {index: i, id: t.id, from: a, to: b, key};
	}).filter((c) => c.to > c.from);
};

export type RenderMode = 'final' | 'draft';

/**
 * Render the video as cached chunks. Chunks render IN PARALLEL across several browser instances:
 * each browser has its own (software) GPU process, which is the real bottleneck for Hamoudi's WebGL,
 * so separate browsers scale where extra tabs in one browser do not.
 *   HAMOUDI_WORKERS (default: cores - 1, max 4) × HAMOUDI_CONCURRENCY tabs each (default 2).
 */
export const renderVideo = async (opts: {serveUrl: string; inputProps: VideoProps; output: string; log: (s: string) => void; mode?: RenderMode; concurrency?: number; workers?: number}) => {
	const mode = opts.mode ?? 'final';
	const props: VideoProps = {...opts.inputProps, quality: mode, qa: false};
	const cores = os.cpus().length;
	const workers = opts.workers ?? Number(process.env.HAMOUDI_WORKERS ?? Math.max(1, Math.min(4, cores - 1)));
	const concurrency = opts.concurrency ?? Number(process.env.HAMOUDI_CONCURRENCY ?? 2);
	const scale = mode === 'draft' ? 0.5 : 1;
	const chunkDir = ensureDir(path.join(CACHE, 'chunks'));
	const work = ensureDir(path.join(path.dirname(opts.output), '.parts'));
	const t0 = Date.now();
	const chunks = planChunks(props);
	const totalFrames = props.timeline.totalFrames;
	const fileOf = (key: string) => path.join(chunkDir, `${key}-${mode}.mp4`);
	const todo = chunks.filter((c) => !fs.existsSync(fileOf(c.key)));
	const reused = chunks.length - todo.length;
	for (const c of chunks) if (!todo.includes(c)) opts.log(`  chunk ${c.index + 1}/${chunks.length} ${c.id}: cached`);
	// biggest chunks first so the workers finish together
	const queue = [...todo].sort((a, b) => b.to - b.from - (a.to - a.from));
	let done = totalFrames - todo.reduce((a, c) => a + c.to - c.from, 0);
	const worker = async () => {
		const browser = await openChrome();
		try {
			const composition = await select(opts.serveUrl, props, browser);
			for (let c = queue.shift(); c; c = queue.shift()) {
				const t1 = Date.now();
				const tmp = `${fileOf(c.key)}.tmp.mp4`;
				await renderMedia({
					composition,
					serveUrl: opts.serveUrl,
					inputProps: props,
					codec: 'h264',
					crf: mode === 'draft' ? 26 : 18,
					x264Preset: mode === 'draft' ? 'veryfast' : 'medium',
					pixelFormat: 'yuv420p',
					muted: true,
					scale,
					jpegQuality: mode === 'draft' ? 70 : 90,
					frameRange: [c.from, c.to - 1],
					outputLocation: tmp,
					concurrency,
					browserExecutable: browserExecutable(),
					chromiumOptions,
					puppeteerInstance: browser,
					timeoutInMilliseconds: 120000,
					logLevel,
				});
				fs.renameSync(tmp, fileOf(c.key));
				done += c.to - c.from;
				opts.log(`  chunk ${c.index + 1}/${chunks.length} ${c.id}: ${c.to - c.from} frames in ${((Date.now() - t1) / 1000).toFixed(0)} s (${Math.round((done / totalFrames) * 100)}%)`);
			}
		} finally {
			await browser.close({silent: true});
		}
	};
	await Promise.all(Array.from({length: Math.min(workers, Math.max(1, todo.length))}, () => worker()));
	// audio once for the whole video (voice + music with ducking + sfx), no frames screenshotted
	const audioBrowser = await openChrome();
	const audio = path.join(work, 'audio.aac');
	try {
		const audioProps: VideoProps = {...props, audioOnly: true};
		const composition = await select(opts.serveUrl, audioProps, audioBrowser);
		await renderMedia({composition, serveUrl: opts.serveUrl, inputProps: audioProps, codec: 'aac', concurrency: Math.max(1, cores), audioBitrate: '192k', outputLocation: audio, browserExecutable: browserExecutable(), chromiumOptions, puppeteerInstance: audioBrowser, logLevel});
	} finally {
		await audioBrowser.close({silent: true});
	}
	// master the mix: −14 LUFS integrated, peaks under −1 dBFS (pipeline/audio/master.ts, from Huashu Motion)
	const mastered = path.join(work, 'audio.master.aac');
	const m = masterAudio(audio, mastered);
	opts.log(`  audio master: ${m.before.toFixed(1)} → ${m.after.toFixed(1)} LUFS (${m.gainDb >= 0 ? '+' : ''}${m.gainDb.toFixed(1)} dB, limiter −1 dBFS)`);
	const list = path.join(work, 'chunks.txt');
	fs.writeFileSync(list, chunks.map((c) => `file '${fileOf(c.key)}'`).join('\n'));
	const video = path.join(work, 'video.mp4');
	run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', video]);
	run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', mastered, '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-shortest', '-movflags', '+faststart', opts.output]);
	fs.rmSync(work, {recursive: true, force: true});
	const seconds = Math.round((Date.now() - t0) / 1000);
	opts.log(`  ${mode}: ${todo.length} chunk(s) rendered, ${reused} from cache, ${seconds} s total (${workers} browsers × ${concurrency} tabs${scale !== 1 ? `, scale ${scale}` : ''})`);
	return {file: path.resolve(opts.output), rendered: todo.length, reused, seconds};
};

/** Render one scene (or a frame range) as a short clip, for `hamoudi preview-scene --clip`. */
export const renderClip = async (opts: {serveUrl: string; inputProps: VideoProps; from: number; to: number; output: string; draft?: boolean}) => {
	const props: VideoProps = {...opts.inputProps, quality: opts.draft ? 'draft' : 'final', qa: false};
	const puppeteerInstance = await openChrome();
	try {
		const composition = await select(opts.serveUrl, props, puppeteerInstance);
		await renderMedia({composition, serveUrl: opts.serveUrl, inputProps: props, codec: 'h264', crf: 24, x264Preset: 'veryfast', pixelFormat: 'yuv420p', scale: opts.draft ? 0.5 : 1, frameRange: [opts.from, opts.to - 1], outputLocation: opts.output, concurrency: Math.max(1, os.cpus().length), browserExecutable: browserExecutable(), chromiumOptions, puppeteerInstance, logLevel});
	} finally {
		await puppeteerInstance.close({silent: true});
	}
	return path.resolve(opts.output);
};
