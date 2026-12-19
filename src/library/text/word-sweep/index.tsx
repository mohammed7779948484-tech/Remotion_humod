import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, SAFE, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const bare = (w: string) => w.replace(/[؟،!?.«»]/g, '');

/**
 * Recipe from video-shotcraft «gradient-word-sweep» (Apache-2.0): the key word is two text layers (white, and a
 * teal gradient revealed by a moving mask with a soft edge); a brighter band rides the wave front, then the
 * glow settles to a calm steady level (the recipe measured 0.55–0.72; brighter read as cheap). No following
 * sparkle dots (the recipe bans them). RTL: the wave runs right → left, the reading direction.
 */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const words = props.text.trim().split(/\s+/);
	const fill = interpolate(f, [12, 30], [0, 1], {...clamp, easing: EASE.inOut});
	const front = interpolate(f, [12, 30, 40], [0, 1, 0], clamp);
	const glow = interpolate(f, [12, 30, 44], [0, 0.95, 0.62], clamp);
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
	const pct = (fill * 120 - 10).toFixed(1);
	return (
		<div
			dir="rtl"
			data-qa-text="word-sweep"
			style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.7, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${props.size * 0.26}px`, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, lineHeight: 1.25, color: COLORS.text, opacity: out}}
		>
			{words.map((w, i) => {
				const s = springAt(f, fps, 'smooth', i * 3);
				const enter: React.CSSProperties = {display: 'inline-block', position: 'relative', opacity: s, translate: `0 ${(1 - s) * 36}px`, filter: s < 0.98 ? `blur(${(1 - s) * 8}px)` : undefined};
				if (bare(w) !== bare(props.word)) return <span key={i} style={enter}>{w}</span>;
				const mask = `linear-gradient(270deg, #000 ${pct}%, transparent calc(${pct}% + 14%))`;
				return (
					<span key={i} style={enter}>
						<span style={{opacity: 1 - fill * 0.15}}>{w}</span>
						{/* glow: a blurred copy under the colour layer */}
						<span aria-hidden style={{position: 'absolute', inset: 0, color: COLORS.accent, filter: 'blur(18px)', opacity: glow * 0.7, WebkitMaskImage: mask, maskImage: mask}}>{w}</span>
						<span
							aria-hidden
							style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(270deg, #7CF5E4, ${COLORS.accent} 55%, #22B3A8)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitMaskImage: mask, maskImage: mask}}
						>
							{w}
						</span>
						{/* the bright band on the wave front */}
						<span aria-hidden style={{position: 'absolute', inset: 0, color: '#E9FFFB', opacity: front * 0.8, WebkitMaskImage: `linear-gradient(270deg, transparent calc(${pct}% - 22%), #000 calc(${pct}% - 4%), transparent calc(${pct}% + 8%))`, maskImage: `linear-gradient(270deg, transparent calc(${pct}% - 22%), #000 calc(${pct}% - 4%), transparent calc(${pct}% + 8%))`}}>
							{w}
						</span>
					</span>
				);
			})}
		</div>
	);
});
