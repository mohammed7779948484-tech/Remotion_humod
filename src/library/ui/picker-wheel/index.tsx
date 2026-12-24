
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, outQuint, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «picker-carousel-feature-cycle»: every snap is followed by a real stillness, which reads as a choice. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const step = props.every * fps;
	let pos = 0;
	for (let i = 1; i < props.items.length; i++) pos += outQuint((f - i * step) / (step * 0.55));
	const y = PLACEMENT_Y[props.y];
	const sinceSnap = (f % step) - step * 0.55;
	const breathe = sinceSnap > 0 ? Math.exp(-sinceSnap / 4) * 0.06 : 0;
	return (
		<div dir="rtl" data-qa-box="picker-wheel" style={{position: 'absolute', left: 140, width: 800, top: y - 300, height: 600, fontFamily: FONT_FAMILY, overflow: 'hidden', opacity: prog(f, 0, 8), maskImage: 'linear-gradient(transparent, #000 30%, #000 70%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 30%, #000 70%, transparent)'}}>
			<div style={{position: 'absolute', left: 60, right: 60, top: 300 - 70, height: 140, borderRadius: RADIUS.pill, background: COLORS.accentSoft, border: `2px solid ${COLORS.accent}`, scale: `1 ${1 + breathe}`}} />
			{props.items.map((it, i) => {
				const d = i - pos;
				const a = Math.abs(d);
				return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 300 + d * 130 - 50, height: 100, textAlign: 'center', fontSize: lerp(76, 48, Math.min(1, a)), fontWeight: 900, color: a < 0.5 ? COLORS.text : COLORS.textMuted, opacity: 1 - Math.min(0.8, a * 0.4), filter: `grayscale(${Math.min(1, a)})`, lineHeight: '100px'}}>{it}</div>;
			})}
		</div>
	);
});
