
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «title-demote-to-label»: one continuous move (scale and position share the ease), the label lands at the top right (RTL). */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const appear = prog(f, 0, 12);
	const d = prog(f, Math.round(1.1 * fps), Math.round(1.1 * fps) + 18, EASE.inOut);
	const scale = lerp(1, 0.32, d);
	const x = lerp(540, 1080 - 90 - 380 * 0.32, d);
	const y = lerp(960, 230, d);
	const hl = prog(f, 2, 14);
	return (
		<div dir="rtl" data-qa-text="title-demote" style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(scale), transformOrigin: '50% 50%', fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 120, color: COLORS.text, whiteSpace: 'nowrap', opacity: appear}}>
			{props.highlight ? <span style={{position: 'absolute', inset: '8% -4%', background: COLORS.accentSoft, borderRadius: 12, transformOrigin: '100% 50%', scale: `${hl} 1`}} /> : null}
			<span style={{position: 'relative', filter: appear < 1 ? `blur(${(1 - appear) * 10}px)` : undefined}}>{props.text}</span>
		</div>
	);
});
