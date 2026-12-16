import path from 'node:path';
import {QA_LOG_PREFIX, type QaReport} from '../../src/qa/SafeAreaProbe';
import type {VideoProps} from '../../src/schema/timeline';
import {MOTION} from '../../src/tokens';
import type {Issue} from '../lib/load-script';
import {ensureDir} from '../lib/paths';
import {openChrome, still} from '../render';

/**
 * Renders one QA still per scene (late in the scene, all text revealed) with qa=true.
 * The in-page probe measures real layout with the real font and logs a report we collect here.
 * The stills double as the review contact sheet.
 */
export const browserQa = async (serveUrl: string, props: VideoProps, outDir: string, log: (s: string) => void): Promise<{issues: Issue[]; stills: string[]; reports: QaReport[]}> => {
	const dir = ensureDir(path.join(outDir, 'qa'));
	const qaProps: VideoProps = {...props, qa: true};
	const issues: Issue[] = [];
	const stills: string[] = [];
	const reports: QaReport[] = [];
	const browser = await openChrome();
	try {
		for (const [i, t] of props.timeline.scenes.entries()) {
			const local = Math.max(0, t.durationInFrames - MOTION.transitionFrames - 2);
			const frame = t.from + local;
			const out = path.join(dir, `${String(i + 1).padStart(2, '0')}-${t.id}.jpg`);
			let got: QaReport | null = null;
			await still({
				serveUrl,
				inputProps: qaProps,
				frame,
				output: out,
				puppeteerInstance: browser,
				onLog: (l) => {
					if (l.text.startsWith(QA_LOG_PREFIX)) {
						const r = JSON.parse(l.text.slice(QA_LOG_PREFIX.length)) as QaReport;
						if (r.sceneId === t.id) got = r;
					}
				},
			});
			stills.push(out);
			const report = got as QaReport | null;
			if (!report) {
				issues.push({severity: 'error', where: `scenes[${i}] ${t.id}`, message: 'layout probe did not report (scene did not render at its QA frame)'});
				continue;
			}
			reports.push(report);
			for (const x of report.issues) issues.push({severity: x.severity, where: `scenes[${i}] ${t.id}`, message: `${x.kind}: ${x.detail}`});
			log(`  qa · ${t.id}: ${report.textBoxes} text boxes, font ${report.fontOk ? 'ok' : 'MISSING'}, ${report.issues.length} issue(s)`);
		}
	} finally {
		await browser.close({silent: true});
	}
	return {issues, stills, reports};
};
