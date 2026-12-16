import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, FONT_FAMILY, mix, SAFE, springAt} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, ScreenText} from '../../primitives';
import schema from './schema';

/**
 * Example custom shot. Shows the contract: schema.ts (defineTemplateSchema, kind 'custom', id x-…)
 * + index.tsx (defineTemplate). Uses only brand / engine / primitives. `npm run gen` registers it.
 */
export default defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const p = scene.props;
		const v = mix(ease(frame, 8, 34, EASE.expoOut), p.from, p.to);
		const land = springAt(frame, fps, 'bouncy', 40);
		return (
			<AbsoluteFill>
				<Depth z={0.85}>
					<div style={{position: 'absolute', top: SAFE.text.top + 40, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} motion="slam" />
					</div>
				</Depth>
				<Depth z={1.1}>
					<div dir="rtl" style={{position: 'absolute', top: 720, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', justifyContent: 'center'}}>
						<div data-qa-text="counter" style={{textAlign: 'center', fontFamily: FONT_FAMILY, color: COLORS.text}}>
							<div style={{fontSize: 280, fontWeight: 900, lineHeight: 1, color: COLORS.accent, fontVariantNumeric: 'tabular-nums', scale: String(mix(land, 1.25, 1)), textShadow: '0 0 60px rgba(45,212,191,0.35)'}}>{Math.round(v)}</div>
							<div style={{fontSize: 56, fontWeight: 800}}>{p.unit}</div>
							{p.caption ? <div style={{fontSize: 40, color: COLORS.textMuted, marginTop: 16, opacity: ease(frame, 44, 10)}}>{p.caption}</div> : null}
						</div>
					</div>
				</Depth>
				<CuedHamoudi scene={scene} />
			</AbsoluteFill>
		);
	},
	{camera: 'shake-in'},
);
