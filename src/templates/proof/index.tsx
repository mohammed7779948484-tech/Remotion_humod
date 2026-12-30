import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, ease, EASE, FONT_FAMILY, mix, RADIUS, SAFE, springAt, TYPE} from '../../brand';
import {CuedHamoudi, defineTemplate} from '../../engine/kit';
import {Depth, glowShadow, LightSweep, PHONE, PhoneFrame, resolveAsset, ScreenText, Tag} from '../../primitives';
import schema from './schema';

const Label: React.FC<{text: string; at: number}> = ({text, at}) => {
	const frame = useCurrentFrame();
	return (
		<div dir="rtl" data-qa-text="proof-label" style={{fontFamily: FONT_FAMILY, fontSize: TYPE.label.size, fontWeight: TYPE.label.weight, color: COLORS.textMuted, textAlign: 'center', opacity: ease(frame, at, 8)}}>
			{text}
		</div>
	);
};

const PROOF_W = PHONE.width * 0.78;

/**
 * PROOF: the real screenshot, about one second, inside a motion frame. looks: phone · face · stamp.
 * A placeholder is tagged «صورة تجريبية» on screen so it can never pass as real proof.
 */
const Proof = defineTemplate(
	schema,
	({scene}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const {look, image, label, placeholder} = scene.props;
		const s = springAt(frame, fps, 'smooth', 3);
		const src = resolveAsset(image);
		return (
			<AbsoluteFill>
				<Depth z={0.8}>
					<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
						<ScreenText value={scene.screen} startFrame={2} motion="marker" maxLines={1} />
					</div>
				</Depth>
				<Depth z={1.05}>
					{look === 'phone' ? (
						<div style={{position: 'absolute', top: 560, left: 330, width: PROOF_W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
							<div style={{width: PROOF_W, height: PHONE.height * 0.78, translate: `0px ${mix(s, 1100, 0)}px`, rotate: `${mix(s, 10, -3)}deg`}}>
								<div style={{transformOrigin: '0 0', scale: '0.78', position: 'relative'}}>
									<PhoneFrame screenBg="#000">
										<Img src={src} style={{position: 'absolute', top: -58, left: 0, width: '100%', height: 'calc(100% + 58px)', objectFit: 'cover', objectPosition: 'top'}} />
									</PhoneFrame>
									<div style={{position: 'absolute', inset: 0, borderRadius: PHONE.radius, overflow: 'hidden', pointerEvents: 'none'}}>
										<LightSweep atFrame={16} strength={0.3} duration={18} />
									</div>
								</div>
							</div>
							<Label text={label} at={14} />
						</div>
					) : look === 'stamp' ? (
						<div style={{position: 'absolute', top: 580, left: 300, width: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28}}>
							<div data-qa-box="proof-card" style={{position: 'relative', width: 500, height: 760, borderRadius: RADIUS.md, background: '#fff', padding: 14, boxSizing: 'border-box', translate: `0px ${mix(s, -900, 0)}px`, rotate: `${mix(s, -14, -3)}deg`, boxShadow: '0 40px 90px rgba(2,8,16,0.55)'}}>
								<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: RADIUS.sm, overflow: 'hidden'}}>
									<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
									<LightSweep atFrame={22} strength={0.35} />
								</div>
								<div
									style={{
										position: 'absolute',
										left: -46,
										bottom: 60,
										width: 190,
										height: 190,
										borderRadius: 999,
										border: `8px solid ${COLORS.accent}`,
										color: COLORS.accent,
										background: 'rgba(14,27,44,0.92)',
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										justifyContent: 'center',
										fontFamily: FONT_FAMILY,
										fontWeight: 900,
										fontSize: 44,
										lineHeight: 1.1,
										rotate: '-14deg',
										scale: String(mix(ease(frame, 20, 7, EASE.snap), 2.4, 1)),
										opacity: ease(frame, 20, 3),
										boxShadow: glowShadow(frame, 24),
									}}
								>
									<span>دليل</span>
									<span style={{fontSize: 52}}>✓</span>
								</div>
							</div>
							<Label text={label} at={26} />
						</div>
					) : (
						<div style={{position: 'absolute', top: 1170, left: SAFE.text.left, right: SAFE.text.left}}>
							<Label text={label} at={14} />
						</div>
					)}
				</Depth>
				<Depth z={1.3}>
					<div style={{position: 'absolute', top: look === 'face' ? 520 : look === 'phone' ? 508 : 528, left: 300, width: 560, display: 'flex', justifyContent: 'center', gap: 12}}>
						<Tag tone="accent">الدليل</Tag>
						{placeholder ? <Tag tone="fail">صورة تجريبية</Tag> : null}
					</div>
				</Depth>
				{look === 'face' ? (
					<CuedHamoudi scene={scene} size="hero" placement="center" top={600} screenImage={src} screenImageMix={ease(frame, 6, 10)} talk={false} action="idle" />
				) : (
					<CuedHamoudi scene={scene} />
				)}
			</AbsoluteFill>
		);
	},
	{camera: 'push', previewFrame: 45},
);
export default Proof;
