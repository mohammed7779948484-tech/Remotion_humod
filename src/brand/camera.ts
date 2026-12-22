/**
 * Camera maths for focus moves (push-in on a region, crash zoom, return to wide).
 *
 * Ported from Huashu Art Motion, scripts/engine/lib/camera.js (MIT, © 2026 alchaincyf), via the copy in
 * huashu-motion runtime/clip/lib/camera.js: zoom is interpolated logarithmically (zlerp) so a push reads as an
 * even move through scale, and a focus point travels from where it is toward the frame's focus spot (pushTo).
 * Everything is a pure function of the frame, as Remotion needs.
 */
import {Easing} from 'remotion';
import {VIDEO} from './tokens';

export type FocusRegion = {x: number; y: number; w: number; h: number};
export type FocusKey = {
	/** Frame (inside the scene) where this move starts. */
	at: number;
	/** Frames the move takes. */
	dur: number;
	/** Region to frame; null = back to the wide shot. */
	region: FocusRegion | null;
	zoom: number;
	/** snap = crash zoom with an impact kick (Shotcraft crash-zoom-punch); smooth = push-in; cut = jump straight to the new framing (a big reframe). */
	kind: 'smooth' | 'snap' | 'cut';
};
export type CamState = {x: number; y: number; scale: number};

/** Where a focused point lands on screen: a little above the centre, clear of the bottom UI. */
export const FOCUS_SPOT = {x: VIDEO.width / 2, y: VIDEO.height * 0.44} as const;
/** Transform origin used by <Camera>/<Depth>. */
export const CAMERA_ORIGIN = {x: VIDEO.width / 2, y: VIDEO.height * 0.42} as const;

/** Logarithmic zoom interpolation: every frame scales by the same factor (Huashu CAM.zlerp). */
export const zlerp = (z0: number, z1: number, e: number) => z0 * Math.pow(z1 / z0, e);

/** Camera that puts world point (wx, wy) at screen (sx, sy) at zoom z, for a transform origin o (Huashu CAM.anchor, adapted to CSS translate+scale). */
export const anchorCam = (wx: number, wy: number, z: number, sx: number, sy: number, o = CAMERA_ORIGIN): CamState => ({
	scale: z,
	x: sx - o.x - (wx - o.x) * z,
	y: sy - o.y - (wy - o.y) * z,
});

/** Zoom needed for a region to fill `fill` of the frame, capped (vertical video keeps text readable). */
export const fitZoom = (r: FocusRegion, fill = 0.72, max = 1.6) => Math.max(1, Math.min(max, (fill * VIDEO.width) / Math.max(1, r.w), (fill * VIDEO.height) / Math.max(1, r.h)));

const EASES = {smooth: Easing.bezier(0.62, 0, 0.16, 1), snap: Easing.bezier(0.2, 0.9, 0.1, 1), cut: () => 1} as const;

/**
 * Impact kick, from the camera grammar measured in Claude Animated Shorts (templates/bridge/story.ts, MIT):
 * an impact is a 7-frame kick that flips sign every frame and dies out; no hand-held float.
 */
export const KICK_FRAMES = 7;
export const impactKick = (t: number, amp = 14): {x: number; y: number} => {
	if (t < 0 || t >= KICK_FRAMES) return {x: 0, y: 0};
	const a = amp * (1 - t / KICK_FRAMES);
	const s = t % 2 === 0 ? 1 : -1;
	return {x: a * s, y: a * 0.45 * -s};
};

const stateFor = (k: FocusKey | null): {cx: number; cy: number; z: number} =>
	!k || !k.region || k.zoom <= 1.001
		? {cx: FOCUS_SPOT.x, cy: FOCUS_SPOT.y, z: 1}
		: {cx: k.region.x + k.region.w / 2, cy: k.region.y + k.region.h / 2, z: k.zoom};

/** Camera at a frame for a list of focus keys (sorted by `at`). Huashu CAM.pushTo: the point moves to the focus spot while the zoom changes. */
export const focusAt = (keys: readonly FocusKey[], frame: number): CamState => {
	if (!keys.length) return {x: 0, y: 0, scale: 1};
	let prev: FocusKey | null = null;
	let cur: FocusKey | null = null;
	for (const k of keys) {
		if (k.at <= frame) {
			prev = cur;
			cur = k;
		}
	}
	if (!cur) return {x: 0, y: 0, scale: 1};
	const a = stateFor(prev);
	const b = stateFor(cur);
	const raw = Math.min(1, Math.max(0, (frame - cur.at) / Math.max(1, cur.dur)));
	const e = EASES[cur.kind](raw);
	const z = zlerp(a.z, b.z, e);
	// the focused world point: from the previous point to the new one
	const wx = a.cx + (b.cx - a.cx) * e;
	const wy = a.cy + (b.cy - a.cy) * e;
	// wide shot (z = 1) is the identity: the world point sits where it is
	const sx = z <= 1.001 ? wx : FOCUS_SPOT.x;
	const sy = z <= 1.001 ? wy : FOCUS_SPOT.y;
	const cam = anchorCam(wx, wy, z, sx, sy);
	if (cur.kind === 'snap') {
		// the kick lands when the zoom arrives
		const k = impactKick(frame - cur.at - cur.dur);
		cam.x += k.x;
		cam.y += k.y;
	}
	return cam;
};
