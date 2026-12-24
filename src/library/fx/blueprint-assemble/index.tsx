
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «scanline-assemble-flyin»: the scanline is the progress bar; each slot fills when the line reaches it. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const n = props.blocks.length;
	const H = 1080;
	const slot = (H - 40) / n;
	const lineY = prog(f, 6, 96, EASE.linear) * H;
	return (
		<div dir="rtl" data-qa-box="blueprint-assemble" style={{position: 'absolute', left: 90, width: 900, top: 420, height: H, fontFamily: FONT_FAMILY, backgroundImage: 'linear-gradient(rgba(59,130,246,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.12) 1px, transparent 1px)', backgroundSize: '60px 60px', opacity: prog(f, 0, 6)}}>
			{props.blocks.map((b, i) => {
				const top = 20 + i * slot;
				const at = 6 + ((top + slot / 2) / H) * 90;
				const t = prog(f, at, at + 9, EASE.snap);
				const dir = i % 2 ? 1 : -1;
				return (
					<div key={i} style={{position: 'absolute', left: 30, right: 30, top, height: slot - 24}}>
						<div style={{position: 'absolute', inset: 0, border: '2px dashed rgba(124,184,255,0.4)', borderRadius: RADIUS.md}} />
						<div style={{position: 'absolute', inset: 0, borderRadius: RADIUS.md, background: COLORS.surfaceRaised, border: `2px solid ${t >= 1 ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 44, fontWeight: 800, color: COLORS.text, translate: `${dir * 1100 * (1 - t)}px 0`, filter: t < 1 && t > 0 ? `blur(${(1 - t) * 10}px)` : undefined, opacity: t > 0 ? 1 : 0}}>{b}</div>
					</div>
				);
			})}
			<div style={{position: 'absolute', left: -20, right: -20, top: lineY, height: 4, background: '#7CB8FF', boxShadow: '0 0 30px 8px rgba(124,184,255,0.6)', opacity: f < 96 ? 1 : 0}} />
		</div>
	);
});
