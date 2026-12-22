import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const GAP = 520;

/** video-shotcraft «timeline-travel», RTL: the axis moves left→right so the next tick comes in from the left. Accelerate between ticks, short holds, a hard brake at the end. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = props.steps.length;
	const per = 0.75 * fps;
	let pos = 0;
	for (let i = 1; i < n; i++) pos += interpolate(f, [0.3 * fps + (i - 1) * per + 8, 0.3 * fps + i * per], [0, 1], {...clamp, easing: i === n - 1 ? EASE.snap : EASE.inOut});
	const push = interpolate(f, [0.3 * fps + (n - 1) * per, 0.3 * fps + (n - 1) * per + 14], [1, 1.12], {...clamp, easing: EASE.out});
	const y = PLACEMENT_Y[props.y];
	return (
		<div dir="rtl" data-qa-box="timeline-travel" style={{position: 'absolute', left: 0, right: 0, top: y - 260, height: 520, overflow: 'hidden', fontFamily: FONT_FAMILY, scale: String(push)}}>
			<div style={{position: 'absolute', top: 330, height: 4, left: -2000, right: -2000, background: COLORS.stroke}} />
			{props.steps.map((s, i) => {
				const x = 540 + (pos - i) * -GAP;
				const at = 0.3 * fps + i * per;
				const up = springAt(f, fps, 'bouncy', at);
				const near = Math.max(0, 1 - Math.abs(pos - i));
				return (
					<div key={i} style={{position: 'absolute', left: x - 200, width: 400, top: 0, height: 520}}>
						<div style={{position: 'absolute', left: 140, width: 120, top: 360, textAlign: 'center', fontSize: 40, fontWeight: 800, color: near > 0.5 ? COLORS.accent : COLORS.textMuted}}>{s.tick}</div>
						<div style={{position: 'absolute', left: 190, top: 318, width: 28, height: 28, borderRadius: 28, background: near > 0.5 ? COLORS.accent : COLORS.surfaceRaised, border: `3px solid ${COLORS.accent}`}} />
						<div style={{position: 'absolute', left: 0, width: 400, top: 60, height: 220, borderRadius: RADIUS.lg, background: COLORS.surface, border: `2px solid ${near > 0.5 ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, boxSizing: 'border-box', fontSize: 44, fontWeight: 800, color: COLORS.text, transformOrigin: '50% 100%', rotate: `x ${(1 - up) * 80}deg`, opacity: up}}>
							{s.label}
						</div>
					</div>
				);
			})}
		</div>
	);
});
