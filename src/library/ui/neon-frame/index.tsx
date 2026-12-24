
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «neon-frame-forerun» / «neon-frame-orbit-drop»: the frame leads, the content follows it into place. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const draw = prog(f, 0, 18, EASE.inOut);
	const lit = prog(f, 14, 26);
	const orbit = props.variant === 'orbit' ? lerp(-18, 6, prog(f, 0, 40, EASE.inOut)) : -8;
	const parts = [props.title, ...props.lines];
	return (
		<div dir="rtl" data-qa-box="neon-frame" style={{position: 'absolute', left: 110, width: 860, top: y - 380, height: 760, perspective: 1800, fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', inset: 0, transform: `rotateY(${orbit}deg) rotateX(6deg)`, transformStyle: 'preserve-3d'}}>
				<div style={{position: 'absolute', inset: 30, borderRadius: RADIUS.lg, background: `rgba(19,38,64,${0.3 + 0.7 * lit})`, filter: `brightness(${0.4 + 0.6 * lit})`}} />
				<svg width={860} height={760} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<rect x={30} y={30} width={800} height={700} rx={36} fill="none" stroke={COLORS.accent} strokeWidth={5} pathLength={1} strokeDasharray="0.5 0.5" strokeDashoffset={lerp(0.5, 0, draw)} style={{filter: 'drop-shadow(0 0 12px rgba(45,212,191,0.9))'}} />
				</svg>
				{parts.map((p, i) => {
					const t = props.variant === 'orbit' ? prog(f, 18, 32, EASE.snap) : prog(f, 16 + i * 4, 28 + i * 4, EASE.snap);
					return (
						<div key={i} style={{position: 'absolute', left: 80, right: 80, top: 90 + i * 140, height: i === 0 ? 110 : 100, borderRadius: RADIUS.md, background: i === 0 ? 'transparent' : COLORS.surfaceRaised, display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: i === 0 ? 60 : 40, fontWeight: i === 0 ? 900 : 600, color: COLORS.text, translate: `0 ${-(1 - t) * 120}px`, scale: String(lerp(1.12, 1, t)), opacity: t, boxShadow: `0 ${lerp(60, 8, t)}px ${lerp(60, 16, t)}px rgba(0,0,0,${0.35 * t})`}}>
							{p}
						</div>
					);
				})}
			</div>
		</div>
	);
});
