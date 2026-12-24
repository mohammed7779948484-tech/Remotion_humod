
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, lerp, prog, TONES} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «integration-hub-map»: nodes pop together, tubes connect together, pulses never stop. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const y = PLACEMENT_Y[props.y];
	const n = props.apps.length;
	const pop = springAt(f, fps, 'bouncy', 4);
	const link = prog(f, 14, 26);
	const R = 330;
	const pts = props.apps.map((_, i) => {
		const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
		return [540 + Math.cos(a) * R, 400 + Math.sin(a) * R];
	});
	return (
		<div data-qa-box="hub-map" style={{position: 'absolute', left: 0, right: 0, top: y - 400, height: 800, fontFamily: FONT_FAMILY}}>
			<svg width={1080} height={800} style={{position: 'absolute', inset: 0}}>
				{pts.map(([x, yy], i) => (
					<g key={i}>
						<line x1={x} y1={yy} x2={540} y2={400} stroke={TONES[i % TONES.length]} strokeWidth={10} strokeLinecap="round" opacity={0.35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - link} />
						{link >= 1 ? <circle cx={lerp(x, 540, ((f + i * 7) % 24) / 24)} cy={lerp(yy, 400, ((f + i * 7) % 24) / 24)} r={8} fill={TONES[i % TONES.length]} /> : null}
					</g>
				))}
			</svg>
			<div dir="auto" style={{...card({position: 'absolute', left: 540 - 150, top: 400 - 90, width: 300, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: COLORS.text, borderColor: COLORS.accent}), opacity: prog(f, 0, 6)}}>{props.hub}</div>
			{pts.map(([x, yy], i) => <div key={i} style={{position: 'absolute', left: x - 60, top: yy - 60, width: 120, height: 120, borderRadius: 30, background: COLORS.surfaceRaised, border: `3px solid ${TONES[i % TONES.length]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, scale: String(pop)}}>{props.apps[i]}</div>)}
		</div>
	);
});
