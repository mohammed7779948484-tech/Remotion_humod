
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «space-camera-moves» (exploded-view): explode along Z on a tilt, hold, recombine. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const n = props.layers.length;
	const open = prog(f, 4, 26, EASE.inOut) * (1 - prog(f, durationInFrames - 26, durationInFrames - 6, EASE.inOut));
	return (
		<div dir="rtl" data-qa-box="exploded-view" style={{position: 'absolute', left: 90, width: 900, top: 500, height: 920, perspective: 2200, fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${open * 52}deg) rotateZ(${open * -28}deg)`}}>
				{props.layers.map((l, i) => (
					<div key={i} style={{position: 'absolute', inset: i === 0 ? 0 : 60 + i * 30, borderRadius: RADIUS.lg, background: i === 0 ? '#0F2238' : `rgba(23,48,80,${0.75})`, border: `2px solid ${i === n - 1 ? COLORS.accent : COLORS.stroke}`, transform: `translateZ(${open * i * 150}px)`, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', padding: 26, fontSize: 38, fontWeight: 800, color: COLORS.text}}>
						<span style={{opacity: open, background: 'rgba(11,23,40,0.8)', padding: '6px 16px', borderRadius: 10}}>{l}</span>
					</div>
				))}
			</div>
		</div>
	);
});
