
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «card-flip-reveal»: staggered Y flips; a light streak follows the angle; the back holds the result. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const n = props.cards.length;
	const W = Math.min(300, (900 - (n - 1) * 30) / n);
	return (
		<div dir="rtl" data-qa-box="card-flip" style={{position: 'absolute', left: 0, right: 0, top: y - 220, height: 440, fontFamily: FONT_FAMILY, perspective: 1600}}>
			{props.cards.map((c, i) => {
				const t = prog(f, 12 + i * 9, 30 + i * 9, EASE.inOut);
				const ang = t * 180;
				const back = ang > 90;
				const edge = 1 - Math.abs(Math.cos((ang * Math.PI) / 180));
				const x = 540 + ((n - 1) / 2 - i) * (W + 30) - W / 2;
				return (
					<div key={i} style={{position: 'absolute', left: x, top: 40, width: W, height: 360, borderRadius: RADIUS.lg, transform: `rotateY(${back ? ang - 180 : ang}deg)`, background: back ? COLORS.accent : COLORS.surfaceRaised, border: `2px solid ${COLORS.stroke}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: prog(f, 0, 6)}}>
						{back ? (
							<>
								<div style={{fontSize: 100, fontWeight: 900, color: '#0B1728'}}>{c.back}</div>
								<div style={{fontSize: 36, fontWeight: 700, color: '#0B1728'}}>{c.sub}</div>
							</>
						) : (
							<div style={{fontSize: 56, fontWeight: 900, color: COLORS.text}}>{c.front}</div>
						)}
						<div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, transparent ${lerp(-20, 120, t) - 15}%, rgba(255,255,255,${0.6 * edge}) ${lerp(-20, 120, t)}%, transparent ${lerp(-20, 120, t) + 15}%)`}} />
					</div>
				);
			})}
		</div>
	);
});
