import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, FONT_FAMILY, mix, RADIUS, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, ScreenText} from '../../primitives';
import schema from './schema';

/** STAT / COUNTER. looks: counter · bar (before vs after) · ring (percent). */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {look, value, from, unit, label, compare, decimals} = scene.props;
		const p = ease(frame, 8, 34, EASE.expoOut);
		const v = mix(p, from, value);
		const shown = v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
		const land = springAt(frame, fps, 'bouncy', 40);
		const num = (
			<div style={{fontSize: look === 'counter' ? 300 : 190, fontWeight: 900, lineHeight: 1, color: COLORS.accent, fontVariantNumeric: 'tabular-nums', direction: 'ltr', scale: String(mix(land, 1.2, 1)), textShadow: '0 0 60px rgba(45,212,191,0.35)'}}>{shown}</div>
		);
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} maxLines={1} minSize={72} motion="mask" />
					</div>
				</Depth>
				<Depth z={1.1}>
					<div dir="rtl" style={{position: 'absolute', top: 600, left: SAFE.text.left, width: SAFE.text.right - SAFE.text.left, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, fontFamily: FONT_FAMILY}}>
						{look === 'ring' ? (
							<div data-qa-text="stat" style={{position: 'relative', width: 520, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<svg width={520} height={520} style={{position: 'absolute', inset: 0, rotate: '-90deg'}}>
									<circle cx={260} cy={260} r={225} fill="none" stroke={COLORS.surfaceRaised} strokeWidth={34} />
									<circle cx={260} cy={260} r={225} fill="none" stroke={COLORS.accent} strokeWidth={34} strokeLinecap="round" strokeDasharray={2 * Math.PI * 225} strokeDashoffset={2 * Math.PI * 225 * (1 - Math.min(1, Math.max(0, v / 100)))} />
								</svg>
								<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
									<div style={{fontSize: 170, fontWeight: 900, color: COLORS.text, direction: 'ltr', lineHeight: 1}}>{shown}%</div>
									{unit ? <div style={{fontSize: 44, fontWeight: 800, color: COLORS.textMuted}}>{unit}</div> : null}
								</div>
							</div>
						) : (
							<div data-qa-text="stat" style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
								{num}
								<div style={{fontSize: 60, fontWeight: 900, color: COLORS.text}}>{unit}</div>
							</div>
						)}
						{label ? <div data-qa-text="stat-label" style={{fontSize: 40, fontWeight: 600, color: COLORS.textMuted, opacity: ease(frame, 30, 10)}}>{label}</div> : null}
						{look === 'bar' && compare ? (
							<div data-qa-text="stat-bars" style={{width: 760, display: 'flex', flexDirection: 'column', gap: 18, marginTop: 12}}>
								{[
									{l: compare.label, t: compare.unitLabel ?? String(compare.value), w: 1, c: 'rgba(159,176,198,0.55)', at: 10},
									{l: unit, t: `${value} ${unit}`, w: Math.max(0.025, value / Math.max(1, compare.value)), c: COLORS.accent, at: 30},
								].map((bar, i) => (
									<div key={i} style={{display: 'flex', alignItems: 'center', gap: 18}}>
										<span style={{width: 150, fontSize: 32, fontWeight: 800, color: COLORS.textMuted}}>{i === 0 ? bar.l : 'الحين'}</span>
										<div style={{flex: 1, height: 46, borderRadius: RADIUS.pill, background: COLORS.surfaceRaised, overflow: 'hidden'}}>
											<div style={{height: '100%', width: `${mix(ease(frame, bar.at, 22, EASE.out), 0, bar.w) * 100}%`, background: bar.c, borderRadius: RADIUS.pill}} />
										</div>
										<span style={{width: 150, fontSize: 30, fontWeight: 800, color: COLORS.text}}>{bar.t}</span>
									</div>
								))}
							</div>
						) : null}
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'shake-in', previewFrame: 75},
);
