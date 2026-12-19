import {Img, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {resolveAsset} from '../../../primitives';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// percent of the box width, the original's timing (wind-up 10→14, fling 14→26, bounce →38, hold →56, scrub →104)
const posAt = (f: number) => {
	if (f < 14) return interpolate(f, [10, 14], [8, 6.5], {...clamp, easing: EASE.inOut});
	if (f < 26) return interpolate(f, [14, 26], [6.5, 76], {...clamp, easing: EASE.out});
	if (f < 38) return interpolate(f, [26, 38], [76, 70], {...clamp, easing: EASE.inOut});
	if (f < 56) return 70;
	return interpolate(f, [56, 104], [70, 40], {...clamp, easing: EASE.inOut});
};

/**
 * Ported from video-shotcraft demos/data/before-after-slider-scrub (Apache-2.0): a believable "before" (slight
 * defocus, low saturation and contrast), the "after" revealed by the divider with clip-path, a wind-up before a
 * fast fling and a slow scrub (~1/5 of the speed: the contrast IS the rhythm), the handle squashing with speed.
 * Changes: real images instead of a fake dashboard, brand colours, Arabic labels, RTL-safe.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {x: bx, y: by, w, h} = props.box;
	const x = (posAt(f) / 100) * w;
	const speed = Math.abs(((posAt(f + 1) - posAt(f - 1)) / 200) * w);
	const squish = 1 + Math.min(speed / 110, 1) * 0.18;
	const appear = interpolate(f, [0, 8], [0, 1], {...clamp, easing: EASE.out});
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const tag = (label: string, side: 'l' | 'r', accent: boolean) => (
		<div data-qa-text="ba-label" style={{position: 'absolute', top: 24, [side === 'l' ? 'left' : 'right']: 24, padding: '8px 22px', borderRadius: 999, fontFamily: FONT_FAMILY, fontSize: 32, fontWeight: 800, background: accent ? COLORS.accent : 'rgba(255,255,255,0.88)', color: COLORS.navy}}>{label}</div>
	);
	return (
		<div data-qa-box="before-after" style={{position: 'absolute', left: bx, top: by, width: w, height: h, borderRadius: RADIUS.lg, overflow: 'hidden', opacity: appear * out, scale: String(0.96 + 0.04 * appear), boxShadow: '0 40px 80px -30px rgba(2,8,16,0.8)'}}>
			<div style={{position: 'absolute', inset: 0, filter: 'blur(1.6px) saturate(0.2) contrast(0.75) brightness(1.04)'}}>
				<Img src={resolveAsset(props.before)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</div>
			{tag(props.beforeLabel, 'r', false)}
			<div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${w - x}px 0 0)`}}>
				<Img src={resolveAsset(props.after)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				{tag(props.afterLabel, 'l', true)}
			</div>
			<div style={{position: 'absolute', left: x - 1, top: 0, width: 3, height: h, background: '#FFFFFF', boxShadow: '0 0 0 1px rgba(2,8,16,0.12), 0 0 22px rgba(2,8,16,0.3)', filter: speed > 4 ? `blur(${Math.min(8, speed / 14)}px)` : undefined}} />
			<div style={{position: 'absolute', left: x - 44, top: h / 2 - 44, width: 88, height: 88, borderRadius: 44, background: 'linear-gradient(180deg, #ffffff, #eef2f6)', boxShadow: '0 10px 30px rgba(2,8,16,0.4)', scale: `${squish} 1`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<svg width={40} height={22} viewBox="0 0 36 20">
					<path d="M11 3 L4 10 L11 17" fill="none" stroke={COLORS.navy} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
					<path d="M25 3 L32 10 L25 17" fill="none" stroke={COLORS.navy} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</div>
		</div>
	);
});
