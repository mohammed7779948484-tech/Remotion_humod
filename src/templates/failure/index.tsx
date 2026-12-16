import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {COLORS, ease, FONT_FAMILY, mix, RADIUS, SAFE} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, KineticText, ScreenText, Tag} from '../../primitives';
import schema from './schema';

/** HONEST FAILURE. Coral (#F87171) is used ONLY here and for failure moments. looks: glitch · calm. */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {look, reason, lesson, tag} = scene.props;
		const glitching = look === 'glitch' && frame < 14;
		const gx = glitching ? (random(`g${frame}`) - 0.5) * 40 : 0;
		const slice = glitching ? Math.floor(random(`s${frame}`) * 60) + 20 : 0;
		return (
			<AbsoluteFill>
				<AbsoluteFill style={{background: 'radial-gradient(60% 40% at 50% 40%, rgba(248,113,113,0.10), rgba(248,113,113,0) 70%)', opacity: ease(frame, 0, 10)}} />
				<Depth z={0.9}>
					<div style={{position: 'absolute', top: SAFE.text.top + 40, left: SAFE.text.left, translate: `${gx}px 0px`, clipPath: glitching ? `inset(${slice}% 0 ${100 - slice - 18}% 0)` : undefined, filter: glitching ? 'hue-rotate(-20deg) saturate(1.6)' : undefined}}>
						<ScreenText value={{...scene.screen, motion: scene.screen.motion ?? 'slam'}} surface="bubble" failAccent startFrame={look === 'glitch' ? 10 : 2} />
					</div>
					{glitching ? <AbsoluteFill style={{background: `repeating-linear-gradient(0deg, rgba(248,113,113,0.06) 0 3px, transparent 3px 9px)`}} /> : null}
				</Depth>
				<Depth z={1.05}>
					<div dir="rtl" style={{position: 'absolute', top: 640, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, fontFamily: FONT_FAMILY}}>
						<Tag tone="fail">{tag}</Tag>
						<div data-qa-text="fail-reason" style={{padding: '26px 36px', borderRadius: RADIUS.lg, background: COLORS.surface, border: '2px solid rgba(248,113,113,0.35)', opacity: ease(frame, 18, 8), translate: `0px ${mix(ease(frame, 18, 12), 40, 0)}px`, textAlign: 'center'}}>
							<KineticText text={reason} style="rise" stagger={2} startFrame={20} fontSize={52} fontWeight={800} color={COLORS.text} />
						</div>
						{lesson ? (
							<div data-qa-text="fail-lesson" style={{textAlign: 'center'}}>
								<KineticText text={lesson} style="blur" stagger={2} startFrame={40} fontSize={40} fontWeight={600} color={COLORS.textMuted} />
							</div>
						) : null}
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'shake-in', previewFrame: 70},
);
