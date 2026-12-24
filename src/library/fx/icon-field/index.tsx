
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog, rnd, TONES} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «icon-field-colorize»: the grey field first, then the brand bands sweep it to colour in one go. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const C = 7;
	const R = 11;
	const S = 1080 / C;
	return (
		<AbsoluteFill style={{fontFamily: FONT_FAMILY}}>
			{Array.from({length: C * R}, (_, i) => {
				const cx = i % C;
				const cy = Math.floor(i / C);
				const t = prog(f, rnd(i) * 30, rnd(i) * 30 + 8);
				const colour = prog(f, 48 + cy * 1.2, 52 + cy * 1.2);
				return <div key={i} style={{position: 'absolute', left: cx * S + S / 2 - 50, top: 120 + cy * 160, width: 100, height: 100, borderRadius: 26, background: colour > 0.5 ? TONES[(cx + cy) % TONES.length] + '33' : 'rgba(159,176,198,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, filter: `grayscale(${1 - colour}) opacity(${0.35 + 0.65 * colour})`, scale: String(t), opacity: t}}>{props.icons[i % props.icons.length]}</div>;
			})}
			{[0, 1, 2].map((b) => {
				const y = lerp(-300, 2200, prog(f, 46 + b * 2, 62 + b * 2, EASE.linear));
				return <div key={b} style={{position: 'absolute', left: 0, right: 0, top: y, height: 90, background: TONES[b], opacity: 0.35, filter: 'blur(20px)'}} />;
			})}
			{props.label ? <div dir="rtl" style={{position: 'absolute', zIndex: 10, left: 80, right: 80, top: 860, padding: '30px 0', textAlign: 'center', borderRadius: RADIUS.lg, background: 'rgba(11,23,40,0.92)', border: `2px solid ${COLORS.accent}`, fontSize: 72, fontWeight: 900, color: COLORS.text, opacity: prog(f, 60, 70)}}>{props.label}</div> : null}
		</AbsoluteFill>
	);
});
