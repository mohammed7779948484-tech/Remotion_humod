import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const R = 330;

/** Recipe from video-shotcraft «gauge-readout-moves» (Apache-2.0): ticks draw on, a needle sweep with one physical overshoot, the readout follows the needle (not a separate tween). */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cx = 540;
	const cy = PLACEMENT_Y[props.y] + 120;
	const ratio = Math.max(0, Math.min(1, props.value / props.max));
	const sweep = spring({frame: f - 12, fps, config: {damping: 11, stiffness: 70}});
	const needle = ratio * sweep;
	const ang = -180 + needle * 180;
	const ticks = interpolate(f, [0, 14], [0, 1], {...clamp, easing: EASE.out});
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const shown = Math.round(Math.max(0, Math.min(1.2, needle / Math.max(ratio, 1e-6))) * props.value);
	const arc = (from: number, to: number, r: number) => {
		const a = (d: number) => [cx + Math.cos((d * Math.PI) / 180) * r, cy + Math.sin((d * Math.PI) / 180) * r];
		const [x0, y0] = a(from);
		const [x1, y1] = a(to);
		return `M ${x0} ${y0} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1} ${y1}`;
	};
	return (
		<div style={{position: 'absolute', inset: 0, opacity: out}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={arc(-180, 0, R)} stroke={COLORS.surfaceRaised} strokeWidth={34} fill="none" strokeLinecap="round" />
				<path d={arc(-180, -180 + Math.max(0.5, needle * 180), R)} stroke={COLORS.accent} strokeWidth={34} fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 18px rgba(45,212,191,0.45))'}} />
				{Array.from({length: 21}, (_, i) => {
					const d = -180 + i * 9;
					const show = ticks * 21 > i ? 1 : 0;
					const r0 = R - 50;
					const r1 = R - (i % 5 === 0 ? 92 : 70);
					const rad = (d * Math.PI) / 180;
					return <line key={i} x1={cx + Math.cos(rad) * r0} y1={cy + Math.sin(rad) * r0} x2={cx + Math.cos(rad) * r1} y2={cy + Math.sin(rad) * r1} stroke={COLORS.textMuted} strokeWidth={i % 5 === 0 ? 5 : 3} opacity={show * 0.7} />;
				})}
				<g style={{transform: `rotate(${ang}deg)`, transformOrigin: `${cx}px ${cy}px`}}>
					<line x1={cx} y1={cy} x2={cx + R - 110} y2={cy} stroke={COLORS.text} strokeWidth={10} strokeLinecap="round" />
				</g>
				<circle cx={cx} cy={cy} r={22} fill={COLORS.text} />
			</svg>
			<div data-qa-text="gauge" style={{position: 'absolute', left: 0, right: 0, top: cy - 230, textAlign: 'center', fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 130, color: COLORS.text, fontVariantNumeric: 'tabular-nums'}}>
				<span dir="ltr">
					{shown}
					<span style={{fontSize: 70, color: COLORS.accent}}>{props.unit}</span>
				</span>
			</div>
			{props.label ? (
				<div dir="rtl" data-qa-text="gauge-label" style={{position: 'absolute', left: 80, right: 80, top: cy + 60, textAlign: 'center', fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 48, color: COLORS.textMuted, opacity: ticks}}>
					{props.label}
				</div>
			) : null}
		</div>
	);
});
