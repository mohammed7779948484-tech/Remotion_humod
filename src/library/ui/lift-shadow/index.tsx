
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «element-body-moves» (contact-shadow-lift). */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const up = prog(f, 6, 22, EASE.out) * (1 - prog(f, durationInFrames - 14, durationInFrames - 2, EASE.inOut));
	const y = PLACEMENT_Y[props.y];
	return (
		<div dir="rtl" data-qa-box="lift-shadow" style={{position: 'absolute', left: 190, width: 700, top: y - 160, height: 320, fontFamily: FONT_FAMILY, opacity: prog(f, 0, 6)}}>
			<div style={{position: 'absolute', left: 40, right: 40, top: 300, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: `blur(${lerp(8, 34, up)}px)`, scale: `${lerp(0.9, 1.15, up)} 1`, opacity: lerp(0.8, 0.35, up)}} />
			<div style={{...card({position: 'absolute', inset: 0, padding: 44, borderColor: up > 0.5 ? COLORS.accent : COLORS.stroke}), translate: `0 ${-up * 60}px`, scale: String(1 + up * 0.06)}}>
				<div style={{fontSize: 60, fontWeight: 900, color: COLORS.text}}>{props.title}</div>
				<div style={{fontSize: 38, color: COLORS.textMuted, marginTop: 14}}>{props.body}</div>
			</div>
		</div>
	);
});
