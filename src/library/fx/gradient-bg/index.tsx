
import {AbsoluteFill, useCurrentFrame} from 'remotion';

import {defineComponent} from '../../../engine/kit';

import {clamp01, lerp} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «gradient-transition»: parameter-by-parameter interpolation inside a type, cross-fade between types. */
const PAL = {brand: ['#0B1728', '#134E4A', '#1E3A8A'], warm: ['#1C1410', '#7C2D12', '#B45309'], night: ['#05070D', '#1E1B4B', '#312E81']} as const;
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const [a, b, c] = PAL[props.palette];
	const t = f / durationInFrames;
	const seg = Math.min(2, Math.floor(t * 3));
	const local = t * 3 - seg;
	const fade = clamp01((local - 0.8) / 0.2);
	const layer = (k: number) => {
		const ang = 120 + f * 0.8;
		if (k === 0) return `linear-gradient(${ang}deg, ${a} ${lerp(0, 20, local)}%, ${b} 55%, ${c} 100%)`;
		if (k === 1) return `radial-gradient(${lerp(60, 90, local)}% ${lerp(40, 60, local)}% at ${lerp(30, 70, local)}% ${lerp(30, 60, local)}%, ${b}, ${a} 70%)`;
		return `conic-gradient(from ${f * 1.2}deg at 50% ${lerp(40, 60, local)}%, ${a}, ${b}, ${c}, ${a})`;
	};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: layer(seg), opacity: 1 - (seg < 2 ? fade : 0)}} />
			{seg < 2 ? <AbsoluteFill style={{background: layer(seg + 1), opacity: fade}} /> : null}
			<AbsoluteFill style={{background: 'rgba(11,23,40,0.35)'}} />
		</AbsoluteFill>
	);
});
