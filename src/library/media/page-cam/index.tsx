import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import schema from './schema';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const EASE = Easing.bezier(0.33, 0, 0.15, 1);

/**
 * Ported from Video Shotcraft's PageCam (template/src/aifl/live/PageCam.tsx, Apache-2.0): a 2.5D camera over a
 * screenshot. The magnification is the CSS `zoom` property, not scale() (Chromium rasterises a 3D layer at its
 * layout size, so scale() would blur the text); rotations pivot about the focal point so it stays centred.
 * Changes: the viewport is a 9:16 card or the whole frame (not 1920×1080), keys are timed in seconds, the depth
 * blur band follows the tilt, and the colours are the brand's.
 */
export default defineComponent(schema, ({props}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const card = props.frame === 'card';
	const vw = card ? 900 : 1080;
	const vh = card ? 880 : 1920;
	const H = props.pageHeight;
	const preset =
		props.preset === 'graze'
			? [
					{t: 0, cx: 540, cy: 320, zoom: 1.7, rotX: 62, rotY: 0, rotZ: -6},
					{t: 1.4, cx: 540, cy: H * 0.45, zoom: 1.5, rotX: 55, rotY: 0, rotZ: -3},
					{t: 2.8, cx: 540, cy: H * 0.62, zoom: 1.05, rotX: 0, rotY: 0, rotZ: 0},
				]
			: props.preset === 'steep'
				? [
						{t: 0, cx: 540, cy: 420, zoom: 0.9, rotX: 0, rotY: 60, rotZ: 0},
						{t: 2.2, cx: 540, cy: H * 0.5, zoom: 0.9, rotX: 0, rotY: 60, rotZ: 0},
						{t: 3, cx: 540, cy: H * 0.5, zoom: 1.05, rotX: 0, rotY: 0, rotZ: 0},
					]
				: null;
	const keys = [...(preset ?? props.keys)].sort((a, b) => a.t - b.t);
	let a = keys[0];
	let b = keys[keys.length - 1];
	for (let i = 0; i < keys.length - 1; i++) {
		if (frame >= keys[i].t * fps && frame <= keys[i + 1].t * fps) {
			a = keys[i];
			b = keys[i + 1];
			break;
		}
	}
	const t = a === b ? (frame >= b.t * fps ? 1 : 0) : interpolate(frame, [a.t * fps, b.t * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
	const cx = lerp(a.cx, b.cx, t);
	const cy = lerp(a.cy, b.cy, t);
	const zoom = lerp(a.zoom, b.zoom, t);
	const rotX = lerp(a.rotX, b.rotX, t);
	const rotY = lerp(a.rotY, b.rotY, t);
	const rotZ = lerp(a.rotZ, b.rotZ, t);
	const tilt = Math.min(1, Math.abs(rotX) / 30);
	const enter = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	const src = props.src.startsWith('http') ? props.src : staticFile(props.src);
	return (
		<AbsoluteFill>
			<div
				data-qa-box="page-cam"
				style={{
					position: 'absolute',
					left: (1080 - vw) / 2,
					top: card ? 640 : 0,
					width: vw,
					height: vh,
					overflow: 'hidden',
					borderRadius: card ? RADIUS.xl : 0,
					background: COLORS.surface,
					boxShadow: card ? '0 40px 90px rgba(0,0,0,0.45)' : undefined,
					border: card ? `2px solid ${COLORS.stroke}` : undefined,
					opacity: enter,
					translate: `0 ${(1 - enter) * 60}px`,
				}}
			>
				<div style={{position: 'absolute', inset: 0, perspective: `${1400 * zoom}px`, perspectiveOrigin: `${vw / 2}px ${vh / 2}px`}}>
					<div
						style={{
							position: 'absolute',
							width: props.pageWidth,
							height: props.pageHeight,
							zoom,
							transform: `translate(${vw / 2 / zoom - cx}px, ${vh / 2 / zoom - cy}px) rotateY(${rotY}deg) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
							transformOrigin: `${cx}px ${cy}px`,
							transformStyle: 'preserve-3d',
						}}
					>
						<Img src={src} style={{position: 'absolute', width: props.pageWidth, height: props.pageHeight, borderRadius: 18}} />
					</div>
				</div>
				{props.dof > 0 && tilt > 0.02 ? (
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 0,
							height: vh * 0.42,
							backdropFilter: `blur(${props.dof * tilt}px)`,
							WebkitBackdropFilter: `blur(${props.dof * tilt}px)`,
							maskImage: 'linear-gradient(to bottom, #000 0%, #000 40%, transparent 100%)',
							WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 40%, transparent 100%)',
							pointerEvents: 'none',
						}}
					/>
				) : null}
			</div>
		</AbsoluteFill>
	);
});
