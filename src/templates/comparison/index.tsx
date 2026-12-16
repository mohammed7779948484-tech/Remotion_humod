import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, glowShadow, ScreenText} from '../../primitives';
import schema from './schema';

const MarkCell: React.FC<{v: boolean | string; at: number}> = ({v, at}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = springAt(frame, fps, 'bouncy', at);
	const common: React.CSSProperties = {scale: String(mix(s, 0.2, 1)), opacity: ease(frame, at, 3)};
	if (typeof v === 'string') return <span style={{...common, fontSize: 34, fontWeight: 800, color: COLORS.text}}>{v}</span>;
	return <span style={{...common, width: 52, height: 52, borderRadius: 99, background: v ? COLORS.accent : 'rgba(248,113,113,0.85)', color: COLORS.navy, fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{v ? '✓' : '✗'}</span>;
};

/** COMPARISON. looks: table · versus. Column A is on the right (RTL reading order). */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {look, a, b, rows, winner} = scene.props;
		const rowAt = (i: number) => Math.round((0.6 + i * 0.45) * fps);
		const verdictAt = Math.round((0.8 + rows.length * 0.45) * fps);
		const head = (o: {name: string; note?: string}, win: boolean) => (
			<div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '18px 10px', borderRadius: RADIUS.md, background: win ? 'rgba(45,212,191,0.12)' : 'transparent', boxShadow: win ? glowShadow(frame, verdictAt) : undefined}}>
				<span dir="auto" style={{fontSize: look === 'versus' ? 72 : 46, fontWeight: 900, color: win && frame >= verdictAt ? COLORS.accent : COLORS.text, unicodeBidi: 'isolate'}}>{o.name}</span>
				{o.note ? <span style={{fontSize: 28, fontWeight: 600, color: COLORS.textMuted}}>{o.note}</span> : null}
			</div>
		);
		const vs = springAt(frame, fps, 'snappy', 4);
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} maxLines={1} minSize={72} motion="pop" />
					</div>
				</Depth>
				<Depth z={1.05}>
					<div dir="rtl" data-qa-text="comparison" style={{position: 'absolute', top: 580, left: SAFE.text.left + 40, width: SAFE.text.right - SAFE.text.left - 40, borderRadius: RADIUS.lg, background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, padding: 26, boxSizing: 'border-box', fontFamily: FONT_FAMILY, opacity: ease(frame, 2, 8), translate: `0px ${mix(springAt(frame, fps, 'smooth', 2), 80, 0)}px`}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14}}>
							<div style={{width: 220}} />
							{head(a, winner === 'a')}
							{look === 'versus' ? <span style={{fontSize: 56, fontWeight: 900, color: COLORS.accent, scale: String(mix(vs, 2.5, 1)), opacity: ease(frame, 4, 3)}}>VS</span> : null}
							{head(b, winner === 'b')}
						</div>
						{rows.map((r, i) => (
							<div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', borderTop: `2px solid ${COLORS.stroke}`, opacity: ease(frame, rowAt(i) - 4, 6)}}>
								<span style={{width: 220, fontSize: 36, fontWeight: 700, color: COLORS.textMuted}}>{r.label}</span>
								<div style={{flex: 1, display: 'flex', justifyContent: 'center'}}>
									<MarkCell v={r.a} at={rowAt(i)} />
								</div>
								{look === 'versus' ? <span style={{width: 56}} /> : null}
								<div style={{flex: 1, display: 'flex', justifyContent: 'center'}}>
									<MarkCell v={r.b} at={rowAt(i) + 4} />
								</div>
							</div>
						))}
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'drift', previewFrame: 85},
);
