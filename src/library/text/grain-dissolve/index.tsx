
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «grain-dissolve»: line → boiling grain + hatched selection → condensed glowing short mark. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const burst = prog(f, 12, 22, EASE.linear);
	const gather = prog(f, 26, 40, EASE.out);
	const jitter = (1 - prog(f, 40, 56, EASE.out)) * 10;
	const N = 160;
	return (
		<div dir="rtl" data-qa-text="grain-dissolve" style={{position: 'absolute', left: 40, width: 1000, top: 700, height: 520, fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontSize: 58, fontWeight: 800, color: COLORS.text, opacity: 1 - burst, filter: `blur(${burst * 6}px)`}}>{props.line}</div>
			{burst > 0 && gather < 1 ? (
				<>
					<div style={{position: 'absolute', left: lerp(30, 250, gather), right: lerp(30, 250, gather), top: lerp(180, 140, gather), bottom: lerp(260, 140, gather), border: `2px dashed ${COLORS.accent}`, backgroundImage: 'repeating-linear-gradient(45deg, rgba(45,212,191,0.12) 0 6px, transparent 6px 14px)'}} />
					<svg width={1000} height={520} style={{position: 'absolute', inset: 0}}>
						{Array.from({length: N}, (_, i) => {
							const sx = 60 + rnd(i) * 880;
							const sy = 220 + rnd(i + 5) * 80;
							const tx = 340 + rnd(i + 11) * 320;
							const ty = 200 + rnd(i + 13) * 120;
							return <rect key={i} x={lerp(sx, tx, gather) + Math.sin(f * 1.7 + i) * 8 * burst} y={lerp(sy, ty, gather) + Math.cos(f * 1.3 + i) * 8 * burst} width={4} height={4} fill={i % 3 ? COLORS.text : COLORS.accent} opacity={burst} />;
						})}
					</svg>
				</>
			) : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontSize: 150, fontWeight: 900, color: COLORS.accent, opacity: gather, translate: `${Math.sin(f * 2.1) * jitter}px ${Math.cos(f * 1.7) * jitter}px`, textShadow: `0 0 ${40 * gather}px rgba(45,212,191,0.7)`}}>{props.mark}</div>
		</div>
	);
});
