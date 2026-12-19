import {useEffect} from 'react';
import {useCurrentFrame, useDelayRender} from 'remotion';
import {SAFE, VIDEO} from '../brand';

export type QaIssue = {kind: 'text-outside-safe' | 'text-in-bottom-ui' | 'text-overlaps-box' | 'text-under-icon-rail' | 'hamoudi-too-low' | 'hamoudi-too-big' | 'font-not-loaded' | 'text-too-small'; detail: string; severity: 'error' | 'warning'};
export type QaReport = {sceneId: string; frame: number; issues: QaIssue[]; textBoxes: number; fontOk: boolean};

export const QA_LOG_PREFIX = '[HAMOUDI_QA]';

/**
 * QA mode only. Mounted once per scene; on the frame it is told to check, it measures every
 * [data-qa-text] and [data-qa-hamoudi] element of THIS scene with real browser layout and the real
 * Cairo font, then prints one JSON line the pipeline reads through onBrowserLog.
 */
export const SafeAreaProbe: React.FC<{sceneId: string; checkAtFrame: number; containerId: string}> = ({sceneId, checkAtFrame, containerId}) => {
	const frame = useCurrentFrame();
	const {delayRender, continueRender} = useDelayRender();
	useEffect(() => {
		if (frame !== checkAtFrame) return;
		const h = delayRender(`qa ${sceneId}`);
		// wait two animation frames so layout and fonts settle
		requestAnimationFrame(() =>
			requestAnimationFrame(() => {
				const root = document.getElementById(containerId);
				const issues: QaIssue[] = [];
				const fontOk = document.fonts.check(`900 64px Cairo`, 'حمودي') && document.fonts.check(`700 40px Cairo`, 'abc');
				if (!fontOk) issues.push({kind: 'font-not-loaded', detail: 'Cairo is not loaded', severity: 'error'});
				const scale = root ? root.getBoundingClientRect().width / VIDEO.width : 1;
				const texts = root ? Array.from(root.querySelectorAll<HTMLElement>('[data-qa-text]')) : [];
				for (const el of texts) {
					const r = el.getBoundingClientRect();
					if (r.width === 0 || r.height === 0) continue;
					const op = Number(getComputedStyle(el).opacity);
					if (op < 0.05) continue;
					const x0 = r.left / scale, x1 = r.right / scale, y0 = r.top / scale, y1 = r.bottom / scale;
					const name = el.dataset.qaText;
					const tol = 2;
					if (x0 < SAFE.text.left - tol || x1 > SAFE.text.right + tol || y0 < SAFE.text.top - tol) {
						issues.push({kind: 'text-outside-safe', detail: `${name} at x ${Math.round(x0)}–${Math.round(x1)}, y ${Math.round(y0)}–${Math.round(y1)} (safe x ${SAFE.text.left}–${SAFE.text.right}, y ≥ ${SAFE.text.top})`, severity: 'error'});
					}
					if (y1 > SAFE.text.bottom + tol) {
						issues.push({kind: 'text-in-bottom-ui', detail: `${name} bottom at y ${Math.round(y1)} (> ${SAFE.text.bottom}, covered by platform UI)`, severity: 'error'});
					}
					// icon rail: measure the glyphs themselves (a full-width container with centred text is fine)
					const range = document.createRange();
					range.selectNodeContents(el);
					const g = range.getBoundingClientRect();
					const gx1 = g.right / scale, gy0 = g.top / scale, gy1 = g.bottom / scale;
					if (g.width > 0 && gx1 > SAFE.rightRail.left + tol && gy1 > SAFE.rightRail.top && gy0 < SAFE.rightRail.bottom) {
						issues.push({kind: 'text-under-icon-rail', detail: `${name} text reaches x ${Math.round(gx1)} at y ${Math.round(gy0)}–${Math.round(gy1)} (Reels/TikTok icons at x ≥ ${SAFE.rightRail.left})`, severity: 'warning'});
					}
					// readability on a phone (Explainroo engine/readability.js playbackTextIssue, MIT): the size the viewer
					// gets after the platform shrinks 1080 px to a ~412 px wide phone, transforms included
					// the smallest glyphs that actually carry text inside this box
					let fs = Infinity;
					for (const node of [el, ...Array.from(el.querySelectorAll<HTMLElement>('*'))]) {
						const own = Array.from(node.childNodes).some((c) => c.nodeType === 3 && (c.textContent ?? '').trim().length > 0);
						if (!own || Number(getComputedStyle(node).opacity) < 0.05) continue;
						fs = Math.min(fs, parseFloat(getComputedStyle(node).fontSize) || Infinity);
					}
					const tScale = el.offsetWidth > 0 ? r.width / scale / el.offsetWidth : 1;
					const onPhone = fs * tScale * (412 / VIDEO.width);
					if (Number.isFinite(fs) && onPhone < 10.5 && op > 0.95) {
						issues.push({kind: 'text-too-small', detail: `${name}: smallest text is ${onPhone.toFixed(1)} px on a 412 px wide phone (${Math.round(fs * tScale)} px in the frame); aim for at least 10.5 px (≈ 28 px in the frame)`, severity: 'warning'});
					}
					// text must not overflow its own box (clipped words)
					if (el.scrollWidth > el.clientWidth + 4 && getComputedStyle(el).overflow !== 'visible') {
						issues.push({kind: 'text-outside-safe', detail: `${name} overflows its box`, severity: 'error'});
					}
				}
				// main text must not collide with phones / images (overlays such as lower thirds may)
				const boxes = root ? Array.from(root.querySelectorAll<HTMLElement>('[data-qa-box]')) : [];
				const mainTexts = texts.filter((el) => ['screen-text', 'comment-card', 'skill-badge'].includes(el.dataset.qaText ?? ''));
				for (const t of mainTexts) {
					const a = t.getBoundingClientRect();
					for (const b of boxes) {
						const r = b.getBoundingClientRect();
						const ox = Math.min(a.right, r.right) - Math.max(a.left, r.left);
						const oy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
						if (ox > 4 && oy > 4) issues.push({kind: 'text-overlaps-box', detail: `${t.dataset.qaText} overlaps ${b.dataset.qaBox} by ${Math.round(oy / scale)} px`, severity: 'error'});
					}
				}
				const actors = root ? Array.from(root.querySelectorAll<HTMLElement>('[data-qa-hamoudi]')) : [];
				for (const el of actors) {
					const r = el.getBoundingClientRect();
					const info = JSON.parse(el.dataset.qaHamoudi ?? '{}') as {size?: string; fill?: number};
					const y1 = r.bottom / scale;
					const charW = (r.width / scale) * (info.fill ?? 0.55);
					if (y1 > SAFE.hamoudiMaxBottom + 2) issues.push({kind: 'hamoudi-too-low', detail: `Hamoudi box bottom at y ${Math.round(y1)} (> ${SAFE.hamoudiMaxBottom}, last 20 %)`, severity: 'error'});
					if (charW > VIDEO.width * SAFE.hamoudiMaxAreaRatio + 4) {
						issues.push({kind: 'hamoudi-too-big', detail: `Hamoudi ≈ ${Math.round(charW)} px wide (${Math.round((charW / VIDEO.width) * 100)} % > 15 %), size=${info.size}`, severity: info.size === 'hero' ? 'warning' : 'error'});
					}
				}
				const report: QaReport = {sceneId, frame, issues, textBoxes: texts.length, fontOk};
				console.log(`${QA_LOG_PREFIX}${JSON.stringify(report)}`);
				continueRender(h);
			}),
		);
	}, [frame, checkAtFrame, sceneId, containerId, delayRender, continueRender]);
	return null;
};
