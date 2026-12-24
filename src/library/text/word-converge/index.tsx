import type React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «text-column-converge»: zero shrink while swapping; the only ease-in-out move is the final converge. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const step = props.every * fps;
	const k = Math.min(props.rights.length - 1, Math.floor(f / step));
	const lastAt = (props.rights.length - 1) * step + 6;
	const c = prog(f, lastAt, lastAt + 16, EASE.inOut);
	const y = PLACEMENT_Y[props.y];
	const gap = props.size * 0.3;
	const st: React.CSSProperties = {position: 'absolute', top: y - props.size * 0.7, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, color: COLORS.text, whiteSpace: 'nowrap'};
	return (
		<div dir="rtl" data-qa-text="word-converge" style={{position: 'absolute', inset: 0}}>
			<span style={{...st, left: lerp(1000, 540 + gap / 2, c), translate: `${-100 * (1 - c)}% 0`, opacity: prog(f, 0, 6)}}>{props.left}</span>
			<span style={{...st, left: lerp(80, 540 - gap / 2, c), translate: `${-100 * c}% 0`, color: COLORS.accent}}>{props.rights[k]}</span>
			{props.sub ? <div style={{position: 'absolute', left: 0, right: 0, top: y + props.size * 0.8, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: props.size * 0.4, fontWeight: 600, color: COLORS.textMuted, opacity: f > lastAt + 18 ? 1 : 0}}>{props.sub}</div> : null}
		</div>
	);
});
