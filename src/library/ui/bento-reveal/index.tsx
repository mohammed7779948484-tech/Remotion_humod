
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «wall-reveal-moves» (bento cell lighting / blueprint lines): everything appears in place, nothing travels. */
const LAYOUT = [
	[0, 0, 2, 1],
	[2, 0, 1, 2],
	[0, 1, 1, 1],
	[1, 1, 1, 1],
	[0, 2, 3, 1],
	[0, 3, 3, 1],
];
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const cw = 900 / 3;
	const ch = 800 / 4;
	return (
		<div dir="rtl" data-qa-box="bento-reveal" style={{position: 'absolute', left: 90, width: 900, top: y - 400, height: 800, fontFamily: FONT_FAMILY}}>
			{props.tiles.map((t, i) => {
				const [cx, cy, w, h] = LAYOUT[i];
				const line = props.mode === 'blueprint' ? prog(f, i * 3, i * 3 + 12) : 1;
				const fill = prog(f, 6 + i * 6, 14 + i * 6);
				return (
					<div key={i} style={{position: 'absolute', right: cx * cw + 8, top: cy * ch + 8, width: w * cw - 16, height: h * ch - 16, borderRadius: RADIUS.md, border: `2px ${props.mode === 'blueprint' && fill < 1 ? 'dashed' : 'solid'} ${fill > 0.5 ? COLORS.accent : COLORS.stroke}`, opacity: props.mode === 'blueprint' ? line : 1, background: `rgba(23,48,80,${0.25 + 0.75 * fill})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, color: COLORS.text, boxShadow: fill > 0.9 && fill < 1 ? '0 0 30px rgba(45,212,191,0.4)' : undefined}}>
						<span style={{opacity: fill}}>{t}</span>
					</div>
				);
			})}
		</div>
	);
});
