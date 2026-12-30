import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate, useScene} from '../../engine/kit';
import {Depth, glowShadow, KineticText, ScreenText} from '../../primitives';
import schema from './schema';

/** LIST / RANKING. Items are spread over the scene so they land with the voice. looks: stack · countdown. */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {durationInFrames} = useScene();
		const {look, items, highlight} = scene.props;
		const step = Math.max(10, Math.min(Math.round(0.7 * fps), Math.floor((durationInFrames - 24) / items.length)));
		const at = (i: number) => 12 + i * step;
		if (look === 'countdown') {
			const order = items.map((_, i) => items.length - 1 - i);
			const current = Math.max(0, Math.min(order.length - 1, Math.floor((frame - 12) / step)));
			const idx = order[current];
			const it = items[idx];
			const s = springAt(frame, fps, 'snappy', at(current));
			const hot = highlight === idx;
			return (
				<AbsoluteFill>
					<Depth z={0.8}>
						<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
							<ScreenText value={scene.screen} maxLines={1} minSize={72} />
						</div>
					</Depth>
					<Depth z={1.15}>
						<div dir="rtl" data-qa-text="rank-item" key={idx} style={{position: 'absolute', top: 620, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT_FAMILY, scale: String(mix(s, 1.4, 1)), opacity: ease(frame, at(current), 4)}}>
							<div style={{fontSize: 260, fontWeight: 900, lineHeight: 1, color: hot ? COLORS.accent : COLORS.text, textShadow: hot ? '0 0 60px rgba(45,212,191,0.4)' : undefined}}>{idx + 1}</div>
							<div dir="auto" style={{fontSize: 84, fontWeight: 900, color: COLORS.text, unicodeBidi: 'isolate'}}>{it.text}</div>
							{it.note ? <div style={{fontSize: 40, fontWeight: 600, color: COLORS.textMuted}}>{it.note}</div> : null}
						</div>
					</Depth>
					<CuedHamoudi scene={scene} />
				</AbsoluteFill>
			);
		}
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} maxLines={1} minSize={72} />
					</div>
				</Depth>
				<Depth z={1.05}>
					<div dir="rtl" style={{position: 'absolute', top: 560, left: SAFE.text.left + 20, width: SAFE.rightRail.left - 20 - (SAFE.text.left + 20), display: 'flex', flexDirection: 'column', gap: 22}}>
						{items.map((it, i) => {
							const s = springAt(frame, fps, 'smooth', at(i));
							const hot = highlight === i;
							return (
								<div key={i} data-qa-text="rank-item" style={{display: 'flex', alignItems: 'center', gap: 24, padding: '22px 30px', borderRadius: RADIUS.md, background: COLORS.surface, border: `2px solid ${hot ? COLORS.accent : COLORS.stroke}`, fontFamily: FONT_FAMILY, translate: `${mix(s, -320, 0)}px 0px`, opacity: ease(frame, at(i), 6), boxShadow: hot ? glowShadow(frame, at(i) + 6) : undefined}}>
									<span style={{width: 76, height: 76, flexShrink: 0, borderRadius: 22, background: hot ? COLORS.accent : COLORS.surfaceRaised, color: hot ? COLORS.navy : COLORS.text, fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</span>
									<div style={{display: 'flex', flexDirection: 'column'}}>
										<KineticText text={it.text} style="rise" startFrame={at(i) + 2} stagger={2} fontSize={54} color={COLORS.text} />
										{it.note ? <span style={{fontSize: 34, fontWeight: 600, color: COLORS.textMuted, opacity: ease(frame, at(i) + 8, 8, EASE.out)}}>{it.note}</span> : null}
									</div>
								</div>
							);
						})}
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'rise', previewFrame: 85},
);
