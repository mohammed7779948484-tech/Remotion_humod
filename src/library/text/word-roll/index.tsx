import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';



/** outQuint 70 % + outBack 30 %: fast, then very slow with a slight overshoot (the card's measured mix). */
const roll = (t: number) => {
	const u = Math.max(0, Math.min(1, t));
	const q = 1 - Math.pow(1 - u, 5);
	const c = 1.70158;
	const b = 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
	return 0.7 * q + 0.3 * b;
};

/** video-shotcraft «vertical-word-roll-blur-cycle»: the stem never moves; the drum has depth (vertical blur) and the answer is coloured on landing. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = props.words.length;
	const step = props.every * fps;
	let pos = 0;
	for (let i = 1; i < n; i++) pos += roll((f - (0.5 * fps + (i - 1) * step)) / (0.55 * fps));
	const lineH = props.size * 1.3;
	const landed = f > 0.5 * fps + (n - 2) * step + 0.55 * fps;
	return (
		<div dir="rtl" data-qa-text="word-roll" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - lineH / 2, height: lineH, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: props.size * 0.3, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, color: COLORS.text}}>
			<span>{props.stem}</span>
			<span style={{position: 'relative', height: lineH, width: Math.max(...props.words.map((w) => [...w].length)) * props.size * 0.52, overflow: 'visible'}}>
				{props.words.map((w, i) => {
					const d = i - pos;
					const ad = Math.abs(d);
					if (ad > 1.6) return null;
					const last = i === n - 1;
					return (
						<span key={i} style={{position: 'absolute', insetInlineStart: 0, top: 0, whiteSpace: 'nowrap', lineHeight: `${lineH}px`, translate: `0 ${d * lineH * 0.92}px`, opacity: Math.max(0, 1 - ad * 0.62), filter: ad > 0.05 ? `blur(${ad * 7}px) grayscale(1)` : undefined, color: last && landed ? COLORS.accent : ad < 0.5 ? COLORS.text : COLORS.textMuted}}>
							{w}
						</span>
					);
				})}
			</span>
		</div>
	);
});
