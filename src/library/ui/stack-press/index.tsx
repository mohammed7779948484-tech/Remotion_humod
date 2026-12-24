
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {arNum, card, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «list-stack-press»: every landing compresses the stack (a 1–2 frame squash) and ticks the counter. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const landed = props.items.filter((_, i) => f >= 6 + i * 8 + 8).length;
	const lastLand = 6 + (landed - 1) * 8 + 8;
	const press = landed > 0 ? Math.exp(-(f - lastLand) / 3) : 0;
	return (
		<div dir="rtl" data-qa-box="stack-press" style={{position: 'absolute', left: 110, width: 860, top: y - 360, height: 720, fontFamily: FONT_FAMILY}}>
			{props.items.map((it, i) => {
				const t = prog(f, 6 + i * 8, 14 + i * 8, EASE.snap);
				const base = 560 - i * 70;
				return (
					<div key={i} style={{...card({position: 'absolute', right: 0, width: 640, height: 110, display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 42, fontWeight: 700, color: COLORS.text}), top: lerp(1400, base, t) + press * 10, opacity: t > 0 ? 1 : 0, zIndex: i}}>
						{it}
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 0, width: 180, top: 260, textAlign: 'center'}}>
				<div style={{fontSize: 140, fontWeight: 900, color: COLORS.accent, scale: String(1 + press * 0.15)}}>{arNum(landed)}</div>
				<div style={{fontSize: 36, color: COLORS.textMuted}}>{props.label}</div>
			</div>
		</div>
	);
});
