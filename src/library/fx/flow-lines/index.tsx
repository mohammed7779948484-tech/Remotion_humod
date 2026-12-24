
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «dataviz-landscape-open»: tributaries into a trunk; dashes flow; a slow low glide. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const glide = f / durationInFrames;
	const N = 14;
	const lines = Array.from({length: N}, (_, i) => {
		const sx = -100 + rnd(i) * 1280;
		const sy = i % 2 ? -100 : 2020;
		return {d: `M ${sx} ${sy} C ${sx} ${960}, ${540 + (rnd(i + 9) - 0.5) * 200} ${960 + (i % 2 ? -200 : 200)}, 540 960`, w: 1 + rnd(i + 3) * 3};
	});
	return (
		<AbsoluteFill style={{overflow: 'hidden', fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', inset: 0, transform: `perspective(1600px) rotateX(${lerp(48, 38, glide)}deg) scale(${lerp(1.2, 1.35, glide)}) translateY(${lerp(80, -60, glide)}px)`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					{lines.map((l, i) => <path key={i} d={l.d} fill="none" stroke={i % 3 ? '#3B82F6' : COLORS.accent} strokeWidth={l.w} opacity={0.55} strokeDasharray="22 18" strokeDashoffset={-f * (3 + (i % 4))} pathLength={undefined} />)}
					<line x1={540} y1={960} x2={540} y2={-200} stroke="#E6FFFA" strokeWidth={10} opacity={prog(f, 20, 40) * 0.9} style={{filter: 'drop-shadow(0 0 18px #2DD4BF)'}} />
				</svg>
				{props.tags.map((t, i) => <div key={i} style={{position: 'absolute', left: 140 + i * 280, top: 700 + (i % 2) * 400 - ((f * 2) % 300), padding: '6px 16px', border: `1px solid ${COLORS.accent}`, borderRadius: 6, color: COLORS.accent, fontSize: 30, fontFamily: 'monospace', opacity: 0.8, direction: 'ltr'}}>{t}</div>)}
			</div>
			{props.label ? <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 72, fontWeight: 900, color: COLORS.text, opacity: prog(f, 30, 44), filter: `blur(${(1 - prog(f, 30, 44)) * 10}px)`}}>{props.label}</div> : null}
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#0B1728 0%, rgba(11,23,40,0) 30%, rgba(11,23,40,0) 75%, #0B1728 100%)'}} />
		</AbsoluteFill>
	);
});
