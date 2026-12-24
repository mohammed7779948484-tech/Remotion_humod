import type React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «glow-flyline-moves» (orb-flyline-relay): ambient orbs + arcs whose landing makes the orb resonate. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y0 = PLACEMENT_Y[props.y] - 420;
	const src = [540, 680];
	const n = props.to.length;
	const dst = props.to.map((_, i) => [n === 1 ? 540 : 160 + (i * 760) / (n - 1), 140]);
	return (
		<div dir="rtl" data-qa-box="flyline" style={{position: 'absolute', left: 0, width: 1080, top: y0, height: 840, fontFamily: FONT_FAMILY}}>
			{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 150 + i * 300, top: 260 + (i % 2) * 200, width: 320, height: 320, borderRadius: '50%', background: i % 2 ? '#3B82F6' : COLORS.accent, filter: 'blur(90px)', opacity: 0.18 + 0.08 * Math.sin(f / 18 + i)}} />)}
			<svg width={1080} height={840} style={{position: 'absolute', inset: 0}}>
				{dst.map(([x, y], i) => {
					const t = prog(f, 9 + i * 10, 27 + i * 10, EASE.inOut);
					const cx = (src[0] + x) / 2;
					const cy = Math.min(src[1], y) - 220;
					const u = 1 - t;
					const hx = u * u * src[0] + 2 * u * t * cx + t * t * x;
					const hy = u * u * src[1] + 2 * u * t * cy + t * t * y;
					return (
						<g key={i}>
							<path d={`M ${src[0]} ${src[1]} Q ${cx} ${cy} ${x} ${y}`} fill="none" stroke={COLORS.accent} strokeWidth={4} opacity={0.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
							{t > 0 && t < 1 ? <circle cx={hx} cy={hy} r={12} fill="#E6FFFA" style={{filter: 'drop-shadow(0 0 12px #2DD4BF)'}} /> : null}
						</g>
					);
				})}
			</svg>
			<Node x={src[0]} y={src[1]} label={props.from} pulse={0} on={1} />
			{dst.map(([x, y], i) => <Node key={i} x={x} y={y} label={props.to[i]} pulse={Math.exp(-Math.max(0, f - (27 + i * 10)) / 6) * (f >= 27 + i * 10 ? 1 : 0)} on={prog(f, 27 + i * 10, 30 + i * 10)} />)}
		</div>
	);
});
const Node: React.FC<{x: number; y: number; label: string; pulse: number; on: number}> = ({x, y, label, pulse, on}) => (
	<div style={{position: 'absolute', left: x - 90, top: y - 50, width: 180, height: 100, borderRadius: RADIUS.pill, background: COLORS.surfaceRaised, border: `3px solid ${on > 0.5 ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: COLORS.text, scale: String(1 + pulse * 0.18), boxShadow: `0 0 ${40 * pulse}px rgba(45,212,191,0.8)`}}>{label}</div>
);
