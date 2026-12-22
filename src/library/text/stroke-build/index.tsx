import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const SEGS = 14;

/**
 * video-shotcraft «stroke-segment-build»: the outline is split into SEGS dash windows that light in a scrambled
 * order; 70 % of the time it is unreadable, the last segment makes it click. Glyph outlines come from the font,
 * so the segments are dash windows along the text stroke (SVG text supports dashes).
 */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const order = Array.from({length: SEGS}, (_, i) => (i * 5) % SEGS);
	const FILL = 42;
	const lit = f >= FILL;
	return (
		<svg data-qa-text="stroke-build" width={1080} height={props.size * 2} style={{position: 'absolute', left: 0, top: y - props.size}}>
			{order.map((slot, i) => {
				const p = interpolate(f, [4 + slot * 2.4, 10 + slot * 2.4], [0, 1], {...clamp, easing: EASE.out});
				const len = 1 / SEGS;
				return (
					<text key={i} x={540} y={props.size * 1.36} textAnchor="middle" direction="rtl" fontFamily={FONT_FAMILY} fontWeight={900} fontSize={props.size} fill="none" stroke={COLORS.accent} strokeWidth={3} pathLength={1} strokeDasharray={`0 ${i * len} ${len * p} 2`} opacity={lit ? 0 : 1}>
						{props.word}
					</text>
				);
			})}
			<text x={540} y={props.size * 1.36} textAnchor="middle" direction="rtl" fontFamily={FONT_FAMILY} fontWeight={900} fontSize={props.size} fill={lit ? COLORS.text : 'none'} stroke={lit ? 'none' : 'rgba(45,212,191,0.12)'} strokeWidth={2}>
				{props.word}
			</text>
		</svg>
	);
});
