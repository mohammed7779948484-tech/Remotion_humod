
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «segmented-thumb-hero»: the 8-frame thumb travel IS the story; the cursor causes it. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const y = PLACEMENT_Y[props.y];
	const inS = springAt(f, fps, 'gentle', 0);
	const press = 42;
	const slide = prog(f, press, press + 8, EASE.out);
	const pop = springAt(f, fps, 'bouncy', press + 8);
	const cur = prog(f, 18, press - 2, EASE.inOut);
	const W = 920;
	const seg = W / 2;
	const seg2 = (s: {icon: string; label: string}, on: number, side: number) => (
		<div style={{position: 'absolute', right: side * seg, width: seg, top: 0, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 64, fontWeight: 900, color: on > 0.5 ? COLORS.phoneInk : COLORS.textMuted}}>
			<span style={{scale: String(side === 1 ? 0.6 + 0.4 * pop : 1 - 0.3 * slide), display: 'inline-block'}}>{s.icon}</span>
			{s.label}
		</div>
	);
	return (
		<div dir="rtl" data-qa-box="segmented-toggle" style={{position: 'absolute', left: 80, width: W, top: y - 110 + (1 - inS) * 80, height: 220, fontFamily: FONT_FAMILY, opacity: inS}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 110, background: COLORS.surfaceRaised, border: `2px solid ${COLORS.stroke}`}} />
			<div style={{position: 'absolute', top: 14, bottom: 14, width: seg - 28, right: 14 + slide * seg, borderRadius: 100, background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}} />
			{seg2(props.a, 1 - slide, 0)}
			{seg2(props.b, slide, 1)}
			<svg width={70} height={90} style={{position: 'absolute', left: lerp(-300, seg / 2 - 10, cur), top: lerp(380, 120, cur), scale: String(f >= press && f < press + 4 ? 0.85 : 1), opacity: prog(f, 18, 24)}} viewBox="0 0 70 90">
				<path d="M5 5 L5 70 L22 55 L34 82 L46 76 L34 50 L58 50 Z" fill="#FFFFFF" stroke="#0B1728" strokeWidth={4} strokeLinejoin="round" />
			</svg>
		</div>
	);
});
