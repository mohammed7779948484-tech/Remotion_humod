
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {SPOTS} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «draw-svg-trace»: a pen tip leads the stroke; the hand-off on closing is a one-frame dark blink. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const r = SPOTS[props.spot];
	const t = prog(f, 0, 22, EASE.inOut);
	const rad = 36;
	const d = props.shape === 'box' ? `M ${r.x + r.w - rad} ${r.y} L ${r.x + rad} ${r.y} Q ${r.x} ${r.y} ${r.x} ${r.y + rad} L ${r.x} ${r.y + r.h - rad} Q ${r.x} ${r.y + r.h} ${r.x + rad} ${r.y + r.h} L ${r.x + r.w - rad} ${r.y + r.h} Q ${r.x + r.w} ${r.y + r.h} ${r.x + r.w} ${r.y + r.h - rad} L ${r.x + r.w} ${r.y + rad} Q ${r.x + r.w} ${r.y} ${r.x + r.w - rad} ${r.y}` : `M ${r.x + r.w} ${r.y + r.h} L ${r.x} ${r.y + r.h}`;
	const blink = f >= 22 && f < 24;
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={d} fill="none" stroke={COLORS.accent} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
			</svg>
			{blink ? <div style={{position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)'}} /> : null}
			{props.label ? <div dir="rtl" style={{position: 'absolute', left: r.x, width: r.w, top: r.y + r.h / 2 - 40, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: 60, fontWeight: 900, color: COLORS.text, opacity: prog(f, 24, 32)}}>{props.label}</div> : null}
		</>
	);
});
