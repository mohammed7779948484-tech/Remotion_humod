import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const POOL = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي0123456789#%&';
const rnd = (a: number, b: number) => {
	const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** Scramble probability over a phrase's life: the card's keyframes [1,0,0,0.1,0,0,1]; the last phrase ends at 0. */
const PROB = [1, 0, 0, 0.1, 0, 0, 1];
const probAt = (u: number, last: boolean) => {
	const k = PROB.map((v, i) => (last && i === PROB.length - 1 ? 0 : v));
	const x = Math.max(0, Math.min(0.9999, u)) * (k.length - 1);
	const i = Math.floor(x);
	return k[i] + (k[i + 1] - k[i]) * (x - i);
};

/** video-shotcraft «glitch-cycle»: scramble density is the grammar: dense = switching, thin = in that state. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = props.lines.length;
	const per = Math.max(Math.round(0.9 * fps), Math.floor(durationInFrames / n));
	const k = Math.min(n - 1, Math.floor(f / per));
	const last = k === n - 1;
	const u = last ? Math.min(1, (f - k * per) / per) : (f - k * per) / per;
	const p = probAt(last ? Math.min(u, 0.85) / 0.85 : u, last);
	const chars = [...props.lines[k]].map((c, i) => (c !== ' ' && rnd(i, Math.floor(f / 2)) < p ? POOL[Math.floor(rnd(i + 7, f) * POOL.length)] : c)).join('');
	const sw = f - k * per < 3 && k > 0;
	const prog = interpolate(f, [0, durationInFrames - 6], [0, 1], clamp);
	return (
		<div dir="rtl" data-qa-text="glitch-status" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.8, textAlign: 'center', fontFamily: FONT_FAMILY}}>
			<div style={{position: 'relative', fontSize: props.size, fontWeight: 800, color: last && u > 0.6 ? COLORS.accent : COLORS.text, translate: sw ? `${(rnd(f, 3) - 0.5) * 24}px 0` : undefined}}>
				{sw ? <span aria-hidden style={{position: 'absolute', inset: 0, color: '#FF4D6D', translate: '-5px 0', opacity: 0.7, mixBlendMode: 'screen'}}>{chars}</span> : null}
				{sw ? <span aria-hidden style={{position: 'absolute', inset: 0, color: '#4DD0FF', translate: '5px 0', opacity: 0.7, mixBlendMode: 'screen'}}>{chars}</span> : null}
				<span style={{position: 'relative'}}>{chars}</span>
			</div>
			<div style={{margin: '22px auto 0', width: 520, height: 8, borderRadius: 8, background: COLORS.surfaceRaised, overflow: 'hidden'}}>
				<div style={{width: `${prog * 100}%`, height: '100%', background: COLORS.accent, marginInlineStart: 'auto'}} />
			</div>
		</div>
	);
});
