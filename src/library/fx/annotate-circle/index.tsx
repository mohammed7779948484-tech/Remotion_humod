import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {SPOTS} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** A marker annotation (recipe idea from video-shotcraft «scanline-annotate-focus» and «marker-underline-title»: fast, close, rough). */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const r = SPOTS[props.spot];
	const cx = r.x + r.w / 2;
	const cy = r.y + r.h / 2;
	const rx = Math.min(440, r.w * 0.55);
	const ry = Math.min(320, r.h * 0.55);
	const draw = interpolate(f, [0, 12], [0, 1], {...clamp, easing: EASE.out});
	const arrow = interpolate(f, [10, 18], [0, 1], {...clamp, easing: EASE.snap});
	const dir = {top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0]}[props.from];
	const ax = cx + dir[0] * (rx + 40);
	const ay = cy + dir[1] * (ry + 40);
	const tx = ax + dir[0] * 190;
	const ty = ay + dir[1] * 190;
	const hx = tx + (ax - tx) * arrow;
	const hy = ty + (ay - ty) * arrow;
	const note = springAt(f, fps, 'snappy', 16);
	// an ellipse that does not quite close (a hand draws it), slightly tilted
	const d = `M ${cx + rx} ${cy - 8} A ${rx} ${ry} -4 1 1 ${cx + rx * 0.92} ${cy - ry * 0.42}`;
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<defs>
					<filter id="ann-rough">
						<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={5} />
						<feDisplacementMap in="SourceGraphic" scale={6} />
					</filter>
				</defs>
				<path d={d} fill="none" stroke={COLORS.accent} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} filter="url(#ann-rough)" />
				{arrow > 0 ? (
					<g filter="url(#ann-rough)">
						<line x1={tx} y1={ty} x2={hx} y2={hy} stroke={COLORS.accent} strokeWidth={8} strokeLinecap="round" />
						<path d={`M ${hx - dir[1] * 26 - dir[0] * 30} ${hy - dir[0] * 26 - dir[1] * 30} L ${hx} ${hy} L ${hx + dir[1] * 26 - dir[0] * 30} ${hy + dir[0] * 26 - dir[1] * 30}`} fill="none" stroke={COLORS.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
					</g>
				) : null}
			</svg>
			{props.note ? (
				<div dir="rtl" style={{position: 'absolute', left: Math.max(60, Math.min(780, tx - 120)), top: ty + (dir[1] >= 0 ? 10 : -80), width: 240, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: 44, fontWeight: 900, color: COLORS.accent, rotate: '-4deg', opacity: note, scale: String(0.8 + note * 0.2)}}>
					{props.note}
				</div>
			) : null}
		</>
	);
});
