import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BEAT, COLORS, EASE, ease, mix, MOTION, springAt, type KineticStyle} from '../../brand';
import {bareWord, screenWords} from '../../schema/text';

const hasLatin = (w: string) => /[A-Za-z0-9]/.test(w);
/** A Latin unit keeps its own order (isolated, LTR), but trailing punctuation («Gemini:») belongs to the RTL line. */
const LatinWord: React.FC<{w: string}> = ({w}) => {
	const m = /^(.*?)([:،؛,.!?؟…]+)$/.exec(w);
	if (!m || !m[1]) return <>{w}</>;
	return (
		<>
			<bdi dir="ltr">{m[1]}</bdi>
			<span dir="rtl">{m[2]}</span>
		</>
	);
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type KineticTextProps = {
	text: string;
	/** One word drawn in teal (punctuation ignored). */
	accent?: string;
	/** How the words arrive. See brand KINETIC_STYLES. */
	style?: KineticStyle;
	/** Frame (inside the current Sequence) where the first word starts. */
	startFrame?: number;
	stagger?: number;
	fontSize: number;
	fontWeight?: number;
	color?: string;
	lineHeight?: number;
	/** Coral instead of teal for the accent (failure moments). */
	failAccent?: boolean;
	/** Soft teal glow on the accent word. */
	glowAccent?: boolean;
	css?: React.CSSProperties;
};

/** Frames until the last word has landed, per style. */
export const kineticFrames = (text: string, style: KineticStyle = 'rise', stagger: number = MOTION.wordStagger) => {
	const n = screenWords(text).length;
	if (style === 'slam') return BEAT.base + 2;
	if (style === 'typewriter') return n * (stagger + 2) + 2;
	if (style === 'marker') return Math.max(0, n - 1) * stagger + MOTION.wordIn + BEAT.base;
	return Math.max(0, n - 1) * stagger + MOTION.wordIn + 2;
};

/**
 * Kinetic Arabic typography. Always WORD by word (each word is one inline-block, so letters stay
 * joined), RTL, bidi-safe for Latin tool names and numbers. Eight styles from the motion language:
 * rise · pop · slam · mask · blur · marker · typewriter · split.
 */
export const KineticText: React.FC<KineticTextProps> = ({
	text,
	accent,
	style = 'rise',
	startFrame = 0,
	stagger = MOTION.wordStagger,
	fontSize,
	fontWeight = 900,
	color = COLORS.text,
	lineHeight = 1.25,
	failAccent = false,
	glowAccent = true,
	css,
}) => {
	const frame = useCurrentFrame() - startFrame;
	const {fps} = useVideoConfig();
	const words = screenWords(text);
	const accentWord = accent ? bareWord(accent.trim()) : undefined;
	const accentColor = failAccent ? COLORS.fail : COLORS.accent;
	const typeStagger = style === 'typewriter' ? stagger + 2 : stagger;

	// whole-line styles
	const slam = style === 'slam' ? springAt(frame, fps, 'snappy') : 1;
	const lineStyle: React.CSSProperties =
		style === 'slam'
			? {
					display: 'inline-block',
					scale: String(mix(slam, 1.55, 1)),
					opacity: interpolate(frame, [0, 3], [0, 1], clamp),
					filter: `blur(${mix(Math.min(1, slam * 1.4), 10, 0)}px)`,
				}
			: {};

	return (
		<span dir="rtl" style={{fontSize, fontWeight, lineHeight, color, ...lineStyle, ...css}}>
			{words.map((w, i) => {
				const f = frame - i * typeStagger;
				const isAccent = accentWord !== undefined && w.split(' ').some((part) => bareWord(part) === accentWord);
				const latin = hasLatin(w);
				let wordStyle: React.CSSProperties = {display: 'inline-block', unicodeBidi: latin ? 'isolate' : undefined};
				let inner: React.CSSProperties | null = null;
				const p = ease(f, 0, MOTION.wordIn, EASE.out);
				switch (style) {
					case 'rise':
						wordStyle = {...wordStyle, opacity: p, translate: `0px ${mix(p, 0.32 * fontSize, 0)}px`, scale: String(interpolate(f, [0, MOTION.wordIn * 0.6, MOTION.wordIn], [0.9, 1.04, 1], clamp))};
						break;
					case 'pop': {
						const s = springAt(f, fps, 'bouncy');
						wordStyle = {...wordStyle, opacity: interpolate(f, [0, 2], [0, 1], clamp), scale: String(mix(s, 0.2, 1)), transformOrigin: '50% 80%'};
						break;
					}
					case 'slam':
						break;
					case 'mask':
						wordStyle = {...wordStyle, overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: fontSize * 0.12, marginBottom: -fontSize * 0.12};
						inner = {display: 'inline-block', translate: `0px ${mix(ease(f, 0, MOTION.wordIn + 2, EASE.snap), fontSize * 1.1, 0)}px`};
						break;
					case 'blur':
						wordStyle = {...wordStyle, opacity: p, filter: `blur(${mix(p, 12, 0)}px)`, scale: String(mix(p, 1.12, 1))};
						break;
					case 'marker':
						wordStyle = {...wordStyle, opacity: p, translate: `0px ${mix(p, 0.25 * fontSize, 0)}px`};
						break;
					case 'typewriter':
						wordStyle = {...wordStyle, opacity: f >= 0 ? 1 : 0};
						break;
					case 'split': {
						const side = i % 2 === 0 ? 1 : -1;
						const sp = ease(f, 0, MOTION.wordIn + 3, EASE.snap);
						wordStyle = {...wordStyle, opacity: sp, translate: `${mix(sp, side * fontSize * 1.6, 0)}px 0px`};
						break;
					}
				}
				// accent treatment
				let accentNode: React.ReactNode = null;
				if (isAccent) {
					if (style === 'marker') {
						const sweep = ease(frame - (words.length - 1) * stagger - MOTION.wordIn, 0, BEAT.base, EASE.inOut);
						accentNode = (
							<span
								style={{
									position: 'absolute',
									insetInline: -fontSize * 0.08,
									top: '2%',
									bottom: '-4%',
									background: accentColor,
									borderRadius: fontSize * 0.12,
									zIndex: -1,
									clipPath: `inset(0 0 0 ${100 - sweep * 100}%)`,
								}}
							/>
						);
						wordStyle = {...wordStyle, position: 'relative', color: sweep > 0.5 ? COLORS.navy : accentColor, zIndex: 0};
					} else {
						wordStyle = {...wordStyle, color: accentColor, textShadow: glowAccent ? `0 0 ${fontSize * 0.35}px ${failAccent ? 'rgba(248,113,113,0.35)' : 'rgba(45,212,191,0.35)'}` : undefined};
					}
				}
				return (
					<React.Fragment key={`${i}-${w}`}>
						<span dir={latin ? (/[:،؛,.!?؟…]$/.test(w) ? 'rtl' : 'auto') : undefined} style={wordStyle}>
							{accentNode}
							{inner ? <span style={inner}>{w}</span> : latin ? <LatinWord w={w} /> : w}
						</span>
						{i < words.length - 1 ? ' ' : null}
					</React.Fragment>
				);
			})}
			{style === 'typewriter' ? (
				<span style={{display: 'inline-block', width: fontSize * 0.08, height: fontSize * 0.9, marginInlineStart: fontSize * 0.12, verticalAlign: 'middle', background: COLORS.accent, opacity: frame < kineticFrames(text, style, stagger) + 20 && Math.floor(frame / 8) % 2 === 0 ? 1 : 0}} />
			) : null}
		</span>
	);
};
