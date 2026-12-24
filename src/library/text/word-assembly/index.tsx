
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «type-assembly-moves» (letterform-drift-assembly / text-on-path), per WORD so Arabic stays joined. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const words = props.text.trim().split(/\s+/);
	return (
		<div dir="rtl" data-qa-text="word-assembly" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.75, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${props.size * 0.26}px`, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, lineHeight: 1.3, color: COLORS.text}}>
			{words.map((w, i) => {
				const p = prog(f, i * 3, 26 + i * 3, EASE.inOut);
				const dx = props.mode === 'path' ? (1 - p) * 700 : (rnd(i, 1) - 0.5) * 520 * (1 - p);
				const dy = props.mode === 'path' ? -Math.sin((1 - p) * Math.PI) * 260 : (rnd(i, 2) - 0.5) * 380 * (1 - p);
				return (
					<span key={i} style={{display: 'inline-block', translate: `${-dx}px ${dy}px`, rotate: `${(props.mode === 'path' ? -(1 - p) * 30 : (rnd(i, 3) - 0.5) * 50 * (1 - p))}deg`, opacity: 0.15 + 0.85 * p, filter: p < 0.98 ? `blur(${(1 - p) * 6}px)` : undefined}}>
						{w}
					</span>
				);
			})}
		</div>
	);
});
