import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {bareWord} from '../../schema/text';
import {COLORS, MOTION} from '../../tokens';

const hasLatin = (w: string) => /[A-Za-z0-9]/.test(w);

export type ArabicWordRevealProps = {
	text: string;
	/** One word drawn in teal. */
	accent?: string;
	/** Frame (inside the current Sequence) where the first word starts. */
	startFrame?: number;
	stagger?: number;
	fontSize: number;
	fontWeight?: number;
	color?: string;
	lineHeight?: number;
	/** Coral instead of teal for the accent (failure moments). */
	failAccent?: boolean;
	style?: React.CSSProperties;
};

/**
 * Arabic RTL text that animates WORD by word, never letter by letter: each word is one inline-block,
 * so the letters inside it stay connected (philosophy: «تحريك كلمة كلمة، مو حرف حرف»).
 * Words with Latin letters/digits are bidi-isolated so tool names and numbers keep their order.
 */
export const ArabicWordReveal: React.FC<ArabicWordRevealProps> = ({
	text,
	accent,
	startFrame = 0,
	stagger = MOTION.wordStagger,
	fontSize,
	fontWeight = 900,
	color = COLORS.text,
	lineHeight = 1.25,
	failAccent = false,
	style,
}) => {
	const frame = useCurrentFrame();
	const words = text.trim().split(/\s+/).filter(Boolean);
	const accentWord = accent ? bareWord(accent.trim()) : undefined;
	return (
		<span dir="rtl" style={{fontSize, fontWeight, lineHeight, color, ...style}}>
			{words.map((w, i) => {
				const f = frame - startFrame - i * stagger;
				const p = interpolate(f, [0, MOTION.wordIn], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: MOTION.easeOut});
				const isAccent = accentWord !== undefined && bareWord(w) === accentWord;
				return (
					<React.Fragment key={`${i}-${w}`}>
						<span
							dir={hasLatin(w) ? 'auto' : undefined}
							style={{
								display: 'inline-block',
								unicodeBidi: hasLatin(w) ? 'isolate' : undefined,
								opacity: p,
								translate: `0px ${interpolate(p, [0, 1], [0.32 * fontSize, 0])}px`,
								scale: String(interpolate(f, [0, MOTION.wordIn * 0.6, MOTION.wordIn], [0.9, 1.04, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)})),
								color: isAccent ? (failAccent ? COLORS.fail : COLORS.accent) : undefined,
							}}
						>
							{w}
						</span>
						{i < words.length - 1 ? ' ' : null}
					</React.Fragment>
				);
			})}
		</span>
	);
};

/** Frames until the last word of `text` has fully landed. */
export const revealFrames = (text: string, stagger: number = MOTION.wordStagger) =>
	Math.max(0, text.trim().split(/\s+/).filter(Boolean).length - 1) * stagger + MOTION.wordIn;
