#!/usr/bin/env -S npx tsx
/**
 * `npx hamoudi <command>`: the motion agent's tool belt (same tools as the MCP server).
 *   list-templates · describe-template <id> · new-episode <NNNN-slug> · new-shot <x-name>
 *   validate <script> · preview-scene <script> <sceneId> [--clip] · qa <script>
 *   draft <script> · final <script> · report <episode>
 */
import {Command} from 'commander';
import {describeTemplate, listTemplates, newEpisode, newShot, previewScene, render, report, validate} from './tools';

const out = (x: unknown) => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 2));
const program = new Command('hamoudi').description('Hamoudi video system: tools for the motion agent').showHelpAfterError();

program
	.command('list-templates')
	.description('every registered template and custom shot, with its looks')
	.option('--json', 'JSON output')
	.action((o: {json?: boolean}) => {
		const t = listTemplates();
		if (o.json) return out(t);
		for (const x of t) console.log(`${x.id.padEnd(16)} ${x.kind === 'custom' ? '[custom] ' : ''}${x.title}${x.looks.length ? `  looks: ${x.looks.join(' | ')}` : ''}\n${' '.repeat(17)}${x.summary}\n`);
	});
program.command('describe-template <id>').description('props (JSON Schema), looks, timing limits, example and still of one template').action((id: string) => out(describeTemplate(id)));
program
	.command('new-episode <slug>')
	.description('create episodes/<slug>/script.ts from the template (slug: NNNN-short-name)')
	.option('--kind <kind>', 'mission | discovery | diary', 'mission')
	.option('--title <title>', 'internal title')
	.action((slug: string, o: {kind: 'mission' | 'discovery' | 'diary'; title?: string}) => out(newEpisode(slug, o)));
program.command('new-shot <id>').description('create a custom shot folder src/custom-shots/<x-name>/ (one-off coded shot)').action((id: string) => out(newShot(id)));
program
	.command('validate <script>')
	.description('validate a script and estimate durations (no audio, no render)')
	.action(async (f: string) => {
		const r = await validate(f);
		out(r);
		process.exitCode = r.valid ? 0 : 1;
	});
program
	.command('preview-scene <script> <sceneId>')
	.description('render one scene: a still (default) or a short draft clip (--clip) into out/<episode>/preview/')
	.option('--clip', 'render a draft video clip of the scene')
	.option('--frame <n>', 'frame inside the scene for the still', (v) => Number(v))
	.action(async (f: string, id: string, o: {clip?: boolean; frame?: number}) => out(await previewScene(f, id, o)));
for (const [cmd, mode, desc] of [
	['qa', 'qa', 'voice + all QA + contact sheet + review, no render (fast)'],
	['draft', 'draft', 'fast low-res render (half resolution, lighter effects, cached chunks)'],
	['final', 'final', 'full-quality render + QA; exit 0 = ready to hand off'],
] as const) {
	program
		.command(`${cmd} <script>`)
		.description(desc)
		.option('--no-voice', 'skip TTS, estimate durations')
		.option('--no-review', 'skip the model review')
		.option('--force', 'render even with QA errors (never for hand-off)')
		.action(async (f: string, o: {voice: boolean; review: boolean; force?: boolean}) => {
			const r = await render(f, mode, {noVoice: !o.voice, review: o.review, force: o.force});
			process.exitCode = r.errors.length ? 1 : 0;
		});
}
program.command('report <episode>').description('the last report.json of an episode').action((e: string) => out(report(e)));

await program.parseAsync();
