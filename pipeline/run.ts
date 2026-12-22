/**
 * The pipeline as a library: `make()` is what `npm run make`, the `hamoudi` CLI and the MCP server call.
 *   validate → voice → timeline → rule/duration/asset QA → browser layout QA + contact sheet
 *   → review (pixels + Claude vs the philosophy checklist) → render (draft|final, chunk cache) → MP4 QA → report
 */
import fs from 'node:fs';
import path from 'node:path';
import {buildTimeline, type VideoProps} from '../src/schema';
import {loadScript, type Issue} from './lib/load-script';
import {ensureDir, OUT, ROOT} from './lib/paths';
import {browserQa} from './qa/browser';
import {filmIssues, filmReview, type FilmVerdict} from './qa/film-review';
import {motionQa, type MotionReport} from './qa/motion';
import {contactSheet, postQa} from './qa/post';
import {imageQa, modelReview, verdictIssues, type ReviewVerdict} from './qa/review';
import {staticQa} from './qa/static';
import {makeBundle, renderVideo, type RenderMode} from './render';
import {buildVoices} from './voice';

export type MakeOptions = {mode?: RenderMode | 'qa'; noVoice?: boolean; force?: boolean; review?: boolean; log?: (s: string) => void};
export type MakeReport = {
	episode: string;
	title: string;
	status: 'READY' | 'READY (with warnings)' | 'BLOCKED' | 'QA ONLY' | 'DRAFT';
	mode: string;
	mp4: string | null;
	contactSheet: string | null;
	voice: string;
	wordTiming: string;
	durationSec: number;
	scenes: {id: string; template: string; seconds: number; transition: string}[];
	facts: Record<string, string>;
	render: {rendered: number; reused: number; seconds: number} | null;
	review: {note: string; verdict: ReviewVerdict | null};
	errors: Issue[];
	warnings: Issue[];
	elapsedSec: number;
	reportPath: string;
};

export const make = async (file: string, opts: MakeOptions = {}): Promise<MakeReport> => {
	const log = opts.log ?? ((s: string) => console.log(s));
	const mode = opts.mode ?? 'final';
	const t0 = Date.now();
	const step = (n: number, s: string) => log(`\n[${n}/8] ${s}`);
	const print = (issues: Issue[]) => issues.forEach((i) => log(`  ${i.severity === 'error' ? '✗ ERROR  ' : '! warning'} ${i.where}: ${i.message}`));
	const all: Issue[] = [];

	step(1, `validate ${path.relative(ROOT, path.resolve(file))}`);
	const {script, issues} = await loadScript(file);
	all.push(...issues);
	print(issues);
	if (!script || issues.some((i) => i.severity === 'error')) {
		const report = {episode: '?', title: '?', status: 'BLOCKED', mode, mp4: null, contactSheet: null, voice: '-', wordTiming: '-', durationSec: 0, scenes: [], facts: {}, render: null, review: {note: '-', verdict: null}, errors: all.filter((i) => i.severity === 'error'), warnings: [], elapsedSec: 0, reportPath: ''} satisfies MakeReport;
		log('\nScript is invalid. Fix the errors above (`npx hamoudi describe-template <id>` shows every prop).');
		return report;
	}
	log(`  ok: «${script.meta.title}», ${script.scenes.length} scenes`);
	const outDir = ensureDir(path.join(OUT, script.meta.id));

	step(2, 'voice');
	let voices = {};
	let voiceInfo = 'none (--no-voice: durations estimated)';
	let timing = 'estimated';
	if (!opts.noVoice) {
		const v = await buildVoices(script, log);
		voices = v.voices;
		voiceInfo = `${v.provider}; ${v.generated} generated, ${v.cached} from cache`;
		timing = v.timing;
	}
	log(`  ${voiceInfo} · word timings: ${timing}`);

	step(3, 'timeline');
	const timeline = buildTimeline(script, voices);
	// listen again (Explainroo's heard check): a word the voice said wrong or skipped is worth a listen before hand-off
	timeline.scenes.forEach((t) => {
		for (const w of t.voice?.words ?? []) {
			if (w.heard !== undefined && w.heard < 0.5 && w.text.replace(/[^\p{L}]/gu, '').length >= 3)
				all.push({severity: 'warning', where: `voice ${t.id}`, message: `«${w.text}» at ${(w.startMs / 1000).toFixed(1)} s was heard as something else (${Math.round(w.heard * 100)} % of its letters): listen, and fix the spelling or add it to the lexicon`});
		}
	});
	const props: VideoProps = {script, timeline, qa: false, quality: 'final', audioOnly: false};
	fs.writeFileSync(path.join(outDir, 'props.json'), JSON.stringify(props));
	timeline.scenes.forEach((t, i) => log(`  ${String(i + 1).padStart(2)}. ${script.scenes[i].template.padEnd(14)} ${t.id.padEnd(14)} ${(t.durationInFrames / timeline.fps).toFixed(2)} s  ${t.transition}${t.voice ? `  (voice ${t.voice.durationSec.toFixed(2)} s)` : ''}`));
	log(`  total ${(timeline.totalFrames / timeline.fps).toFixed(2)} s`);

	step(4, 'QA before render: rules, durations, assets');
	const s = staticQa(script, timeline);
	all.push(...s);
	print(s);
	if (!s.length) log('  ok');

	step(5, 'QA before render: layout in the browser (fonts, safe areas, overlaps, Hamoudi)');
	const serveUrl = await makeBundle(log);
	const b = await browserQa(serveUrl, props, outDir, log);
	all.push(...b.issues);
	print(b.issues);
	const sheet = contactSheet(b.stills, path.join(outDir, 'contact-sheet.jpg'));
	if (sheet) log(`  contact sheet: ${path.relative(ROOT, sheet)}`);

	step(6, 'review: pixels + philosophy checklist');
	const img = imageQa(b.stills.map((f, i) => ({file: f, sceneId: script.scenes[i].id, template: script.scenes[i].template})));
	all.push(...img.issues);
	print(img.issues);
	const review = opts.review === false || !sheet ? {verdict: null, note: 'skipped'} : await modelReview(sheet, script, log);
	const rv = verdictIssues(review.verdict);
	all.push(...rv);
	print(rv);
	log(`  pixel checks: ${img.issues.length} warning(s) · model review: ${review.note}${review.verdict ? ` · ${review.verdict.items.filter((i) => i.pass).length}/${review.verdict.items.length} pass` : ''}`);

	const preErrors = all.filter((i) => i.severity === 'error');
	let mp4: string | null = null;
	let facts: Record<string, string> = {};
	let render: MakeReport['render'] = null;
	let motion: MotionReport | null = null;
	let film: {verdict: FilmVerdict | null; note: string; sha: string} | null = null;
	if (mode === 'qa') log('\nQA only: not rendering.');
	else if (preErrors.length > 0 && !opts.force) log(`\n${preErrors.length} error(s) before render. Fix them, or use --force for a draft (never for hand-off).`);
	else {
		step(7, `render (${mode}${mode === 'draft' ? ': half resolution, lighter effects' : ''})`);
		const out = path.join(outDir, mode === 'draft' ? `${script.meta.id}.draft.mp4` : `${script.meta.id}.mp4`);
		const r = await renderVideo({serveUrl, inputProps: props, output: out, log, mode});
		mp4 = r.file;
		render = {rendered: r.rendered, reused: r.reused, seconds: r.seconds};
		step(8, 'QA after render');
		const p = postQa(mp4, timeline.totalFrames, mode === 'draft' ? 0.5 : 1);
		facts = p.facts;
		all.push(...p.issues);
		print(p.issues);
		log(`  ${Object.entries(facts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
		// motion: slideshow gate, pops, dead time, empty/black frames (cut windows from the timeline are excluded)
		motion = motionQa(mp4, timeline.scenes.slice(1).map((t) => (t.from + t.transitionInFrames / 2) / timeline.fps));
		facts.motion = `${(motion.fastShare * 100).toFixed(1)} % fast frames (${motion.gate})`;
		all.push(...motion.issues);
		print(motion.issues);
		log(`  motion: ${facts.motion}`);
		if (mode === 'final' && opts.review !== false) {
			step(9, 'independent film review (Huashu rubric)');
			film = await filmReview(mp4, script, motion, outDir, log);
			all.push(...filmIssues(film.verdict));
			log(`  ${film.note}${film.verdict ? ` · first drop: ${film.verdict.firstDrop ? `${film.verdict.firstDrop.at} (${film.verdict.firstDrop.why})` : 'none'}` : ''}`);
		}
	}

	const errors = all.filter((i) => i.severity === 'error');
	const warnings = all.filter((i) => i.severity === 'warning');
	const status: MakeReport['status'] = errors.length ? 'BLOCKED' : !mp4 ? 'QA ONLY' : mode === 'draft' ? 'DRAFT' : warnings.length ? 'READY (with warnings)' : 'READY';
	const reportPath = path.join(outDir, 'report.md');
	const report: MakeReport = {
		episode: script.meta.id,
		title: script.meta.title,
		status,
		mode,
		mp4: mp4 ? path.relative(ROOT, mp4) : null,
		contactSheet: sheet ? path.relative(ROOT, sheet) : null,
		voice: voiceInfo,
		wordTiming: timing,
		durationSec: Number((timeline.totalFrames / timeline.fps).toFixed(2)),
		scenes: timeline.scenes.map((t, i) => ({id: t.id, template: script.scenes[i].template, seconds: Number((t.durationInFrames / timeline.fps).toFixed(2)), transition: t.transition})),
		facts,
		render,
		review,
		errors,
		warnings,
		elapsedSec: Math.round((Date.now() - t0) / 1000),
		reportPath: path.relative(ROOT, reportPath),
	};
	fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
	fs.writeFileSync(
		reportPath,
		[
			`# ${script.meta.title} (${script.meta.id})`,
			'',
			`**Status: ${status}**`,
			'',
			`- MP4: ${report.mp4 ?? '—'}`,
			`- Contact sheet: ${report.contactSheet ?? '—'}`,
			`- Duration: ${report.durationSec} s · Voice: ${voiceInfo} · Word timings: ${timing}`,
			...(render ? [`- Render: ${mode}, ${render.rendered} chunk(s) rendered, ${render.reused} from cache, ${render.seconds} s`] : []),
			...Object.entries(facts).map(([k, v]) => `- ${k}: ${v}`),
			`- Review: ${review.note}`,
			'',
			'| # | template | scene | seconds | enters with |',
			'|---|---|---|---|---|',
			...report.scenes.map((x, i) => `| ${i + 1} | ${x.template} | ${x.id} | ${x.seconds} | ${x.transition} |`),
			'',
			...(review.verdict ? ['## Philosophy checklist (model review)', '', ...review.verdict.items.map((i) => `- ${i.pass ? '✓' : '✗'} **${i.id}**: ${i.note}`), '', `> ${review.verdict.summary}`, ''] : []),
			...(film
				? [
						'## Independent film review (Huashu rubric)',
						'',
						`- ${film.note}`,
						...(film.verdict
							? [
									`- Scores: ${Object.entries(film.verdict.scores).map(([k, v]) => `${k} ${v}/5`).join(' · ')}`,
									`- First drop of attention: ${film.verdict.firstDrop ? `${film.verdict.firstDrop.at}: ${film.verdict.firstDrop.why}` : 'none'}`,
									...film.verdict.problems.map((p) => `- ${p.at} · ${p.severity} · ${p.kind}: ${p.defect} → ${p.fix}`),
									`- Coverage: ${film.verdict.coverage}`,
									'',
									`> ${film.verdict.summary}`,
								]
							: []),
						'',
					]
				: []),
			`## Errors (${errors.length})`,
			...(errors.length ? errors.map((e) => `- ${e.where}: ${e.message}`) : ['- none']),
			'',
			`## Warnings (${warnings.length})`,
			...(warnings.length ? warnings.map((e) => `- ${e.where}: ${e.message}`) : ['- none']),
			'',
		].join('\n'),
	);
	log(`\n${status} · ${errors.length} error(s), ${warnings.length} warning(s) · ${report.elapsedSec} s · report: ${report.reportPath}`);
	return report;
};
