
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {SPOTS} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «radial-wave»: stagger by Euclidean distance, overshoot 1.5 then hold; the return pulse converges. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const r = SPOTS[props.spot];
	const C = 7;
	const R = 9;
	const ox = props.originX * (C - 1);
	const oy = props.originY * (R - 1);
	const maxD = Math.hypot(C, R);
	const back = durationInFrames * 0.55;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: C * R}, (_, i) => {
				const cx = i % C;
				const cy = Math.floor(i / C);
				const d = Math.hypot(cx - ox, cy - oy);
				const t = prog(f, d * 3, d * 3 + 10, EASE.linear);
				const s = t < 0.6 ? lerp(0, 1.5, t / 0.6) : lerp(1.5, 1, (t - 0.6) / 0.4);
				const pulse = Math.exp(-Math.abs(f - back - (maxD - d) * 2) / 3);
				return <circle key={i} cx={r.x + (cx + 0.5) * (r.w / C)} cy={r.y + (cy + 0.5) * (r.h / R)} r={9 * s + pulse * 6} fill={pulse > 0.3 ? '#7CB8FF' : COLORS.accent} opacity={0.35 + 0.5 * t + 0.15 * pulse} />;
			})}
		</svg>
	);
});
