
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «sakuga-timing-shift»: quantised to threes, then a frame-by-frame dash. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const slowEnd = 28;
	const q = f < slowEnd ? Math.floor(f / 3) * 3 : f;
	const crawl = prog(q, 0, slowEnd, EASE.linear) * 0.35;
	const dash = prog(f, slowEnd, slowEnd + 7, EASE.in);
	const x = lerp(-520, 0, crawl + (1 - crawl) * dash);
	const stretch = f >= slowEnd && f < slowEnd + 7 ? 1.25 : 1;
	const hit = f >= slowEnd + 7 ? Math.exp(-(f - slowEnd - 7) / 3) : 0;
	return (
		<div dir="rtl" data-qa-box="sakuga-dash" style={{position: 'absolute', left: 0, right: 0, top: y - 150, height: 300, fontFamily: FONT_FAMILY}}>
			<div style={{...card({position: 'absolute', left: 140, width: 800, top: 40, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: COLORS.text, borderColor: hit > 0.1 ? COLORS.accent : COLORS.stroke}), translate: `${x}px 0`, scale: `${stretch + hit * 0.05} ${1 / stretch}`, filter: stretch > 1 ? 'blur(3px)' : undefined}}>{props.text}</div>
		</div>
	);
});
