import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «blur-slide»: the three channels converge together, so a word comes out of the blur instead of sliding in and fading. */
const Words: React.FC<{text: string; size: number; start: number; weight: number; color: string; gap?: number}> = ({text, size, start, weight, color, gap = 4}) => {
	const f = useCurrentFrame();
	return (
		<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.26}px`, fontSize: size, fontWeight: weight, color, lineHeight: 1.3}}>
			{text.trim().split(/\s+/).map((w, i) => {
				const p = interpolate(f, [start + i * gap, start + i * gap + 16], [0, 1], {...clamp, easing: EASE.out});
				return (
					<span key={i} style={{display: 'inline-block', opacity: p, translate: `0 ${(1 - p) * 0.38}em`, filter: p < 0.99 ? `blur(${(1 - p) * 18}px)` : undefined}}>
						{w}
					</span>
				);
			})}
		</div>
	);
};

export default defineComponent(schema, ({props}) => {
	const n = props.text.trim().split(/\s+/).length;
	return (
		<div dir="rtl" data-qa-text="blur-slide" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.75, fontFamily: FONT_FAMILY, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
			<Words text={props.text} size={props.size} start={0} weight={900} color={COLORS.text} />
			{props.sub ? <Words text={props.sub} size={Math.round(props.size * 0.42)} start={6 + n * 3} weight={600} color={COLORS.textMuted} gap={3} /> : null}
		</div>
	);
});
