import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import schema from './schema';

/** mulberry32: deterministic random (same frame → same pixels, as Remotion needs). */
const rand = (seed: number) => {
	let t = (seed + 0x6d2b79f5) | 0;
	t = Math.imul(t ^ (t >>> 15), t | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Recipe from video-shotcraft «flying-words» (Apache-2.0): projection s = P / (P − z) with z running past the
 * camera plane, golden-angle placement on a flattened ellipse that avoids the centre, life curve
 * opacity [0, 1, 0.5, 0.2, 0] (bright early, dimmed mid-flight so the foreground stays readable), outward
 * drift that grows as words get close, defocus when they reach the lens. Adapted to 1080×1920.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const P = 2400;
	const cx = 540;
	const cy = 860;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: FONT_FAMILY, fontWeight: 800}}>
			{props.words.map((w, i) => {
				const life = Math.round(durationInFrames * 0.62);
				const start = Math.round((i / props.words.length) * (durationInFrames - life));
				const u = (f - start) / life;
				if (u <= 0 || u >= 1) return null;
				const z = -3800 + u * 5400;
				const s = P / (P - Math.min(z, P - 60));
				const a = i * 2.39996 + rand(i * 7 + 1) * 0.8;
				const r = 260 + rand(i * 13 + 2) * 360;
				const drift = 0.5 + u * 1.35;
				const x = cx + Math.cos(a) * r * drift * s * 0.55;
				const y = cy + Math.sin(a) * r * 0.75 * drift * s * 0.55;
				const op = interpolate(u, [0, 0.25, 0.6, 0.85, 1], [0, 1, 0.5, 0.2, 0]) * props.intensity;
				const near = u > 0.86 ? (u - 0.86) * 60 : 0;
				const fog = u < 0.22 ? (0.22 - u) * 18 : 0;
				return (
					<div
						key={i}
						dir="auto"
						style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', fontSize: 54 * s, color: i % 5 === 2 ? COLORS.accent : COLORS.text, opacity: op, filter: near + fog > 0.2 ? `blur(${(near + fog).toFixed(1)}px)` : undefined, whiteSpace: 'nowrap'}}
					>
						{w}
					</div>
				);
			})}
		</div>
	);
});
