import type React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «orbit-ring-title-open»: upright billboard cards on an ellipse, depth only from sin θ. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const n = props.cards.length;
	const open = prog(f, 0, 24, EASE.out);
	const base = f * 0.012;
	const words = props.title.split(/\s+/);
	const items = props.cards.map((c, i) => {
		const a = base + (i / n) * Math.PI * 2;
		return {c, i, x: Math.cos(a) * 420 * open, y: Math.sin(a) * 400 * open, z: Math.sin(a)};
	}).sort((a, b) => a.z - b.z);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY}}>
			{items.filter((it) => it.z < 0).map(({c, i, x, y, z}) => <Card key={i} c={c} x={x} y={y} z={z} />)}
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', zIndex: 200, textShadow: '0 6px 30px rgba(11,23,40,0.95), 0 0 12px rgba(11,23,40,0.9)'}}>
				<div style={{fontSize: 100, fontWeight: 900, color: COLORS.text}}>
					{words.map((w, i) => {
						const t = prog(f, 10 + i * 5, 22 + i * 5, EASE.out);
						return <span key={i} style={{display: 'inline-block', marginLeft: 20, filter: `blur(${(1 - t) * 14}px)`, opacity: t, translate: `0 ${(t - 1) * 30}px`}}>{w}</span>;
					})}
				</div>
				<div style={{fontSize: 48, fontWeight: 700, color: COLORS.accent, opacity: prog(f, 26, 36)}}>{props.sub}</div>
			</div>
			{items.filter((it) => it.z >= 0).map(({c, i, x, y, z}) => <Card key={i} c={c} x={x} y={y} z={z} />)}
		</AbsoluteFill>
	);
});
const Card: React.FC<{c: string; x: number; y: number; z: number}> = ({c, x, y, z}) => (
	<div style={{position: 'absolute', left: 540 + x - 130, top: 950 + y - 75, width: 260, height: 150, borderRadius: RADIUS.md, background: '#132640', border: `2px solid ${COLORS.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, color: COLORS.text, scale: String(1 + z * 0.12), filter: `brightness(${0.6 + 0.4 * (z + 1) / 2}) blur(${z < 0 ? -z * 2 : 0}px)`, zIndex: Math.round(z * 40) + 50}}>{c}</div>
);
