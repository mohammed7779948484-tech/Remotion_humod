
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {SPOTS} from '../../../schema/component';

import schema from './schema';


/** video-shotcraft «fui-hud-moves» (reticle-lock-on): flying corners, overshoot, a hard lock frame. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const r = props.box ?? SPOTS[props.spot];
	const s = springAt(f, fps, 'bouncy', 0);
	const lock = f >= 11 && f < 14;
	const L = 70;
	const corners = [
		[r.x, r.y, 1, 1, -400, -400],
		[r.x + r.w, r.y, -1, 1, 400, -400],
		[r.x, r.y + r.h, 1, -1, -400, 400],
		[r.x + r.w, r.y + r.h, -1, -1, 400, 400],
	];
	const col = lock ? '#FFFFFF' : COLORS.accent;
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{corners.map(([x, y, sx, sy, ox, oy], i) => (
					<path key={i} d={`M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`} transform={`translate(${ox * (1 - s)} ${oy * (1 - s)})`} fill="none" stroke={col} strokeWidth={lock ? 10 : 7} strokeLinecap="square" />
				))}
				{f >= 11 ? (
					<g stroke={COLORS.accent} strokeWidth={2} opacity={0.6}>
						<line x1={r.x + r.w / 2 - 40} y1={r.y + r.h / 2} x2={r.x + r.w / 2 + 40} y2={r.y + r.h / 2} />
						<line x1={r.x + r.w / 2} y1={r.y + r.h / 2 - 40} x2={r.x + r.w / 2} y2={r.y + r.h / 2 + 40} />
					</g>
				) : null}
			</svg>
			{props.label && f >= 12 ? <div dir="rtl" style={{position: 'absolute', left: r.x, top: r.y - 64, padding: '6px 18px', background: COLORS.accent, color: '#0B1728', fontFamily: FONT_FAMILY, fontSize: 34, fontWeight: 900, borderRadius: 6}}>{props.label}</div> : null}
		</>
	);
});
