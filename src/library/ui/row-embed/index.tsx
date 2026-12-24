
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «row-embed»: tilt → flat → seam flash on the bottom edge. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const t = prog(f, 4, 16, EASE.out);
	const seam = Math.exp(-Math.max(0, f - 16) / 6) * (f >= 16 ? 1 : 0);
	const all = [...props.rows, props.added];
	return (
		<div dir="rtl" data-qa-box="row-embed" style={{position: 'absolute', left: 110, width: 860, top: y - 300, height: 600, perspective: 1200, fontFamily: FONT_FAMILY}}>
			{all.map((r, i) => {
				const isNew = i === all.length - 1;
				return (
					<div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 110, height: 96, borderRadius: RADIUS.md, background: COLORS.surface, border: `2px solid ${isNew && seam > 0.1 ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 40, fontWeight: 700, color: COLORS.text, ...(isNew ? {transform: `translateY(${(1 - t) * -240}px) translateZ(${(1 - t) * 200}px) rotateX(${(1 - t) * 50}deg)`, opacity: t, boxShadow: `0 6px 0 0 rgba(45,212,191,${seam})`} : {opacity: prog(f, 0, 6)})}}>
						{r}
					</div>
				);
			})}
		</div>
	);
});
