
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {inQuad, prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «fracture»: rings from the centre gather the tiles; the exit accelerates away from the centre. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const G = 5;
	const W = 900 / G;
	const H = 800 / G;
	const out = props.explode ? inQuad(prog(f, durationInFrames - 16, durationInFrames, EASE.linear)) : 0;
	const lit = prog(f, 32, 40);
	return (
		<div dir="rtl" data-qa-box="fracture" style={{position: 'absolute', left: 90, width: 900, top: 560, height: 800, perspective: 1600, fontFamily: FONT_FAMILY}}>
			{Array.from({length: G * G}, (_, i) => {
				const cx = i % G;
				const cy = Math.floor(i / G);
				const ring = Math.max(Math.abs(cx - 2), Math.abs(cy - 2));
				const t = prog(f, 4 + ring * 6, 18 + ring * 6, EASE.out);
				const dx = (cx - 2) * 160;
				const dy = (cy - 2) * 160;
				const s = (1 - t) + out * 3;
				return (
					<div key={i} style={{position: 'absolute', left: cx * W, top: cy * H, width: W + 1, height: H + 1, overflow: 'hidden', transform: `translate3d(${dx * s}px, ${dy * s}px, ${-(1 - t) * 600 + out * 500}px) rotateX(${(rnd(i) - 0.5) * 140 * s}deg) rotateY(${(rnd(i + 7) - 0.5) * 140 * s}deg)`, opacity: t * (1 - out)}}>
						<div style={{position: 'absolute', left: -cx * W, top: -cy * H, width: 900, height: 800, background: `linear-gradient(135deg, #173050, #0F2A40 60%, ${COLORS.accentSoft})`}}>
							<div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontSize: 110, fontWeight: 900, color: lit > 0.5 ? COLORS.text : '#5B6B80'}}>{props.title}</div>
							<div style={{position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', fontSize: 46, fontWeight: 600, color: COLORS.accent, opacity: lit}}>{props.sub}</div>
						</div>
					</div>
				);
			})}
		</div>
	);
});
