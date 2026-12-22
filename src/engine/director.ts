import {fitZoom, type FocusKey, type FocusRegion} from '../brand';

/**
 * The automatic camera (scene camera: 'director'). Plans focus moves from the scene's layers.
 *
 * Rules adapted from Explainroo's engine/director.js (MIT, © vincentsch): things that appear within
 * BEAT_GAP of each other are one beat and get one shot; the camera starts LEAD before the element; at
 * least MIN_HOLD between the starts of two moves; changes smaller than SETTLE are not worth a move; it
 * pushes in so the subject fills FILL of the view (capped for vertical text); near the end it returns
 * to the whole picture. A big reframe is a cut on the element's word instead of a move.
 */
const BEAT_GAP = 0.8;
const FILL = 0.72;
const MAX_ZOOM = 1.45;
const LEAD = 0.3;
const MIN_HOLD = 2.2;
const SETTLE = 0.08;
const MOVE = 0.6;
const WIDE_BEFORE_END = 1.0;
/**
 * Big reframes are cuts, not moves (camera grammar of Claude Animated Shorts, templates/bridge/story.ts, MIT):
 * moving the framing from one zoomed subject to another farther than this (px, centre to centre) jumps;
 * smaller changes move, eased the same way in and out.
 */
const CUT_DISTANCE = 520;

export type DirectorItem = {from: number; region: FocusRegion | null; /** an explicit camera layer: always honoured */ forced?: FocusKey};

export const planCamera = (items: DirectorItem[], durationInFrames: number, fps: number): FocusKey[] => {
	const keys: FocusKey[] = [];
	const forced = items.filter((i) => i.forced).map((i) => i.forced as FocusKey);
	const auto = items.filter((i) => !i.forced && i.region).sort((a, b) => a.from - b.from);
	// group into beats
	const beats: {from: number; region: FocusRegion}[] = [];
	for (const it of auto) {
		const last = beats[beats.length - 1];
		const r = it.region as FocusRegion;
		if (last && it.from - last.from < BEAT_GAP * fps) {
			const x0 = Math.min(last.region.x, r.x);
			const y0 = Math.min(last.region.y, r.y);
			const x1 = Math.max(last.region.x + last.region.w, r.x + r.w);
			const y1 = Math.max(last.region.y + last.region.h, r.y + r.h);
			last.region = {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
		} else beats.push({from: it.from, region: {...r}});
	}
	let lastStart = -Infinity;
	let lastZoom = 1;
	let lastRegion: FocusRegion | null = null;
	for (const b of beats) {
		const at = Math.max(0, Math.round(b.from - LEAD * fps));
		if (at - lastStart < MIN_HOLD * fps) continue;
		const zoom = fitZoom(b.region, FILL, MAX_ZOOM);
		const centre = (r: FocusRegion) => [r.x + r.w / 2, r.y + r.h / 2];
		const moved = lastRegion ? Math.hypot(centre(b.region)[0] - centre(lastRegion)[0], centre(b.region)[1] - centre(lastRegion)[1]) : Infinity;
		// a change smaller than SETTLE in zoom AND under ~120 px in place is not worth a move
		if (Math.abs(zoom - lastZoom) < SETTLE && lastZoom > 1 && moved < 120) continue;
		if (at > durationInFrames - (WIDE_BEFORE_END + MOVE) * fps) break;
		const big = lastZoom > 1 + SETTLE && zoom > 1 + SETTLE && moved > CUT_DISTANCE;
		keys.push({at: big ? Math.round(b.from) : at, dur: big ? 1 : Math.round(MOVE * fps), region: zoom > 1 + SETTLE ? b.region : null, zoom, kind: big ? 'cut' : 'smooth'});
		lastStart = at;
		lastZoom = zoom;
		lastRegion = zoom > 1 + SETTLE ? b.region : null;
	}
	if (keys.length && lastZoom > 1) keys.push({at: Math.max(lastStart + 1, Math.round(durationInFrames - WIDE_BEFORE_END * fps)), dur: Math.round(MOVE * fps), region: null, zoom: 1, kind: 'smooth'});
	return [...keys, ...forced].sort((a, b) => a.at - b.at);
};
