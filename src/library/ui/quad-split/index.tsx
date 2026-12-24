import type React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «quad-split-parallel-scenes»: four parallel micro-scenes, key beats offset 3–6 frames. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const W = 1080 / 2;
	const H = 1920 / 2;
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY}}>
			{props.cells.map((c, i) => {
				const lf = f - [0, 3, 8, 5][i];
				const x = (i % 2) * W;
				const y = Math.floor(i / 2) * H;
				let body: React.ReactNode = null;
				if (c.kind === 'type') {
					const s = 'اكتب لي إيميل…';
					body = <div style={{fontSize: 44, color: COLORS.text, background: COLORS.surface, padding: '20px 26px', borderRadius: 18}}>{s.slice(0, Math.max(0, Math.floor(lf / 2)))}<span style={{color: COLORS.accent}}>|</span></div>;
				} else if (c.kind === 'push') {
					body = <div style={{width: 280, height: 280, borderRadius: 36, background: `linear-gradient(135deg, ${COLORS.accent}, #3B82F6)`, scale: String(lerp(0.7, 1.25, prog(lf, 0, 60, EASE.in)))}} />;
				} else if (c.kind === 'words') {
					const ws = ['Hello', '→', 'مرحبا'];
					body = <div style={{fontSize: 64, fontWeight: 900, color: COLORS.text, display: 'flex', gap: 18, direction: 'ltr'}}>{ws.map((w, j) => <span key={j} style={{opacity: prog(lf, 6 + j * 8, 12 + j * 8)}}>{w}</span>)}</div>;
				} else {
					body = <div style={{display: 'flex', gap: 22}}>{[0, 1, 2].map((j) => { const on = lf > 10 + j * 9; return <div key={j} style={{width: 110, height: 110, borderRadius: 55, background: on ? COLORS.accent : COLORS.surfaceRaised, scale: String(on && lf < 14 + j * 9 ? 0.85 : 1)}} />; })}</div>;
				}
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y, width: W, height: H, borderLeft: i % 2 ? `3px solid ${COLORS.bg}` : undefined, borderTop: i > 1 ? `3px solid ${COLORS.bg}` : undefined, background: ['#0F2238', '#12263E', '#132A45', '#0E2036'][i], display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40, overflow: 'hidden'}}>
						<div style={{fontSize: 60, fontWeight: 900, color: COLORS.accent}}>{c.title}</div>
						{body}
					</div>
				);
			})}
		</AbsoluteFill>
	);
});
