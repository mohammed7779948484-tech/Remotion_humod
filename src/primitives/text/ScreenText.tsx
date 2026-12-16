import {fitText} from '@remotion/layout-utils';
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, ease, FONT_FAMILY, mix, RADIUS, SAFE, SPACE, springAt, TYPE, type KineticStyle} from '../../brand';
import {LightSweep} from '../fx/LightSweep';
import {kineticFrames, KineticText} from './KineticText';

export type ScreenTextValue = {kicker?: string; headline: string; accent?: string; sub?: string; motion?: KineticStyle};
export type ScreenTextSurface = 'card' | 'glass' | 'bare' | 'bubble';

/** Frames until the whole block (kicker → headline → sub) has landed. */
export const screenTextFrames = (v: ScreenTextValue, style: KineticStyle = 'rise') => (v.kicker ? 4 : 0) + kineticFrames(v.headline, v.motion ?? style) + (v.sub ? 8 : 0);

/**
 * The philosophy's screen rule as one component: ONE idea in 3 layers.
 *   kicker   small line above that links to the previous screen («أول خطوة»، «بعدين»)
 *   headline the big 2–4 words, one teal word, animated with a kinetic style
 *   sub      optional small line below (number, tool name, detail)
 * Surfaces: card (navy card, light sweep when it lands), glass (translucent), bubble (speech-bubble
 * tail), bare (no surface). Headline size: one line if it fits at ≥ minSize, else up to maxLines.
 * Containers carry data-qa-text so QA can check safe areas.
 */
export const ScreenText: React.FC<{
	value: ScreenTextValue;
	startFrame?: number;
	surface?: ScreenTextSurface;
	/** Kinetic style for the headline (the script's screen.motion wins). */
	motion?: KineticStyle;
	width?: number;
	maxLines?: number;
	minSize?: number;
	maxSize?: number;
	failAccent?: boolean;
	align?: 'center' | 'start';
	style?: React.CSSProperties;
}> = ({value, startFrame = 0, surface = 'card', motion = 'rise', width = SAFE.text.right - SAFE.text.left, maxLines = 2, minSize = TYPE.headline.min, maxSize = TYPE.headline.size, failAccent, align = 'center', style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const kStyle = value.motion ?? motion;
	const pad = surface === 'bare' ? 0 : SPACE.lg;
	const inner = width - pad * 2;
	const headlineSize = useMemo(() => {
		const longestWord = value.headline.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '');
		const byWord = fitText({text: longestWord, withinWidth: inner * 0.98, fontFamily: FONT_FAMILY, fontWeight: TYPE.headline.weight}).fontSize;
		const oneLine = fitText({text: value.headline, withinWidth: inner * 0.96, fontFamily: FONT_FAMILY, fontWeight: TYPE.headline.weight}).fontSize;
		if (oneLine >= minSize || maxLines === 1) return Math.max(minSize, Math.min(maxSize, oneLine));
		const byLines = fitText({text: value.headline, withinWidth: inner * maxLines * 0.9, fontFamily: FONT_FAMILY, fontWeight: TYPE.headline.weight}).fontSize;
		return Math.max(minSize, Math.min(maxSize, byWord, byLines));
	}, [value.headline, inner, maxLines, minSize, maxSize]);

	const headlineAt = startFrame + (value.kicker ? 4 : 0);
	const landed = headlineAt + kineticFrames(value.headline, kStyle);
	const subAt = landed - 4;
	const enter = springAt(frame, fps, 'smooth', startFrame);
	const surfaceStyle: React.CSSProperties =
		surface === 'card'
			? {background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, boxShadow: '0 24px 60px rgba(2, 8, 16, 0.35)'}
			: surface === 'glass'
				? {background: 'rgba(23, 48, 80, 0.55)', border: '2px solid rgba(159,176,198,0.22)', backdropFilter: 'blur(14px)', boxShadow: '0 20px 50px rgba(2, 8, 16, 0.3)'}
				: surface === 'bubble'
					? {background: COLORS.surface, border: `3px solid ${failAccent ? COLORS.fail : COLORS.accent}`, boxShadow: '0 20px 50px rgba(2, 8, 16, 0.35)'}
					: {};

	return (
		<div
			dir="rtl"
			data-qa-text="screen-text"
			style={{
				position: 'relative',
				width,
				boxSizing: 'border-box',
				padding: pad,
				borderRadius: RADIUS.lg,
				...surfaceStyle,
				opacity: surface === 'bare' ? 1 : ease(frame, startFrame, 6),
				translate: surface === 'bare' ? undefined : `0px ${mix(enter, 40, 0)}px`,
				scale: surface === 'bare' ? undefined : String(mix(enter, 0.94, 1)),
				fontFamily: FONT_FAMILY,
				textAlign: align === 'center' ? 'center' : 'start',
				display: 'flex',
				flexDirection: 'column',
				alignItems: align === 'center' ? 'center' : 'flex-start',
				gap: SPACE.sm,
				overflow: surface === 'bare' ? 'visible' : 'hidden',
				...style,
			}}
		>
			{value.kicker ? (
				<div data-qa-text="kicker">
					<KineticText text={value.kicker} style="blur" startFrame={startFrame} stagger={2} fontSize={TYPE.kicker.size} fontWeight={TYPE.kicker.weight} lineHeight={TYPE.kicker.lineHeight} color={COLORS.textMuted} glowAccent={false} />
				</div>
			) : null}
			<div data-qa-text="headline">
				<KineticText text={value.headline} accent={value.accent} style={kStyle} startFrame={headlineAt} fontSize={headlineSize} fontWeight={TYPE.headline.weight} lineHeight={TYPE.headline.lineHeight} failAccent={failAccent} />
			</div>
			{value.sub ? (
				<div data-qa-text="sub" style={{opacity: ease(frame, subAt, 8), translate: `0px ${mix(ease(frame, subAt, 10, EASE.out), 14, 0)}px`}}>
					<span style={{fontSize: TYPE.sub.size, fontWeight: TYPE.sub.weight, lineHeight: TYPE.sub.lineHeight, color: COLORS.textMuted}}>{value.sub}</span>
				</div>
			) : null}
			{surface === 'card' || surface === 'glass' ? <LightSweep atFrame={landed - 2} strength={0.16} /> : null}
		</div>
	);
};
