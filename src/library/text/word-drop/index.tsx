
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {clamp01, inQuad, prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «letter-drop-physics», per word: fall (t²), two damped bounces, a tilt, then all straighten on one beat. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const words = props.text.trim().split(/\s+/);
	const straight = prog(f, 10 + words.length * 4 + 14, 10 + words.length * 4 + 24, EASE.snap);
	return (
		<div dir="rtl" data-qa-text="word-drop" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.75, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${props.size * 0.24}px`, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, lineHeight: 1.3, color: COLORS.text}}>
			{words.map((w, i) => {
				const t = f - i * 4;
				const land = 10;
				const fall = t < land ? -900 * (1 - inQuad(t / land)) : 0;
				const b = t >= land ? Math.abs(Math.sin((t - land) / 4)) * 60 * Math.exp(-(t - land) / 6) : 0;
				const tilt = (rnd(i, 4) - 0.5) * 16 * clamp01((t - land) / 6) * (1 - straight);
				return (
					<span key={i} style={{display: 'inline-block', translate: `0 ${fall - b}px`, rotate: `${tilt}deg`, opacity: t < 0 ? 0 : 1, transformOrigin: '50% 100%'}}>
						{w}
					</span>
				);
			})}
		</div>
	);
});
