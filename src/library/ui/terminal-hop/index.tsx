
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {clamp01, lerp, prog, ss} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «terminal-3d»: three stations in space; a sine pull-back on every flight; type, then output lines. */
const POS = [
	{x: 0, y: 0, z: 0, r: 0},
	{x: 700, y: 500, z: -400, r: -14},
	{x: -500, y: 1100, z: -200, r: 12},
];
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const n = props.steps.length;
	const seg = durationInFrames / n;
	const k = Math.min(n - 1, Math.floor(f / seg));
	const local = f - k * seg;
	const fly = ss(clamp01(local / 16));
	const a = POS[Math.max(0, k - 1)];
	const b = POS[k];
	const cx = k === 0 ? b.x : lerp(a.x, b.x, fly);
	const cy = k === 0 ? b.y : lerp(a.y, b.y, fly);
	const cz = (k === 0 ? b.z : lerp(a.z, b.z, fly)) - (k === 0 ? 0 : Math.sin(fly * Math.PI) * 600);
	const cr = k === 0 ? b.r : lerp(a.r, b.r, fly);
	return (
		<AbsoluteFill style={{perspective: 1600, overflow: 'hidden', fontFamily: 'ui-monospace, Menlo, monospace'}}>
			<div style={{position: 'absolute', left: 540, top: 960, transformStyle: 'preserve-3d', transform: `rotateY(${-cr}deg) translate3d(${-cx}px, ${-cy}px, ${-cz}px)`}}>
				{props.steps.map((st, i) => {
					const p = POS[i];
					const l2 = f - i * seg - 14;
					const typed = Math.floor(clamp01(l2 / (st.cmd.length * 1.4)) * st.cmd.length);
					const outAt = st.cmd.length * 1.4 + 4;
					return (
						<div key={i} dir="ltr" style={{position: 'absolute', left: -420, top: -240, width: 840, height: 480, borderRadius: 20, background: '#0A1220', border: `2px solid ${i === k ? COLORS.accent : COLORS.stroke}`, transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px) rotateY(${p.r}deg)`, padding: '70px 36px 30px', boxSizing: 'border-box', fontSize: 40, color: COLORS.text, overflow: 'hidden', opacity: i <= k ? 1 : 0.4}}>
							<div style={{position: 'absolute', top: 22, left: 26, display: 'flex', gap: 12}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}</div>
							<div><span style={{color: COLORS.accent}}>$ </span>{st.cmd.slice(0, Math.max(0, typed))}</div>
							{st.out.map((o, j) => <div key={j} style={{marginTop: 12, color: COLORS.textMuted, opacity: prog(l2, outAt + j * 5, outAt + j * 5 + 6), translate: `${(1 - prog(l2, outAt + j * 5, outAt + j * 5 + 6)) * 30}px 0`}}>{o}</div>)}
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
});
