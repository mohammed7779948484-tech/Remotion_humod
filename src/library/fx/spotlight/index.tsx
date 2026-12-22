import {interpolate, useCurrentFrame} from 'remotion';
import {EASE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {SPOTS} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «spotlight-sweep-moves» (A: the light sweeps in, what it reaches comes alive). */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const r = SPOTS[props.spot];
	const cx = r.x + r.w / 2;
	const cy = r.y + r.h / 2;
	const sweep = interpolate(f, [0, 16], [0, 1], {...clamp, easing: EASE.out});
	const x = interpolate(sweep, [0, 1], [-200, cx]);
	const rad = Math.max(r.w, r.h) * 0.62;
	const open = interpolate(f, [durationInFrames - 10, durationInFrames], [0, 1], clamp);
	const a = props.dim * interpolate(f, [0, 8], [0, 1], clamp) * (1 - open);
	return <div style={{position: 'absolute', inset: 0, background: `radial-gradient(${rad}px ${rad * 0.85}px at ${x}px ${cy}px, rgba(4,10,20,0) 55%, rgba(4,10,20,${a}) 100%)`}} />;
});
