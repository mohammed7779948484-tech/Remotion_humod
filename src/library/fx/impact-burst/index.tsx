import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Recipe from video-shotcraft «impact-feedback» (Apache-2.0): flash frame, radial speed lines that shoot out and thin, an expanding shock ring, deterministic sparks. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const c = props.tone === 'accent' ? COLORS.accent : props.tone === 'fail' ? COLORS.fail : '#FFFFFF';
	const k = props.size;
	const flash = interpolate(f, [0, 1, 4], [0.55, 0.35, 0], clamp);
	const ring = interpolate(f, [0, 14], [0, 1], {...clamp, easing: EASE.out});
	const lines = interpolate(f, [0, 10], [0, 1], {...clamp, easing: EASE.expoOut});
	return (
		<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${props.x}px ${props.y}px, rgba(255,255,255,${flash}) 0%, rgba(255,255,255,${flash * 0.3}) 35%, rgba(255,255,255,0) 70%)`}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 14}, (_, i) => {
					const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.12;
					const r0 = (60 + lines * 120) * k;
					const r1 = (110 + lines * (220 + (i % 3) * 60)) * k;
					return <line key={i} x1={props.x + Math.cos(a) * r0} y1={props.y + Math.sin(a) * r0} x2={props.x + Math.cos(a) * r1} y2={props.y + Math.sin(a) * r1} stroke={c} strokeWidth={(1 - lines) * 12 + 1} strokeLinecap="round" opacity={1 - lines * 0.8} />;
				})}
				<circle cx={props.x} cy={props.y} r={(40 + ring * 230) * k} fill="none" stroke={c} strokeWidth={(1 - ring) * 16 + 1} opacity={1 - ring} />
				{Array.from({length: 8}, (_, i) => {
					const a = i * 2.39996;
					const d = interpolate(f, [0, 18], [30, 200 + (i % 4) * 40], {...clamp, easing: EASE.out}) * k;
					return <circle key={i} cx={props.x + Math.cos(a) * d} cy={props.y + Math.sin(a) * d} r={interpolate(f, [0, 18], [8, 0], clamp)} fill={c} />;
				})}
			</svg>
		</div>
	);
});
