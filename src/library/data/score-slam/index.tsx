
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, inQuad, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «slam-entrance-moves» (score-slam + impact-burst-kit): the stop is one frame; the hit reaches the neighbours. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const fall = inQuad(prog(f, 0, 8, EASE.linear));
	const since = f - 8;
	const shock = since >= 0 ? Math.exp(-since / 4) : 0;
	return (
		<div dir="rtl" data-qa-box="score-slam" style={{position: 'absolute', left: 0, right: 0, top: y - 280, height: 560, fontFamily: FONT_FAMILY}}>
			{props.neighbours.map((nb, i) => (
				<div key={i} style={{...card({position: 'absolute', top: 0, width: 180, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: COLORS.textMuted}), [i === 0 ? 'right' : 'left']: 40 - shock * 40, rotate: `${(i === 0 ? 1 : -1) * shock * 6}deg`, opacity: prog(f, 0, 6)}}>{nb}</div>
			))}
			{since >= 0 && since < 12 ? (
				<svg width={1080} height={560} style={{position: 'absolute', inset: 0}}>
					{Array.from({length: 10}, (_, i) => {
						const a = (i / 10) * Math.PI * 2;
						const r1 = 180 + since * 22;
						return <line key={i} x1={540 + Math.cos(a) * r1} y1={280 + Math.sin(a) * r1 * 0.6} x2={540 + Math.cos(a) * (r1 + 40)} y2={280 + Math.sin(a) * (r1 + 40) * 0.6} stroke={COLORS.accent} strokeWidth={6} strokeLinecap="round" opacity={1 - since / 12} />;
					})}
				</svg>
			) : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: lerp(-700, 150, fall), textAlign: 'center', fontSize: 150, fontWeight: 900, color: COLORS.accent, whiteSpace: 'nowrap', scale: `${1 + shock * 0.12} ${1 - shock * 0.12}`}}>{props.value}</div>
			{props.label ? <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 48, fontWeight: 700, color: COLORS.text, opacity: prog(f, 12, 20)}}>{props.label}</div> : null}
		</div>
	);
});
