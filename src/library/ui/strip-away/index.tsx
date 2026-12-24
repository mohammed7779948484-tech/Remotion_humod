
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «ui-strip-away-outro»: outer layers evaporate first, then the button takes the stage, then the mark. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const layers = [
		{x: 40, y: 260, w: 1000, h: 1400, d: 0},
		{x: 60, y: 300, w: 220, h: 1320, d: 1},
		{x: 800, y: 300, w: 220, h: 1320, d: 1},
		{x: 320, y: 320, w: 440, h: 120, d: 2},
		{x: 320, y: 480, w: 440, h: 700, d: 3},
	];
	const go = (d: number) => prog(f, 14 + d * 5, 24 + d * 5, EASE.in);
	const centre = prog(f, 40, 56, EASE.inOut);
	const fade = prog(f, 68, 78);
	const mark = prog(f, 74, 86, EASE.out);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY}}>
			{layers.map((l, i) => <div key={i} style={{position: 'absolute', left: l.x, top: l.y, width: l.w, height: l.h, borderRadius: RADIUS.md, background: i === 0 ? '#0E1C2E' : COLORS.surfaceRaised, border: `2px solid ${COLORS.stroke}`, opacity: 1 - go(l.d), scale: String(1 - go(l.d) * 0.05), filter: `blur(${go(l.d) * 8}px)`}} />)}
			<div style={{position: 'absolute', left: lerp(380, 540, centre), top: lerp(1290, 960, centre), translate: '-50% -50%', padding: '24px 60px', borderRadius: RADIUS.pill, background: COLORS.accent, color: '#0B1728', fontSize: lerp(46, 96, centre), fontWeight: 900, scale: String(f >= 8 && f < 12 ? 0.92 : 1), opacity: 1 - fade}}>{props.button}</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontSize: 140, fontWeight: 900, color: COLORS.text, opacity: mark, scale: String(lerp(0.9, 1, mark))}}>{props.name}</div>
		</AbsoluteFill>
	);
});
