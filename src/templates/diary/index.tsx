import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, glowShadow, KineticText, LightSweep, ScreenText} from '../../primitives';
import schema from './schema';

/** DIARY / UPDATE. looks: log (typed lines) · levelup (Hamoudi's 4 s level-up + reveal). */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		
		const {look, entry, lines, stageLabel} = scene.props;
		if (look === 'levelup') {
			const reveal = Math.round(1.9 * fps);
			const s = springAt(frame, fps, 'bouncy', reveal);
			return (
				<AbsoluteFill>
					<Depth z={0.8}>
						<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
							<ScreenText value={scene.screen} motion="blur" maxLines={1} minSize={72} />
						</div>
					</Depth>
					<CuedHamoudi scene={scene} action="levelUp" size="hero" placement="center" top={560} actionFrame={4} />
					{stageLabel ? (
						<Depth z={1.3}>
							<div style={{position: 'absolute', top: 1140, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', justifyContent: 'center'}}>
								<div data-qa-text="stage-label" dir="rtl" style={{position: 'relative', overflow: 'hidden', padding: '18px 48px', borderRadius: RADIUS.pill, background: COLORS.accent, color: COLORS.navy, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 60, scale: String(mix(s, 0, 1)), boxShadow: glowShadow(frame, reveal, undefined, 0.3, 0.8, 70)}}>
									{stageLabel}
									<LightSweep atFrame={reveal + 10} strength={0.5} />
								</div>
							</div>
						</Depth>
					) : null}
				</AbsoluteFill>
			);
		}
		const lineAt = (i: number) => Math.round((0.5 + i * 0.6) * fps);
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} maxLines={1} minSize={72} motion="typewriter" />
					</div>
				</Depth>
				<Depth z={1.05}>
					<div dir="rtl" data-qa-text="diary" style={{position: 'absolute', top: 560, left: SAFE.text.left + 60, width: SAFE.text.right - SAFE.text.left - 60, padding: '30px 38px', boxSizing: 'border-box', borderRadius: RADIUS.lg, background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, fontFamily: FONT_FAMILY, opacity: ease(frame, 2, 8), translate: `0px ${mix(springAt(frame, fps, 'smooth', 2), 60, 0)}px`}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 800, color: COLORS.accent, marginBottom: 18}}>
							<span style={{width: 14, height: 14, borderRadius: 4, background: COLORS.accent}} />
							{entry}
						</div>
						{lines.map((l, i) => (
							<div key={i} style={{display: 'flex', gap: 16, alignItems: 'baseline', padding: '12px 0', borderTop: i ? `2px dashed ${COLORS.stroke}` : undefined, opacity: ease(frame, lineAt(i), 4)}}>
								<span style={{fontSize: 34, fontWeight: 900, color: COLORS.textMuted, direction: 'ltr'}}>{String(i + 1).padStart(2, '0')}</span>
								<KineticText text={l} style="typewriter" stagger={2} startFrame={lineAt(i)} fontSize={44} fontWeight={700} color={COLORS.text} />
							</div>
						))}
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'drift', previewFrame: 90},
);
