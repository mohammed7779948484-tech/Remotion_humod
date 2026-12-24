import type React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «aurora-bloom-bg-flip»: the background inversion is the accent; the copy swap leaves a gap. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const T = props.turn * durationInFrames;
	const drop = prog(f, T, T + 11, EASE.inOut);
	const rise = prog(f, 0, T, EASE.out);
	const out1 = prog(f, T - 8, T, EASE.linear);
	const in2 = prog(f, T + 14, T + 26, EASE.out);
	const bg = `rgb(${lerp(234, 8, drop)}, ${lerp(236, 12, drop)}, ${lerp(240, 20, drop)})`;
	const txt: React.CSSProperties = {position: 'absolute', left: 80, right: 80, top: 860, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: 78, fontWeight: 900, lineHeight: 1.3};
	return (
		<AbsoluteFill dir="rtl" style={{background: bg, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 120, top: lerp(1900, 1100, rise), width: 700, height: 700, borderRadius: '50%', background: '#8B5CF6', filter: 'blur(140px)', opacity: lerp(0.7, 0.25, drop), scale: String(lerp(1, 0.5, drop))}} />
			<div style={{position: 'absolute', left: 420, top: lerp(2000, 1250, rise), width: 640, height: 640, borderRadius: '50%', background: '#F59E0B', filter: 'blur(140px)', opacity: lerp(0.6, 0.22, drop), scale: String(lerp(1, 0.5, drop))}} />
			<div style={{...txt, color: '#1A2230', opacity: (1 - out1) * prog(f, 0, 10), filter: `blur(${out1 * 16}px)`}}>{props.before}</div>
			<div style={{...txt, color: '#FFFFFF', opacity: in2, filter: `blur(${(1 - in2) * 16}px)`}}>{props.after}</div>
		</AbsoluteFill>
	);
});
