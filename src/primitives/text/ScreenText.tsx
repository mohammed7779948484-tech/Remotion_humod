import {fitText} from '@remotion/layout-utils';
import React, {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, SAFE, SPACE, TYPE} from '../../tokens';
import {ArabicWordReveal, revealFrames} from './ArabicWordReveal';

export type ScreenTextValue = {kicker?: string; headline: string; accent?: string; sub?: string};

/**
 * The philosophy's screen rule, as one component: ONE idea in 3 layers, inside a card.
 *   kicker   small line above that links to the previous screen («أول خطوة»، «بعدين»)
 *   headline the big 2–4 words, one teal word
 *   sub      optional small line below (number, tool name, detail)
 * The headline size is fitted to the card width (never below TYPE.headline.min; QA catches overflow).
 * Elements carry data-qa-text so the QA probe can verify they stay inside the safe area.
 */
export const ScreenText: React.FC<{
	value: ScreenTextValue;
	startFrame?: number;
	/** 'card' = text in a navy card (default), 'bare' = no card (hook over an image). */
	variant?: 'card' | 'bare';
	width?: number;
	maxLines?: number;
	/** Smallest headline size before wrapping (default TYPE.headline.min). */
	minSize?: number;
	failAccent?: boolean;
	style?: React.CSSProperties;
}> = ({value, startFrame = 0, variant = 'card', width = SAFE.text.right - SAFE.text.left, maxLines = 2, minSize = TYPE.headline.min, failAccent, style}) => {
	const frame = useCurrentFrame();
	const pad = variant === 'card' ? SPACE.lg : 0;
	const inner = width - pad * 2;
	const headlineSize = useMemo(() => {
		const longestWord = value.headline.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '');
		const byWord = fitText({text: longestWord, withinWidth: inner * 0.98, fontFamily: FONT_FAMILY, fontWeight: TYPE.headline.weight}).fontSize;
		// prefer ONE line (no orphan words); wrap only when one line would go below minSize
		const oneLine = fitText({text: value.headline, withinWidth: inner * 0.96, fontFamily: FONT_FAMILY, fontWeight: TYPE.headline.weight}).fontSize;
		if (oneLine >= minSize || maxLines === 1) return Math.max(minSize, Math.min(TYPE.headline.size, oneLine));
		const byLines = fitText({text: value.headline, withinWidth: inner * maxLines * 0.9, fontFamily: FONT_FAMILY, fontWeight: TYPE.headline.weight}).fontSize;
		return Math.max(minSize, Math.min(TYPE.headline.size, byWord, byLines));
	}, [value.headline, inner, maxLines, minSize]);

	const kickerAt = startFrame;
	const headlineAt = startFrame + (value.kicker ? 4 : 0);
	const subAt = headlineAt + revealFrames(value.headline) - 2;
	const cardIn = interpolate(frame - startFrame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

	return (
		<div
			dir="rtl"
			data-qa-text="screen-text"
			style={{
				width,
				boxSizing: 'border-box',
				padding: pad,
				borderRadius: RADIUS.lg,
				background: variant === 'card' ? COLORS.surface : 'transparent',
				border: variant === 'card' ? `2px solid ${COLORS.stroke}` : undefined,
				boxShadow: variant === 'card' ? '0 24px 60px rgba(2, 8, 16, 0.35)' : undefined,
				opacity: variant === 'card' ? cardIn : 1,
				scale: variant === 'card' ? String(interpolate(cardIn, [0, 1], [0.96, 1])) : undefined,
				fontFamily: FONT_FAMILY,
				textAlign: 'center',
				display: 'flex',
				flexDirection: 'column',
				gap: SPACE.sm,
				...style,
			}}
		>
			{value.kicker ? (
				<div data-qa-text="kicker" style={{color: COLORS.textMuted}}>
					<ArabicWordReveal text={value.kicker} startFrame={kickerAt} fontSize={TYPE.kicker.size} fontWeight={TYPE.kicker.weight} lineHeight={TYPE.kicker.lineHeight} color={COLORS.textMuted} />
				</div>
			) : null}
			<div data-qa-text="headline">
				<ArabicWordReveal text={value.headline} accent={value.accent} startFrame={headlineAt} fontSize={headlineSize} fontWeight={TYPE.headline.weight} lineHeight={TYPE.headline.lineHeight} failAccent={failAccent} />
			</div>
			{value.sub ? (
				<div data-qa-text="sub">
					<ArabicWordReveal text={value.sub} startFrame={subAt} fontSize={TYPE.sub.size} fontWeight={TYPE.sub.weight} lineHeight={TYPE.sub.lineHeight} color={COLORS.textMuted} />
				</div>
			) : null}
		</div>
	);
};
