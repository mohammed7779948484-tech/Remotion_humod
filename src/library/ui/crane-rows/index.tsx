
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «crane-rise-reveal»: the camera rises and pulls back; rows flood in as the frame widens. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const n = props.rows.length;
	const k = Math.min(n - 1, props.focus);
	const H = 130;
	const t = prog(f, 6, 60, EASE.out);
	const zoom = lerp(2.4, 1, t);
	const cy = lerp(300 + k * H + H / 2, 300 + (n * H) / 2, t);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, transformOrigin: `540px ${cy}px`, transform: `translateY(${960 - cy}px) scale(${zoom})`}}>
				{props.rows.map((r, i) => {
					const d = Math.abs(i - k);
					const on = i === k ? 1 : prog(f, 10 + d * 5, 22 + d * 5, EASE.out);
					return (
						<div key={i} style={{position: 'absolute', left: 80, right: 80, top: 300 + i * H, height: H - 20, borderRadius: RADIUS.md, background: i === k ? COLORS.accentSoft : COLORS.surface, border: `2px solid ${i === k ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px', fontSize: 44, fontWeight: 700, color: COLORS.text, opacity: on, translate: `0 ${(1 - on) * (i < k ? -60 : 60)}px`}}>
							<span>{r.name}</span>
							<span style={{color: COLORS.accent, fontWeight: 900}}>{r.value}</span>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
});
