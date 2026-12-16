import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition, type BrowserLog} from '@remotion/renderer';
import os from 'node:os';
import path from 'node:path';
import type {VideoProps} from '../src/schema/timeline';
import {browserExecutable, ENTRY, PUBLIC} from './lib/paths';

export const COMPOSITION_ID = 'HamoudiVideo';
const chromiumOptions = {gl: 'angle' as const};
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

export const renderVideo = async (opts: {serveUrl: string; inputProps: VideoProps; output: string; log: (s: string) => void; concurrency?: number}) => {
	const puppeteerInstance = await openChrome();
	try {
		const composition = await select(opts.serveUrl, opts.inputProps, puppeteerInstance);
		let last = -1;
		await renderMedia({
			composition,
			serveUrl: opts.serveUrl,
			inputProps: opts.inputProps,
			codec: 'h264',
			crf: 18,
			pixelFormat: 'yuv420p',
			audioCodec: 'aac',
			audioBitrate: '192k',
			outputLocation: opts.output,
			concurrency: opts.concurrency ?? Math.max(1, Math.min(4, os.cpus().length - 1)),
			browserExecutable: browserExecutable(),
			chromiumOptions,
			puppeteerInstance,
			timeoutInMilliseconds: 120000,
			logLevel,
			onProgress: ({progress}) => {
				const pct = Math.floor(progress * 20) * 5;
				if (pct !== last) {
					last = pct;
					opts.log(`  render ${pct}%`);
				}
			},
		});
	} finally {
		await puppeteerInstance.close({silent: true});
	}
	return path.resolve(opts.output);
};
