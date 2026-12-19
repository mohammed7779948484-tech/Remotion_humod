import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = (n: number) => String(n).replace(/\d/g, (d) => AR[Number(d)]);

/**
 * Recipe from video-shotcraft «countdown-arc-scatter» (Apache-2.0): numbers hang tangentially on one arc, the
 * whole dial winds back 3° (anticipation) then springs 99° → 0° (damping 12, stiffness 60) and stops with one
 * needle-like overshoot; numbers fade by their angle (no mask) so they "turn into view"; the landed number lifts
 * while the others defocus in place. Arabic-Indic digits for the dial, the brand teal for the landed one.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cy = PLACEMENT_Y[props.y] + 520;
	const R = 640;
	const wind = interpolate(f, [0, 5], [0, 3], clamp);
	const sweep = spring({frame: f - 5, fps, config: {damping: 12, stiffness: 60}});
	const rot = f < 5 ? 99 + wind : interpolate(sweep, [0, 1], [102, 0]);
	const landed = interpolate(f, [30, 44], [0, 1], {...clamp, easing: EASE.out});
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const nums = Array.from({length: 9}, (_, i) => props.value + 6 - i).filter((n) => n >= 0);
	return (
		<div style={{position: 'absolute', inset: 0, fontFamily: FONT_FAMILY, fontWeight: 900, opacity: out}}>
			{nums.map((n, i) => {
				const ang = (i - nums.indexOf(props.value)) * 22 + rot;
				const op = Math.max(0, Math.min(1, (70 - Math.abs(ang)) / 22));
				const isLand = n === props.value;
				const rad = (ang * Math.PI) / 180;
				const x = 540 + Math.sin(rad) * R;
				const y = cy - Math.cos(rad) * R;
				const fade = isLand ? 1 : 1 - landed;
				return (
					<div
						key={n}
						data-qa-text={isLand ? 'countdown' : undefined}
						style={{
							position: 'absolute',
							left: x,
							top: y - (isLand ? landed * 40 : 0),
							translate: '-50% -50%',
							rotate: `${ang}deg`,
							fontSize: isLand ? 150 + landed * 90 : 130,
							color: isLand ? COLORS.accent : COLORS.text,
							opacity: op * fade,
							filter: !isLand && landed > 0.05 ? `blur(${landed * 6}px)` : undefined,
							fontVariantNumeric: 'tabular-nums',
							textShadow: isLand ? `0 0 ${60 * landed}px rgba(45,212,191,0.35)` : undefined,
						}}
					>
						{ar(n)}
					</div>
				);
			})}
			{props.label ? (
				<div dir="rtl" data-qa-text="countdown-label" style={{position: 'absolute', left: 80, right: 80, top: cy - R + 150, textAlign: 'center', fontSize: 60, fontWeight: 800, color: COLORS.text, opacity: landed, translate: `0 ${(1 - landed) * 24}px`}}>
					{props.label}
				</div>
			) : null}
		</div>
	);
});
