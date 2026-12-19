import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/**
 * Recipe from video-shotcraft «collab-cursor-moves» (Apache-2.0): the cursor arrives on a curved path (a real
 * hand never moves in a straight line), decelerates hard into the target, presses (scale 0.86) and releases
 * with a ripple; the name tag trails it. Frames: travel 0–20, click 22 (+9 per extra click).
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const t = interpolate(f, [0, 20], [0, 1], {...clamp, easing: EASE.expoOut});
	const sx = props.from === 'left' ? -120 : props.from === 'right' ? 1200 : props.x + 120;
	const sy = props.from === 'bottom' ? 2040 : props.y + 360;
	// quadratic bezier with a control point off the straight line
	const cx = (sx + props.x) / 2 + (props.from === 'bottom' ? 220 : 0);
	const cy = Math.min(sy, props.y) - 220;
	const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * props.x;
	const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * props.y;
	const clickAt = (i: number) => 22 + i * 9;
	let press = 1;
	for (let i = 0; i < props.clicks; i++) press = Math.min(press, interpolate(f, [clickAt(i), clickAt(i) + 2, clickAt(i) + 6], [1, 0.86, 1], clamp));
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: out}}>
			{Array.from({length: props.clicks}, (_, i) => {
				const r = interpolate(f, [clickAt(i), clickAt(i) + 16], [0, 1], {...clamp, easing: EASE.out});
				if (f < clickAt(i)) return null;
				return <div key={i} style={{position: 'absolute', left: props.x, top: props.y, width: 160, height: 160, marginLeft: -80, marginTop: -80, borderRadius: 999, border: `5px solid ${COLORS.accent}`, scale: String(0.25 + r), opacity: 1 - r}} />;
			})}
			<svg width={64} height={64} viewBox="0 0 24 24" style={{position: 'absolute', left: x - 6, top: y - 4, scale: String(press), transformOrigin: '6px 4px', filter: 'drop-shadow(0 6px 10px rgba(2,8,16,0.45))'}}>
				<path d="M5 3l14 8-6 1.6L10 19z" fill="#FFFFFF" stroke={COLORS.navy} strokeWidth={1.4} strokeLinejoin="round" />
			</svg>
			{props.label ? (
				<div dir="auto" data-qa-text="cursor-label" style={{position: 'absolute', left: x + 44, top: y + 46, padding: '8px 20px', borderRadius: 999, background: COLORS.accent, color: COLORS.navy, fontFamily: FONT_FAMILY, fontSize: 32, fontWeight: 800, whiteSpace: 'nowrap', opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>
					{props.label}
				</div>
			) : null}
		</div>
	);
});
