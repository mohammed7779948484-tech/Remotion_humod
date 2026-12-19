import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, SAFE, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const PUSH = Easing.bezier(0.25, 1, 0.5, 1);
const ZOOM = Easing.bezier(0.5, 0, 0.05, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/**
 * Recipe from video-shotcraft «lead-word-zoom-assemble» (Apache-2.0): two scale phases added into one curve
 * (push-in while holding, then the shrink back to its size) so there is no speed break; the shrink and the
 * slide share one ease so they read as ONE move. Arabic: whole words only (letters stay joined), RTL order.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const words = props.text.trim().split(/\s+/);
	const leadIdx = Math.max(0, props.lead ? words.findIndex((w) => w.replace(/[؟،!?.]/g, '') === props.lead!.replace(/[؟،!?.]/g, '')) : 0);
	const peak = 2.3 * 1.06;
	const scale = interpolate(f, [0, 12], [2.3, peak], {...clamp, easing: PUSH}) + interpolate(f, [12, 24], [0, 1 - peak], {...clamp, easing: ZOOM});
	const blur = interpolate(f, [0, 6], [10, 0], clamp);
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const y = PLACEMENT_Y[props.y];
	return (
		<div
			dir="rtl"
			data-qa-text="word-slam"
			style={{
				position: 'absolute',
				left: SAFE.text.left,
				right: 1080 - SAFE.text.right,
				top: y - props.size * 0.7,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: `0 ${props.size * 0.28}px`,
				fontFamily: FONT_FAMILY,
				fontWeight: 900,
				fontSize: props.size,
				lineHeight: 1.25,
				color: COLORS.text,
				opacity: out,
			}}
		>
			{words.map((w, i) => {
				if (i === leadIdx) {
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								scale: String(scale),
								filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
								color: props.accent ? COLORS.accent : COLORS.text,
								textShadow: props.accent ? '0 0 50px rgba(45,212,191,0.35)' : undefined,
								position: 'relative',
								zIndex: 2,
							}}
						>
							{w}
						</span>
					);
				}
				// the others assemble after the lead lands, nearest first
				const order = Math.abs(i - leadIdx);
				const s = springAt(f, fps, 'snappy', 20 + order * 3);
				return (
					<span key={i} style={{display: 'inline-block', opacity: s, translate: `0 ${(1 - s) * 40}px`, filter: s < 0.98 ? `blur(${(1 - s) * 6}px)` : undefined}}>
						{w}
					</span>
				);
			})}
		</div>
	);
});
