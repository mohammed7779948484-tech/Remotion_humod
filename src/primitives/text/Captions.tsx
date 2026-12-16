import type {Caption, TikTokPage} from '@remotion/captions';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {fitText} from '@remotion/layout-utils';
import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTION_Y, COLORS, FONT_FAMILY, TYPE} from '../../tokens';

/**
 * Burned-in captions (off by default: the text cards already carry the words).
 * Adapted from the official Remotion Element "Word Highlight Captions": same page logic
 * (createTikTokStyleCaptions + fitText), changed to Cairo, RTL, teal active word, navy outline,
 * and a per-platform baseline so captions sit above each app's UI.
 */
const inRange = (t: number, a: number, b: number) => t >= a && t < b;

const CaptionPage: React.FC<{page: TikTokPage; timeMs: number; width: number}> = ({page, timeMs, width}) => {
	const fontSize = useMemo(
		() => Math.min(TYPE.caption.size, fitText({fontFamily: FONT_FAMILY, fontWeight: TYPE.caption.weight, text: page.text, withinWidth: width}).fontSize),
		[page.text, width],
	);
	const active = page.tokens.findIndex((t) => inRange(timeMs, t.fromMs, t.toMs));
	return (
		<div
			dir="rtl"
			data-qa-text="caption"
			style={{
				fontFamily: FONT_FAMILY,
				fontSize,
				fontWeight: TYPE.caption.weight,
				lineHeight: TYPE.caption.lineHeight,
				color: COLORS.text,
				textAlign: 'center',
				paintOrder: 'stroke fill',
				WebkitTextStroke: `${fontSize / 7}px ${COLORS.navy}`,
			}}
		>
			{page.tokens.map((t, i) => (
				<span key={`${t.fromMs}-${i}`} style={{color: i === active ? COLORS.accent : undefined, display: 'inline-block', whiteSpace: 'pre'}}>
					{t.text}
				</span>
			))}
		</div>
	);
};

export const Captions: React.FC<{captions: Caption[]; platform: keyof typeof CAPTION_Y; width?: number}> = ({captions, platform, width = 820}) => {
	const frame = useCurrentFrame();
	const {fps, width: W} = useVideoConfig();
	const pages = useMemo(() => createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: 900}).pages, [captions]);
	const timeMs = (frame / fps) * 1000;
	const page = pages.find((p) => inRange(timeMs, p.startMs, p.startMs + p.durationMs));
	if (!page) return null;
	return (
		<div style={{position: 'absolute', left: (W - width) / 2, width, top: CAPTION_Y[platform] - 180, height: 180, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
			<CaptionPage page={page} timeMs={timeMs} width={width} />
		</div>
	);
};
