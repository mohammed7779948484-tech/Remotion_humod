import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Tag} from '../../primitives/overlays/Tag';
import {ScreenText} from '../../primitives/text/ScreenText';
import {PHONE, PhoneFrame} from '../../primitives/ui/PhoneFrame';
import {resolveAsset} from '../../primitives/ui/UiBlocks';
import {COLORS, FONT_FAMILY, SAFE, TYPE} from '../../tokens';
import {CuedHamoudi} from '../shared';
import type {ProofScene} from './schema';

const Label: React.FC<{text: string; at: number}> = ({text, at}) => {
	const frame = useCurrentFrame();
	return (
		<div dir="rtl" data-qa-text="proof-label" style={{fontFamily: FONT_FAMILY, fontSize: TYPE.label.size, fontWeight: TYPE.label.weight, color: COLORS.textMuted, textAlign: 'center', opacity: interpolate(frame, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
			{text}
		</div>
	);
};

const ProofPhone: React.FC<{src: string; scale: number; enterAt: number; tilt?: number}> = ({src, scale, enterAt, tilt = -3}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - enterAt, fps, config: {damping: 14, stiffness: 130}});
	return (
		<div style={{width: PHONE.width * scale, height: PHONE.height * scale, translate: `0px ${interpolate(s, [0, 1], [1100, 0])}px`, rotate: `${interpolate(s, [0, 1], [10, tilt])}deg`}}>
			<div style={{transformOrigin: '0 0', scale: String(scale)}}>
				<PhoneFrame screenBg="#000">
					<Img src={resolveAsset(src)} style={{position: 'absolute', top: -58, left: 0, width: '100%', height: `calc(100% + 58px)`, objectFit: 'cover', objectPosition: 'top'}} />
				</PhoneFrame>
			</div>
		</div>
	);
};

/**
 * PROOF: the real screenshot from Mohammed's phone, held ~1 s inside a motion frame.
 * phone = animated phone (optionally before/after); hamoudi-screen = inside Hamoudi's screen face.
 * A placeholder image is tagged «صورة تجريبية» on screen so it can never be mistaken for real proof.
 */
export const Proof: React.FC<{scene: ProofScene}> = ({scene}) => {
	const frame = useCurrentFrame();
	const {image, frame: mode, label, before, placeholder} = scene.props;
	const hasText = scene.screen.headline.trim().length > 0;
	return (
		<AbsoluteFill>
			{hasText ? (
				<div style={{position: 'absolute', top: SAFE.text.top, left: SAFE.text.left}}>
					<ScreenText value={scene.screen} startFrame={2} />
				</div>
			) : null}
			{mode === 'phone' ? (
				before ? (
					<div style={{position: 'absolute', top: 640, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
							<ProofPhone src={image} scale={0.66} enterAt={10} tilt={2} />
							<Label text={label} at={18} />
						</div>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 0.85}}>
							<ProofPhone src={before.image} scale={0.66} enterAt={4} tilt={-2} />
							<Label text={before.label} at={12} />
						</div>
					</div>
				) : (
					<div style={{position: 'absolute', top: 560, left: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
						<ProofPhone src={image} scale={0.78} enterAt={4} />
						<Label text={label} at={14} />
					</div>
				)
			) : (
				<div style={{position: 'absolute', top: 1270, left: SAFE.text.left, right: SAFE.text.left}}>
					<Label text={label} at={14} />
				</div>
			)}
			<div style={{position: 'absolute', top: mode === 'phone' ? 500 : 560, left: mode === 'phone' ? 330 : SAFE.text.left, width: mode === 'phone' ? PHONE.width * 0.78 : SAFE.text.right - SAFE.text.left, display: 'flex', justifyContent: 'center', gap: 12}}>
				<Tag tone="accent">الدليل</Tag>
				{placeholder ? <Tag tone="fail">صورة تجريبية</Tag> : null}
			</div>
			{mode === 'hamoudi-screen' ? (
				<CuedHamoudi
					scene={scene}
					size="hero"
					placement="center"
					top={620}
					screenImage={resolveAsset(image)}
					screenImageMix={interpolate(frame, [6, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
					talk={false}
					action="idle"
				/>
			) : (
				<CuedHamoudi scene={scene} />
			)}
		</AbsoluteFill>
	);
};
