
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {card, clamp01, lerp, ss} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «basic-3d-scene» (impress.js-style): the camera takes the inverse of each step's pose, then an overview. */
const POSES = [
	{x: 0, y: 0, z: 0, ry: 0, rz: 0, s: 1},
	{x: 900, y: -700, z: -600, ry: -35, rz: 8, s: 1},
	{x: -800, y: -1400, z: -1200, ry: 30, rz: -6, s: 1.1},
	{x: 200, y: -2300, z: -400, ry: -15, rz: 4, s: 0.95},
];
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const n = props.steps.length;
	const seg = durationInFrames / (n + 1);
	const k = Math.min(n, Math.floor(f / seg));
	const t = ss(clamp01((f - k * seg) / (seg * 0.45)));
	const pose = (i: number) => (i >= n ? {x: 0, y: -1100, z: -2600, ry: 0, rz: 0, s: 1} : POSES[i]);
	const a = pose(Math.max(0, k - 1));
	const b = pose(k);
	const c = k === 0 ? b : {x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), ry: lerp(a.ry, b.ry, t), rz: lerp(a.rz, b.rz, t), s: 1};
	return (
		<AbsoluteFill dir="rtl" style={{perspective: 1600, overflow: 'hidden', fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', left: 540, top: 960, transformStyle: 'preserve-3d', transform: `rotateZ(${-c.rz}deg) rotateY(${-c.ry}deg) translate3d(${-c.x}px, ${-c.y}px, ${-c.z}px)`}}>
				{props.steps.map((st, i) => {
					const p = POSES[i];
					const active = i === k;
					return (
						<div key={i} style={{...card({position: 'absolute', left: -380, top: -230, width: 760, height: 460, padding: 50, borderColor: active ? COLORS.accent : COLORS.stroke}), transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`, opacity: active || k >= n ? 1 : 0.45}}>
							<div style={{fontSize: 76, fontWeight: 900, color: COLORS.text}}>{st.title}</div>
							<div style={{fontSize: 44, color: COLORS.textMuted, marginTop: 20}}>{st.body}</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
});
