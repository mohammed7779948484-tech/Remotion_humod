
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog, rnd, TONES} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «outro-group-photo-launch»: everyone flies in around the wordmark; crane settles; stage light and gold dust. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = props.items.length;
	const settle = prog(f, 0, 40, EASE.out);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY, translate: `0 ${lerp(-60, 0, settle)}px`}}>
			<div style={{position: 'absolute', left: 140, right: 140, top: 300, height: 1200, background: 'radial-gradient(closest-side, rgba(243,217,164,0.16), transparent)', opacity: prog(f, 20, 40)}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontSize: 140, fontWeight: 900, color: COLORS.text, opacity: prog(f, 0, 10)}}>{props.name}</div>
			{props.items.map((it, i) => {
				const a = (i / n) * Math.PI * 2 - Math.PI / 2;
				const tx = 540 + Math.cos(a) * 380;
				const ty = 960 + Math.sin(a) * 360;
				const fromX = 540 + Math.cos(a) * 1400;
				const fromY = 960 + Math.sin(a) * 1600;
				const s = springAt(f, fps, 'snappy', 4 + i * 2);
				return <div key={i} style={{position: 'absolute', left: lerp(fromX, tx, s) - 70, top: lerp(fromY, ty, s) - 70, width: 140, height: 140, borderRadius: 36, background: COLORS.surfaceRaised, border: `3px solid ${TONES[i % TONES.length]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, rotate: `${(1 - s) * 90}deg`}}>{it}</div>;
			})}
			{Array.from({length: 40}, (_, i) => <div key={i} style={{position: 'absolute', left: rnd(i) * 1080, top: ((rnd(i + 3) * 1920 + f * (2 + rnd(i + 5) * 3)) % 1920), width: 5, height: 5, borderRadius: 3, background: '#F3D9A4', opacity: 0.6 * prog(f, 20, 36)}} />)}
		</AbsoluteFill>
	);
});
