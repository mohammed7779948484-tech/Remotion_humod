import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CW = 360;
const CH = 470;

/**
 * Recipe from video-shotcraft «card-stack» (Apache-2.0): two motions added into one transform, the entrance
 * (each card's own spring from below the frame, gaps shrinking: thud — thud — thud-thud) and the fan (ONE
 * shared spring with a slight overshoot, rotation around a pivot below the cards, like a wrist); every landing
 * presses the stack down 5 px; the stack tightens 2 % right before it fans. Order is fixed (no z jumps). RTL:
 * the first card ends on the right.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = props.cards.length;
	const starts = props.cards.map((_, i) => 2 + Math.round(i * (8 - i)));
	const lastLand = starts[n - 1] + 20;
	const fanAt = lastLand + 14;
	const fan = spring({frame: f - fanAt, fps, config: {damping: 20, stiffness: 95}});
	const tighten = 1 - 0.02 * Math.sin(Math.PI * interpolate(f, [fanAt - 10, fanAt], [0, 1], clamp));
	let press = 0;
	for (const s of starts) press += 5 * Math.sin(Math.PI * interpolate(f, [s + 6, s + 15], [0, 1], clamp));
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const cy = PLACEMENT_Y[props.y];
	return (
		<div style={{position: 'absolute', inset: 0, opacity: out}}>
			{props.cards.map((c, i) => {
				const s = spring({frame: f - starts[i], fps, config: {damping: 13, stiffness: 150}});
				const k = (n - 1) / 2 - i; // RTL: first card to the right
				const jitter = ((i * 37) % 7) - 3;
				const y = interpolate(s, [0, 1], [1100, 0]) + press;
				const rot = (1 - s) * (i % 2 ? 9 : -9) + jitter * 0.9 * (1 - fan) + k * 7 * fan;
				const tx = jitter * 3 * (1 - fan) + k * (n > 4 ? 150 : 178) * fan;
				const accent = c.tone === 'accent';
				return (
					<div
						key={i}
						dir="rtl"
						data-qa-box="card"
						style={{
							position: 'absolute',
							left: 540 - CW / 2,
							top: cy - CH / 2,
							width: CW,
							height: CH,
							translate: `${tx}px ${y}px`,
							rotate: `${rot}deg`,
							scale: String(tighten),
							transformOrigin: '50% 130%',
							zIndex: i,
							borderRadius: RADIUS.lg,
							background: accent ? `linear-gradient(160deg, ${COLORS.surfaceRaised}, #0F3A45)` : `linear-gradient(160deg, ${COLORS.surfaceRaised}, ${COLORS.surface})`,
							border: `2px solid ${accent ? COLORS.accent : COLORS.stroke}`,
							boxShadow: '0 30px 60px -20px rgba(2,8,16,0.7), inset 0 1px 0 rgba(255,255,255,0.08)',
							padding: 34,
							boxSizing: 'border-box',
							display: 'flex',
							flexDirection: 'column',
							justifyContent: 'flex-end',
							fontFamily: FONT_FAMILY,
						}}
					>
						<div data-qa-text="card-title" dir="auto" style={{fontSize: 52, fontWeight: 900, color: accent ? COLORS.accent : COLORS.text, lineHeight: 1.2}}>
							{c.title}
						</div>
						{c.body ? (
							<div data-qa-text="card-body" style={{fontSize: 36, fontWeight: 600, color: COLORS.textMuted, marginTop: 8}}>
								{c.body}
							</div>
						) : null}
					</div>
				);
			})}
		</div>
	);
});
