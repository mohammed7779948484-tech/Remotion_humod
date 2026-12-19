import React, {createContext, useContext} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, ease, focusAt, mix, type CameraMove, type FocusKey} from '../../brand';

type Cam = {x: number; y: number; scale: number};
const CamCtx = createContext<Cam>({x: 0, y: 0, scale: 1});

const camAt = (move: CameraMove, frame: number, total: number, intensity: number): Cam => {
	const t = interpolate(frame, [0, Math.max(1, total)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const k = intensity;
	switch (move) {
		case 'push':
			return {x: 0, y: mix(t, 0, -18 * k), scale: mix(EASE.inOut(t), 1, 1 + 0.06 * k)};
		case 'pull':
			return {x: 0, y: mix(t, -12 * k, 0), scale: mix(EASE.inOut(t), 1 + 0.07 * k, 1)};
		case 'drift':
			return {x: Math.sin(t * Math.PI) * 22 * k - 11 * k, y: mix(t, 8 * k, -8 * k), scale: 1 + 0.03 * k};
		case 'rise':
			return {x: 0, y: mix(EASE.out(t), 40 * k, 0), scale: 1 + 0.02 * k};
		case 'shake-in': {
			const hit = ease(frame, 0, 10, EASE.snap);
			const shake = Math.exp(-frame / 5) * Math.sin(frame * 2.7) * 10 * k;
			return {x: shake, y: shake * 0.5, scale: mix(hit, 1.12, 1) + 0.02 * k * t};
		}
		case 'still':
		default:
			return {x: 0, y: 0, scale: 1};
	}
};

/**
 * Scene camera: a slow, frame-driven move applied to everything inside it. Children wrapped in
 * <Depth z> move with parallax (z = 0 stays put like a far background, 1 = full camera move,
 * > 1 = foreground that moves more). Without Depth, children move as one plane (z = 1).
 */
export const Camera: React.FC<{move: CameraMove; intensity?: number; focus?: readonly FocusKey[]; children: React.ReactNode}> = ({move, intensity = 1, focus, children}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const base = camAt(move === 'director' ? 'still' : move, frame, durationInFrames, intensity);
	// focus moves (push-in on a layer, crash zoom) compose on top of the slow scene move
	const f = focus && focus.length ? focusAt(focus, frame) : null;
	const cam = f ? {x: base.x * f.scale + f.x, y: base.y * f.scale + f.y, scale: base.scale * f.scale} : base;
	return (
		<CamCtx.Provider value={cam}>
			<AbsoluteFill>{children}</AbsoluteFill>
		</CamCtx.Provider>
	);
};

/** A parallax layer inside <Camera>. */
export const Depth: React.FC<{z?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({z = 1, children, style}) => {
	const cam = useContext(CamCtx);
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill
			style={{
				translate: `${cam.x * z}px ${cam.y * z}px`,
				scale: String(1 + (cam.scale - 1) * z),
				transformOrigin: `${width / 2}px ${height * 0.42}px`,
				...style,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};
