/**
 * The agent's tools. One implementation, two front doors: the `hamoudi` CLI (cli.ts) and the MCP
 * server (mcp.ts). Agents call these instead of editing internals.
 */
import fs from 'node:fs';
import path from 'node:path';
import {z} from 'zod';
import {buildTimeline, TEMPLATE_SCHEMAS, templateMeta, type VideoProps} from '../src/schema';
import {loadScript} from './lib/load-script';
import {ensureDir, OUT, ROOT} from './lib/paths';
import {makeBundle, openChrome, renderClip, still} from './render';
import {make, type MakeOptions} from './run';

type J = Record<string, unknown>;

export const listTemplates = () =>
	(TEMPLATE_SCHEMAS as readonly {id: string; kind: string; title: string; summary: string; when: string; looks?: readonly string[]}[]).map((t) => ({id: t.id, kind: t.kind, title: t.title, summary: t.summary, when: t.when, looks: t.looks ?? []}));

export const describeTemplate = (id: string) => {
	const t = templateMeta(id);
	if (!t) throw new Error(`unknown template «${id}». Known: ${listTemplates().map((x) => x.id).join(', ')}`);
	return {
		id: t.id,
		kind: t.kind,
		title: t.title,
		summary: t.summary,
		when: t.when,
		looks: t.looks ?? [],
		minSec: t.minSec ?? null,
		maxSec: t.maxSec ?? null,
		props: z.toJSONSchema(t.props as z.ZodType, {io: 'input', unrepresentable: 'any'}) as J,
		example: {...t.example, template: t.id},
		still: fs.existsSync(path.join(ROOT, 'agent', '03-template-catalog', 'stills', `${t.id}.jpg`)) ? `agent/03-template-catalog/stills/${t.id}.jpg` : null,
	};
};

export const newEpisode = (slug: string, opts: {kind?: 'mission' | 'discovery' | 'diary'; title?: string} = {}) => {
	if (!/^\d{4}-[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error('episode id must look like NNNN-short-slug (e.g. 0002-free-logo)');
	const dir = path.join(ROOT, 'episodes', slug);
	if (fs.existsSync(dir)) throw new Error(`episodes/${slug} already exists`);
	const tpl = fs.readFileSync(path.join(ROOT, 'agent', '_templates', 'episode-script.ts'), 'utf8')
		.replace(/NNNN-slug/g, slug)
		.replace("kind: 'mission'", `kind: '${opts.kind ?? 'mission'}'`)
		.replace("title: 'عنوان داخلي'", `title: '${(opts.title ?? 'عنوان داخلي').replace(/'/g, "\\'")}'`);
	ensureDir(dir);
	ensureDir(path.join(ROOT, 'public', 'episodes', slug));
	fs.writeFileSync(path.join(dir, 'script.ts'), tpl);
	return {script: `episodes/${slug}/script.ts`, assets: `public/episodes/${slug}/`};
};

export const newShot = (id: string) => {
	if (!/^x-[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error('custom shot id must look like x-short-name');
	const dir = path.join(ROOT, 'src', 'custom-shots', id);
	if (fs.existsSync(dir)) throw new Error(`src/custom-shots/${id} already exists`);
	ensureDir(dir);
	for (const f of ['schema.ts', 'index.tsx']) fs.writeFileSync(path.join(dir, f), fs.readFileSync(path.join(ROOT, 'agent', '_templates', 'x-shot', f), 'utf8').replace(/x-my-shot/g, id));
	return {folder: `src/custom-shots/${id}/`, next: 'edit schema.ts + index.tsx, then run `npm run gen` (automatic before make/studio)'};
};

export const validate = async (file: string) => {
	const {script, issues} = await loadScript(file);
	const timeline = script ? buildTimeline(script) : null;
	return {
		valid: Boolean(script) && !issues.some((i) => i.severity === 'error'),
		issues,
		estimatedSeconds: timeline ? Number((timeline.totalFrames / timeline.fps).toFixed(2)) : null,
		scenes: script && timeline ? script.scenes.map((s, i) => ({id: s.id, template: s.template, seconds: Number((timeline.scenes[i].durationInFrames / timeline.fps).toFixed(2))})) : [],
	};
};

/**
 * Preview ONE scene fast: a still (default, its last fully-built frame) or a short draft clip.
 * Uses the latest props from `make` when they exist (real voice timing), else estimates.
 */
export const previewScene = async (file: string, sceneId: string, opts: {clip?: boolean; frame?: number} = {}) => {
	const {script, issues} = await loadScript(file);
	if (!script) throw new Error(issues.map((i) => `${i.where}: ${i.message}`).join('\n'));
	const propsFile = path.join(OUT, script.meta.id, 'props.json');
	let props: VideoProps = {script, timeline: buildTimeline(script), qa: false, quality: 'final', audioOnly: false};
	if (fs.existsSync(propsFile)) {
		const prev = JSON.parse(fs.readFileSync(propsFile, 'utf8')) as VideoProps;
		const voices = Object.fromEntries(prev.timeline.scenes.map((s) => [s.id, s.voice]));
		props = {script, timeline: buildTimeline(script, voices), qa: false, quality: 'final', audioOnly: false};
	}
	const idx = script.scenes.findIndex((s) => s.id === sceneId);
	if (idx < 0) throw new Error(`no scene «${sceneId}». Scenes: ${script.scenes.map((s) => s.id).join(', ')}`);
	const t = props.timeline.scenes[idx];
	const dir = ensureDir(path.join(OUT, script.meta.id, 'preview'));
	const serveUrl = await makeBundle(() => {});
	if (opts.clip) {
		const out = path.join(dir, `${sceneId}.mp4`);
		await renderClip({serveUrl, inputProps: props, from: Math.max(0, t.from), to: t.from + t.durationInFrames, output: out, draft: true});
		return {file: path.relative(ROOT, out), seconds: Number((t.durationInFrames / props.timeline.fps).toFixed(2))};
	}
	const out = path.join(dir, `${sceneId}.jpg`);
	const browser = await openChrome();
	try {
		await still({serveUrl, inputProps: props, frame: t.from + (opts.frame ?? Math.max(0, t.durationInFrames - 12)), output: out, puppeteerInstance: browser, scale: 0.5});
	} finally {
		await browser.close({silent: true});
	}
	return {file: path.relative(ROOT, out), frame: t.from + (opts.frame ?? t.durationInFrames - 12)};
};

export const render = (file: string, mode: 'draft' | 'final' | 'qa', opts: Omit<MakeOptions, 'mode'> = {}) => make(file, {...opts, mode});

export const report = (episode: string) => {
	const p = path.join(OUT, episode, 'report.json');
	if (!fs.existsSync(p)) throw new Error(`no report for «${episode}» yet (run draft/final first)`);
	return JSON.parse(fs.readFileSync(p, 'utf8')) as J;
};
