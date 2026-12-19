import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const W = 880;
const H = 150;
const BTN = 104;

/**
 * Ported from video-shotcraft demos/interaction/glass-pill-dictation-typing (Apache-2.0): a fixed-width glass
 * pill lands from 1.25× with a short defocus, the caret leads, the text types at an even pace, and the warm
 * light inside (here brand teal, on navy) recedes as typing progresses, ending as a neutral frosted bar.
 * Changes: 9:16 size, brand colours, Arabic types WORD by word (letters stay joined), RTL layout.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const words = props.text.trim().split(/\s+/);
	const appear = interpolate(f, [0, 2], [0, 1], clamp);
	const land = interpolate(f, [0, 20], [0, 1], {...clamp, easing: EASE.snap});
	const s = 1.25 + (1 - 1.25) * land;
	const defocus = 6 * (1 - interpolate(f, [0, 14], [0, 1], {...clamp, easing: EASE.out}));
	const perWord = 6;
	const shown = Math.max(0, Math.min(words.length, Math.floor((f - 8) / perWord) + 1));
	const typedEnd = 8 + words.length * perWord;
	const caret = interpolate(f, [2, 4], [0, 1], clamp) * (1 - interpolate(f, [typedEnd + 4, typedEnd + 12], [0, 1], clamp)) * (Math.floor(f / 8) % 2 === 0 || f < typedEnd ? 1 : 0.2);
	const g = 1 - interpolate(f, [10, typedEnd + 8], [0, 1], {...clamp, easing: EASE.inOut});
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const rtl = props.dir === 'rtl';
	return (
		<div style={{position: 'absolute', left: (1080 - W) / 2, top: PLACEMENT_Y[props.y] - H / 2, width: W, height: H, opacity: appear * out}}>
			<div style={{position: 'absolute', left: W * 0.1, right: W * 0.1, top: H * 0.7, height: 160, background: `radial-gradient(ellipse 50% 40% at 50% 20%, rgba(45,212,191,${0.28 * g}) 0%, rgba(45,212,191,0) 72%)`}} />
			<div
				dir={props.dir}
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: H / 2,
					overflow: 'hidden',
					boxSizing: 'border-box',
					display: 'flex',
					alignItems: 'center',
					padding: rtl ? '0 54px 0 22px' : '0 22px 0 54px',
					scale: String(s),
					filter: defocus > 0.05 ? `blur(${defocus.toFixed(2)}px)` : undefined,
					background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.07) 55%, rgba(255,255,255,0.10) 100%)',
					backdropFilter: 'blur(22px) saturate(1.3)',
					border: '1.5px solid rgba(255,255,255,0.28)',
					boxShadow: `inset 0 2px 0 rgba(255,255,255,0.35), 0 ${10 - 6 * land}px ${20 - 10 * land}px rgba(2,8,16,0.25), 0 ${60 - 24 * land}px 70px -28px rgba(2,8,16,0.6), 0 0 ${60 * g}px rgba(45,212,191,${0.4 * g})`,
				}}
			>
				<div style={{position: 'absolute', inset: 0, opacity: g, background: `linear-gradient(${rtl ? 270 : 90}deg, rgba(45,212,191,0) 0%, rgba(45,212,191,0.16) 40%, rgba(45,212,191,0.5) 80%, rgba(124,245,228,0.8) 100%)`}} />
				<div data-qa-text="prompt-pill" style={{position: 'relative', fontFamily: FONT_FAMILY, fontSize: 50, fontWeight: 700, color: COLORS.text, whiteSpace: 'nowrap', overflow: 'hidden', flex: '0 1 auto'}}>
					{words.slice(0, shown).join(' ')}
				</div>
				<div style={{position: 'relative', width: 5, height: 60, margin: '0 6px', borderRadius: 3, flex: 'none', opacity: caret, background: g > 0.3 ? COLORS.accent : COLORS.text}} />
				<div
					style={{
						position: 'relative',
						marginInlineStart: 'auto',
						width: BTN,
						height: BTN,
						borderRadius: BTN / 2,
						flex: 'none',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						gap: 6,
						background: `rgba(45,212,191,${0.25 + 0.7 * (1 - g) * (f > typedEnd ? 1 : 0.3)})`,
						border: '1.5px solid rgba(255,255,255,0.35)',
					}}
				>
					{props.icon === 'mic' ? (
						[30, 16, 24, 13, 20].map((h, i) => <div key={i} style={{width: 6, borderRadius: 3, height: h + 3 * Math.sin(f * 0.5 + i * 1.7), background: COLORS.text}} />)
					) : (
						<svg width={44} height={44} viewBox="0 0 24 24" style={{rotate: rtl ? '180deg' : undefined}}>
							<path d="M4 12h13M12 5l7 7-7 7" fill="none" stroke={COLORS.navy} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					)}
				</div>
			</div>
		</div>
	);
});
