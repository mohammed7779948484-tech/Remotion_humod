
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog, TONES} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «mosaic-reframe»: per-tile interpolation of x/y/w/h with micro-stagger; holds between layouts. */
type Box = [number, number, number, number];
const N = 12;
const GRID: Box[] = Array.from({length: N}, (_, i) => [(i % 3) * 320, Math.floor(i / 3) * 300, 300, 280]);
const MOSAIC: Box[] = Array.from({length: N}, (_, i) => (i === 0 ? [0, 0, 940, 580] : [((i - 1) % 4) * 235, 600 + Math.floor((i - 1) / 4) * 200, 225, 190]));
const CASCADE: Box[] = Array.from({length: N}, (_, i) => [40 + i * 62, 40 + i * 92, 260, 180]);
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const third = durationInFrames / 3;
	return (
		<div dir="rtl" data-qa-box="mosaic-reframe" style={{position: 'absolute', left: 70, width: 940, top: 360, height: 1200, fontFamily: FONT_FAMILY}}>
			{Array.from({length: N}, (_, i) => {
				const t1 = prog(f, third - 12 + i, third + 6 + i, EASE.inOut);
				const t2 = prog(f, 2 * third - 12 + i, 2 * third + 6 + i, EASE.inOut);
				const b = GRID[i].map((v, k) => lerp(lerp(v, MOSAIC[i][k], t1), CASCADE[i][k], t2));
				return <div key={i} style={{position: 'absolute', right: b[0], top: b[1], width: b[2], height: b[3], borderRadius: 18, background: `linear-gradient(135deg, ${TONES[i % TONES.length]}55, #132640)`, border: `2px solid ${COLORS.stroke}`, boxShadow: '0 10px 30px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: COLORS.text, opacity: prog(f, i, i + 8), zIndex: i}}>{props.labels[i] ?? ''}</div>;
			})}
		</div>
	);
});
