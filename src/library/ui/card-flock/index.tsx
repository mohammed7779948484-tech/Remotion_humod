
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {inQuad, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «card-flock-tumble»: edge-on tumble into a staircase, slow turn, suck-in, smoke ring, giant word. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const suck = inQuad(prog(f, 56, 66, EASE.linear));
	const ring = prog(f, 66, 90, EASE.out);
	const word = prog(f, 68, 80, EASE.out);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY, perspective: 1800}}>
			{props.pages.map((p, i) => {
				const t = prog(f, i * 5, 26 + i * 5, EASE.out);
				const sx = (i - 1) * 300;
				const sy = (1 - i) * 260;
				const turn = f * 0.6;
				return (
					<div key={i} style={{position: 'absolute', left: 540 - 220, top: 960 - 300, width: 440, height: 600, borderRadius: RADIUS.lg, background: `linear-gradient(160deg, #1F3A5F, #0F2A40)`, border: `2px solid ${COLORS.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: COLORS.text, transform: `translate3d(${lerp(sx * 3, sx, t) * (1 - suck)}px, ${lerp(sy - 900, sy, t) * (1 - suck)}px, ${lerp(-800, i * 80, t)}px) rotateY(${lerp(90, -20 + turn * 0.2, t)}deg) rotateZ(${lerp(40, -4 + i * 4, t)}deg) scale(${1 - suck * 0.9})`, opacity: 1 - prog(f, 64, 67)}}>{p}</div>
				);
			})}
			{ring > 0 && ring < 1 ? <div style={{position: 'absolute', left: 540, top: 960, width: 1400 * ring, height: 1400 * ring, translate: '-50% -50%', borderRadius: '50%', border: `${lerp(80, 10, ring)}px solid rgba(200,230,255,${0.5 * (1 - ring)})`, filter: 'blur(18px)'}} /> : null}
			<div style={{position: 'absolute', left: -200, right: -200, top: 820, textAlign: 'center', fontSize: 260, fontWeight: 900, color: COLORS.text, whiteSpace: 'nowrap', opacity: word, translate: `${lerp(500, 0, word)}px 0`, textShadow: '0 0 60px rgba(45,212,191,0.6)'}}>{props.slogan}</div>
		</AbsoluteFill>
	);
});
