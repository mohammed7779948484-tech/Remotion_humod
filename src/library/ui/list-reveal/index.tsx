import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «list-reveal»: items land one by one (scale + soft back), the container drifts up at a constant speed the whole time. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const h = props.items.length * 118 + (props.title ? 90 : 0);
	const drift = interpolate(f, [0, durationInFrames], [24, -24]);
	return (
		<div dir="rtl" data-qa-box="list-reveal" style={{position: 'absolute', left: 110, width: 860, top: PLACEMENT_Y[props.y] - h / 2, translate: `0 ${drift}px`, fontFamily: FONT_FAMILY}}>
			{props.title ? <div style={{fontSize: 46, fontWeight: 800, color: COLORS.textMuted, marginBottom: 26, opacity: springAt(f, fps, 'smooth')}}>{props.title}</div> : null}
			{props.items.map((it, i) => {
				const s = springAt(f, fps, 'bouncy', 6 + i * 10);
				const tick = interpolate(f, [12 + i * 10, 20 + i * 10], [0, 1], {...clamp, easing: EASE.out});
				const hi = props.highlight === i && f > 6 + props.items.length * 10 + 8;
				return (
					<div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, height: 96, marginBottom: 22, padding: '0 30px', borderRadius: RADIUS.lg, background: hi ? COLORS.accentSoft : COLORS.surface, border: `2px solid ${hi ? COLORS.accent : COLORS.stroke}`, scale: String(0.86 + s * 0.14), opacity: Math.min(1, s * 1.4), transformOrigin: '100% 50%'}}>
						<svg width={48} height={48} viewBox="0 0 48 48">
							<circle cx={24} cy={24} r={21} fill="none" stroke={COLORS.accent} strokeWidth={3} opacity={0.9} />
							<path d="M14 25 L21 32 L34 17" fill="none" stroke={COLORS.accent} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
						</svg>
						<span style={{fontSize: 48, fontWeight: 700, color: COLORS.text}}>{it}</span>
					</div>
				);
			})}
		</div>
	);
});
