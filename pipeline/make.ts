/**
 * ONE COMMAND: script in → validated → voice → timeline → QA → MP4 → QA → report.
 *
 *   npm run make -- episodes/0001-arabic-cv/script.ts
 *
 * Flags:
 *   --qa-only    stop after pre-render QA (fast check while writing a script)
 *   --no-voice   skip TTS, estimate durations (layout check only)
 *   --force      render even if pre-render QA has errors (never for hand-off)
 *
 * Output: out/<episode>/<episode>.mp4, report.md, report.json, contact-sheet.jpg, qa/*.jpg, props.json
 * Exit code 1 when any error remains (hand-off is blocked).
 */
import fs from 'node:fs';
import path from 'node:path';
import {buildTimeline, type VideoProps} from '../src/schema/timeline';
import {loadScript, type Issue} from './lib/load-script';
import {ensureDir, OUT, ROOT} from './lib/paths';
import {browserQa} from './qa/browser';
import {contactSheet, postQa} from './qa/post';
import {staticQa} from './qa/static';
import {makeBundle, renderVideo} from './render';
import {buildVoices} from './voice';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const flag = (f: string) => args.includes(f);
const t0 = Date.now();
const log = (s: string) => console.log(s);
const step = (n: number, s: string) => log(`\n[${n}/7] ${s}`);

const printIssues = (issues: Issue[]) => {
	for (const i of issues) log(`  ${i.severity === 'error' ? '✗ ERROR  ' : '! warning'} ${i.where}: ${i.message}`);
};

const main = async () => {
	if (!file) {
		log('usage: npm run make -- <path/to/script.ts|json> [--qa-only] [--no-voice] [--force]');
		process.exit(2);
	}
	const allIssues: Issue[] = [];
	step(1, `validate ${path.relative(ROOT, path.resolve(file))}`);
	const {script, issues} = await loadScript(file);
	allIssues.push(...issues);
	printIssues(issues);
	if (!script || issues.some((i) => i.severity === 'error')) {
		log('\nScript is invalid. Fix the errors above (schema: schema/hamoudi-script.schema.json, catalog: agent/03-template-catalog).');
		process.exit(1);
	}
	log(`  ok: «${script.meta.title}», ${script.scenes.length} scenes`);
	const outDir = ensureDir(path.join(OUT, script.meta.id));

	step(2, 'voice');
	let voices = {};
	let voiceInfo = 'none (--no-voice: durations estimated)';
	if (!flag('--no-voice')) {
		const v = await buildVoices(script, log);
		voices = v.voices;
		voiceInfo = `${v.provider}; ${v.generated} generated, ${v.cached} from cache`;
	}
	log(`  ${voiceInfo}`);

	step(3, 'timeline');
	const timeline = buildTimeline(script, voices);
	const props: VideoProps = {script, timeline, qa: false};
	fs.writeFileSync(path.join(outDir, 'props.json'), JSON.stringify(props));
	timeline.scenes.forEach((t, i) => log(`  ${String(i + 1).padStart(2)}. ${script.scenes[i].template.padEnd(11)} ${t.id.padEnd(14)} ${(t.durationInFrames / timeline.fps).toFixed(2)} s${t.voice ? `  (voice ${t.voice.durationSec.toFixed(2)} s)` : ''}`));
	log(`  total ${(timeline.totalFrames / timeline.fps).toFixed(2)} s`);

	step(4, 'QA before render: rules, durations, assets');
	const sIssues = staticQa(script, timeline);
	allIssues.push(...sIssues);
	printIssues(sIssues);
	if (sIssues.length === 0) log('  ok');

	step(5, 'QA before render: layout in the browser (fonts, safe areas, Hamoudi placement)');
	const serveUrl = await makeBundle(log);
	const b = await browserQa(serveUrl, props, outDir, log);
	allIssues.push(...b.issues);
	printIssues(b.issues);
	const sheet = contactSheet(b.stills, path.join(outDir, 'contact-sheet.jpg'));
	if (sheet) log(`  contact sheet: ${path.relative(ROOT, sheet)}`);

	const preErrors = allIssues.filter((i) => i.severity === 'error');
	let mp4: string | null = null;
	let facts: Record<string, string> = {};
	if (flag('--qa-only')) {
		log('\n--qa-only: not rendering.');
	} else if (preErrors.length > 0 && !flag('--force')) {
		log(`\n${preErrors.length} error(s) before render. Fix them, or use --force for a draft (never for hand-off).`);
	} else {
		step(6, 'render');
		mp4 = await renderVideo({serveUrl, inputProps: props, output: path.join(outDir, `${script.meta.id}.mp4`), log});
		step(7, 'QA after render');
		const p = postQa(mp4, timeline.totalFrames);
		facts = p.facts;
		allIssues.push(...p.issues);
		printIssues(p.issues);
		log(`  ${Object.entries(facts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
	}

	const errors = allIssues.filter((i) => i.severity === 'error');
	const warnings = allIssues.filter((i) => i.severity === 'warning');
	const status = errors.length > 0 ? 'BLOCKED' : mp4 ? (warnings.length ? 'READY (with warnings)' : 'READY') : 'QA ONLY';
	const report = {
		episode: script.meta.id,
		title: script.meta.title,
		status,
		mp4: mp4 ? path.relative(ROOT, mp4) : null,
		contactSheet: sheet ? path.relative(ROOT, sheet) : null,
		voice: voiceInfo,
		durationSec: Number((timeline.totalFrames / timeline.fps).toFixed(2)),
		scenes: timeline.scenes.map((t, i) => ({id: t.id, template: script.scenes[i].template, seconds: Number((t.durationInFrames / timeline.fps).toFixed(2))})),
		facts,
		errors,
		warnings,
		elapsedSec: Math.round((Date.now() - t0) / 1000),
	};
	fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
	const md = [
		`# ${script.meta.title} (${script.meta.id})`,
		'',
		`**Status: ${status}**`,
		'',
		`- MP4: ${report.mp4 ?? '—'}`,
		`- Contact sheet: ${report.contactSheet ?? '—'}`,
		`- Duration: ${report.durationSec} s · Voice: ${voiceInfo}`,
		...Object.entries(facts).map(([k, v]) => `- ${k}: ${v}`),
		'',
		'| # | template | scene | seconds |',
		'|---|---|---|---|',
		...report.scenes.map((s, i) => `| ${i + 1} | ${s.template} | ${s.id} | ${s.seconds} |`),
		'',
		`## Errors (${errors.length})`,
		...(errors.length ? errors.map((e) => `- ${e.where}: ${e.message}`) : ['- none']),
		'',
		`## Warnings (${warnings.length})`,
		...(warnings.length ? warnings.map((e) => `- ${e.where}: ${e.message}`) : ['- none']),
		'',
	].join('\n');
	fs.writeFileSync(path.join(outDir, 'report.md'), md);
	log(`\n${status} · ${errors.length} error(s), ${warnings.length} warning(s) · ${report.elapsedSec} s · report: ${path.relative(ROOT, path.join(outDir, 'report.md'))}`);
	process.exit(errors.length > 0 ? 1 : 0);
};

main().catch((e) => {
	console.error(`\n✗ ${(e as Error).stack ?? e}`);
	process.exit(1);
});
