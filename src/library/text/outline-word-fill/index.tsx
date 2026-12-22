import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «outline-word-fill»: two landings, size first (the shrink), then material (the fill). The fill must be instant. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const shrink = interpolate(f, [0, 14], [3.2, 1], {...clamp, easing: EASE.snap});
	const ring = interpolate(f, [8, 30], [2.8, 1], {...clamp, easing: EASE.out});
	const lines = interpolate(f, [14, 34], [0, 1], {...clamp, easing: EASE.out});
	const FILL_AT = 36;
	const lit = f >= FILL_AT;
	const pre = interpolate(f, [24, FILL_AT], [0, 1], clamp);
	const stroke = lit ? 0 : 3 + pre * 1.5;
	return (
		<div dir="rtl" data-qa-text="outline-word-fill" style={{position: 'absolute', left: 0, right: 0, top: y - 320, height: 640, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_FAMILY}}>
			<svg width={1080} height={640} style={{position: 'absolute', left: 0, top: 0}}>
				<circle cx={540} cy={320} r={260 * ring} fill="none" stroke={COLORS.textMuted} strokeWidth={2} strokeDasharray="10 14" opacity={0.7} transform={`rotate(${f * 0.6} 540 320)`} />
				<line x1={0} y1={320} x2={260 * lines} y2={320} stroke={COLORS.textMuted} strokeWidth={2} strokeDasharray="8 10" opacity={0.6} />
				<line x1={1080} y1={320} x2={1080 - 260 * lines} y2={320} stroke={COLORS.textMuted} strokeWidth={2} strokeDasharray="8 10" opacity={0.6} />
			</svg>
			<span
				style={{
					position: 'relative',
					fontSize: props.size,
					fontWeight: lit ? 900 : 500,
					color: lit ? '#FFFFFF' : 'transparent',
					WebkitTextStroke: lit ? undefined : `${stroke}px rgba(230, 222, 210, ${0.7 + pre * 0.3})`,
					scale: String(shrink),
					textShadow: lit ? `0 0 ${interpolate(f, [FILL_AT, FILL_AT + 10], [40, 18], clamp)}px rgba(255,255,255,0.45)` : undefined,
				}}
			>
				{props.word}
			</span>
		</div>
	);
});
