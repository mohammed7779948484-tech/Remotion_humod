import type React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «riso-print-hits» (riso-misregistration-hit): two plates, two shakes, then registered. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const slam = prog(f, 0, 6, EASE.in);
	const off = f < 6 ? 0 : f < 9 ? 22 : f < 12 ? -14 : f < 14 ? 6 : 0;
	const base: React.CSSProperties = {position: 'absolute', left: 0, right: 0, top: y - props.size * 0.7, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: props.size, fontWeight: 900, whiteSpace: 'nowrap', scale: String(lerp(2.2, 1, slam)), opacity: slam};
	return (
		<div dir="rtl" data-qa-text="riso-hit" style={{position: 'absolute', inset: 0}}>
			<div style={{...base, color: '#FF6B6B', mixBlendMode: 'screen', translate: `${off}px ${off * 0.4}px`}}>{props.text}</div>
			<div style={{...base, color: COLORS.accent, mixBlendMode: 'screen', translate: `${-off}px ${-off * 0.4}px`}}>{props.text}</div>
			{off === 0 && f >= 14 ? <div style={{...base, color: COLORS.text}}>{props.text}</div> : null}
		</div>
	);
});
