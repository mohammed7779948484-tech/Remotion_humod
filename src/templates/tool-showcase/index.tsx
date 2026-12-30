import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, glowShadow, KineticText, LightSweep, ScreenText} from '../../primitives';
import schema from './schema';

/** TOOL SHOWCASE. looks: card · spotlight. */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {look, name, tagline, icon, color, facts, price} = scene.props;
		const big = look === 'spotlight';
		const tile = springAt(frame, fps, 'bouncy', 4);
		const size = big ? 300 : 170;
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} maxLines={1} minSize={72} motion="mask" />
					</div>
				</Depth>
				<Depth z={1.1}>
					<div dir="rtl" data-qa-text="tool-card" style={{position: 'absolute', top: big ? 560 : 620, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', flexDirection: big ? 'column' : 'row', alignItems: 'center', gap: 36, padding: big ? 0 : 36, boxSizing: 'border-box', borderRadius: RADIUS.lg, background: big ? 'transparent' : COLORS.surface, border: big ? undefined : `2px solid ${COLORS.stroke}`, fontFamily: FONT_FAMILY, opacity: ease(frame, 2, 8)}}>
						<div style={{position: 'relative', width: size, height: size, flexShrink: 0, borderRadius: size * 0.26, background: `linear-gradient(140deg, ${color}, #0B1520)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: size * 0.36, direction: 'ltr', scale: String(mix(tile, 0.2, 1)), rotate: `${mix(tile, -18, 0)}deg`, boxShadow: glowShadow(frame, 10, '45,212,191', 0.15, 0.5, 50), overflow: 'hidden'}}>
							{icon}
							<LightSweep atFrame={18} strength={0.4} />
						</div>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: big ? 'center' : 'flex-start', gap: 8}}>
							<span dir="ltr" style={{fontSize: big ? 96 : 72, fontWeight: 900, color: COLORS.text, lineHeight: 1.1, unicodeBidi: 'isolate', opacity: ease(frame, 8, 8)}}>
								{name}
							</span>
							<KineticText text={tagline} style="rise" stagger={2} startFrame={12} fontSize={38} fontWeight={600} color={COLORS.textMuted} />
						</div>
					</div>
					<div dir="rtl" style={{position: 'absolute', top: big ? 1060 : 900, left: SAFE.text.left, width: SAFE.rightRail.left - 20 - SAFE.text.left, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18}}>
						{facts.map((f, i) => {
							const at = 26 + i * 10;
							const s = springAt(frame, fps, 'bouncy', at);
							return (
								<div key={i} data-qa-text="fact" style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 28px', borderRadius: RADIUS.pill, background: COLORS.surfaceRaised, border: `2px solid ${f.ok ? 'rgba(45,212,191,0.45)' : 'rgba(248,113,113,0.45)'}`, fontFamily: FONT_FAMILY, fontSize: 40, fontWeight: 800, color: COLORS.text, scale: String(mix(s, 0.4, 1)), opacity: ease(frame, at, 4)}}>
									<span style={{width: 44, height: 44, borderRadius: 99, background: f.ok ? COLORS.accent : COLORS.fail, color: COLORS.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30}}>{f.ok ? '✓' : '✗'}</span>
									{f.label}
								</div>
							);
						})}
					</div>
					{price ? (
						<div style={{position: 'absolute', top: big ? 1300 : 1140, left: SAFE.text.left, width: SAFE.rightRail.left - 20 - SAFE.text.left, display: 'flex', justifyContent: 'center'}}>
							<div data-qa-text="price" dir="rtl" style={{fontFamily: FONT_FAMILY, fontSize: 44, fontWeight: 900, color: COLORS.navy, background: COLORS.accent, padding: '10px 40px', borderRadius: RADIUS.pill, scale: String(mix(springAt(frame, fps, 'snappy', 26 + facts.length * 10), 0, 1))}}>
								{price}
							</div>
						</div>
					) : null}
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'push', previewFrame: 80},
);
