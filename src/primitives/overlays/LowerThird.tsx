import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS} from '../../tokens';

/**
 * Lower third: tool name + note («ChatGPT» · «مجاني · بدون بطاقة») or requester name.
 * Adapted from the official Remotion Element "Name Lower Third": same two bars revealed by a
 * crop with offset timing; mirrored for RTL (reveals from the right), Cairo, navy/teal tokens.
 */
export const LowerThird: React.FC<{title: string; note?: string; startFrame?: number; animateIn?: boolean; animateOut?: boolean; style?: React.CSSProperties}> = ({title, note, startFrame = 0, animateIn = true, animateOut = true, style}) => {
	const frame = useCurrentFrame() - startFrame;
	const {durationInFrames} = useVideoConfig();
	const end = durationInFrames - startFrame;
	const ease = [Easing.bezier(0.65, 0, 0.35, 1), Easing.linear, Easing.bezier(0.65, 0, 0.35, 1)];
	const crop = (delay: number) =>
		interpolate(frame, [delay, delay + 16, end - 18 - delay, end - 4 - delay], [animateIn ? 100 : 0, 0, 0, animateOut ? 100 : 0], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const bar: React.CSSProperties = {display: 'flex', alignItems: 'center', height: 62, padding: '0 26px', whiteSpace: 'nowrap', fontFamily: FONT_FAMILY, fontSize: 34, lineHeight: 1};
	return (
		<div dir="rtl" data-qa-text="lower-third" style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0, ...style}}>
			<div style={{...bar, background: COLORS.accent, color: COLORS.navy, fontWeight: 900, borderRadius: `${RADIUS.sm}px ${RADIUS.sm}px 0 ${RADIUS.sm}px`, clipPath: `inset(0 0 0 ${crop(0)}%)`}}>
				<span dir="auto" style={{unicodeBidi: 'isolate'}}>{title}</span>
			</div>
			{note ? (
				<div style={{...bar, background: COLORS.surfaceRaised, color: COLORS.text, fontWeight: 600, fontSize: 30, height: 54, borderRadius: `0 0 ${RADIUS.sm}px ${RADIUS.sm}px`, clipPath: `inset(0 0 0 ${crop(4)}%)`}}>{note}</div>
			) : null}
		</div>
	);
};
