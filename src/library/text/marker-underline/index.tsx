import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, SAFE, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const bare = (w: string) => w.replace(/[؟،!?.«»]/g, '');

/**
 * video-shotcraft «marker-underline-title»: three rules from the card: fast (8–12 frames, slower reads as a loading
 * bar), close (hugging the baseline, farther reads as a divider), and with the writing direction (here it starts on
 * the right, as Arabic is written, and rises a little toward its end).
 */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const words = props.text.trim().split(/\s+/);
	const draw = interpolate(f, [12, 23], [0, 1], {...clamp, easing: EASE.out});
	return (
		<div dir="rtl" data-qa-text="marker-underline" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.7, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${props.size * 0.26}px`, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, lineHeight: 1.35, color: COLORS.text}}>
			{words.map((w, i) => {
				const s = springAt(f, fps, 'smooth', i * 2);
				const key = bare(w) === bare(props.word);
				return (
					<span key={i} style={{display: 'inline-block', position: 'relative', opacity: s, translate: `0 ${(1 - s) * 30}px`}}>
						{key ? (
							<svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{position: 'absolute', left: '-6%', width: '112%', bottom: '-0.02em', height: '0.32em', overflow: 'visible', zIndex: -1}}>
								<defs>
									<filter id={`rough-${i}`}>
										<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
										<feDisplacementMap in="SourceGraphic" scale={3.2} />
									</filter>
								</defs>
								<path d="M 100 12 C 70 13, 35 9, 0 6" fill="none" stroke={COLORS.accent} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} filter={`url(#rough-${i})`} opacity={0.92} />
							</svg>
						) : null}
						{w}
					</span>
				);
			})}
		</div>
	);
});
