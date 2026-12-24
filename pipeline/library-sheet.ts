/**
 * Stills of library components on one sheet, for review: `npm run library-sheet [-- id1 id2 …] [--at 0.6]`.
 * Each component renders alone with its example props (Studio: folder «Library»), at `at` × its default length.
 * Output: out/library/<id>.jpg and out/library/sheet-N.jpg (8 per row).
 */
import fs from 'node:fs';
import path from 'node:path';
import {renderStill, selectComposition} from '@remotion/renderer';
import {COMPONENT_SCHEMAS} from '../src/library/_registry/schemas';
import {run} from './lib/exec';
import {browserExecutable, ensureDir, ROOT} from './lib/paths';
import {makeBundle, openChrome} from './render';

const args = process.argv.slice(2);
const atIdx = args.indexOf('--at');
const at = atIdx >= 0 ? Number(args[atIdx + 1]) : 0.6;
const ids = args.filter((a, i) => !a.startsWith('--') && (atIdx < 0 || i !== atIdx + 1));
const list = COMPONENT_SCHEMAS.filter((c) => !ids.length || ids.includes(c.id));
const OUT = ensureDir(path.join(ROOT, 'out', 'library'));
const serveUrl = await makeBundle(() => {});
const browser = await openChrome();
const files: string[] = [];
for (const c of list) {
	const id = `Component-${c.id}`;
	const comp = await selectComposition({serveUrl, id, puppeteerInstance: browser, browserExecutable: browserExecutable()});
	const out = path.join(OUT, `${c.id}.jpg`);
	try {
		await renderStill({serveUrl, composition: comp, frame: Math.min(comp.durationInFrames - 1, Math.round(comp.durationInFrames * at)), output: out, imageFormat: 'jpeg', scale: 0.5, puppeteerInstance: browser, browserExecutable: browserExecutable()});
		files.push(out);
		console.log(`ok ${c.id}`);
	} catch (e) {
		console.log(`FAIL ${c.id}: ${(e as Error).message.split('\n')[0]}`);
	}
}
await browser.close({silent: true});
for (let k = 0; k * 16 < files.length; k++) {
	const part = files.slice(k * 16, k * 16 + 16);
	const sheet = path.join(OUT, `sheet-${k + 1}.jpg`);
	const inputs = part.flatMap((f) => ['-i', f]);
	const labels = part.map((f, i) => `[${i}:v]scale=270:480,drawtext=text='${path.basename(f, '.jpg')}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6[c${i}]`);
	const pad = Array.from({length: (8 - (part.length % 8)) % 8}, (_, i) => `color=c=black:s=270x480:d=1[p${i}]`);
	const cells = [...part.map((_, i) => `[c${i}]`), ...pad.map((_, i) => `[p${i}]`)];
	const n = cells.length;
	const layout = Array.from({length: n}, (_, i) => `${(i % 8) * 270}_${Math.floor(i / 8) * 480}`).join('|');
	run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', [...labels, ...pad, `${cells.join('')}xstack=inputs=${n}:layout=${layout}[o]`].join(';'), '-map', '[o]', '-frames:v', '1', sheet]);
	console.log(sheet);
}
fs.writeFileSync(path.join(OUT, 'list.txt'), files.join('\n'));
