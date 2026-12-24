
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, prog, ss} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «carousel-3d»: steady spin plus a stop at every step; billboarded cards (no back faces). */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const n = props.cards.length;
	const t = f / durationInFrames;
	const steps = t * n;
	const k = Math.floor(steps);
	const ang = ((k + ss((steps - k) * 1.6)) / n) * Math.PI * 2;
	const y = PLACEMENT_Y[props.y];
	const R = 360;
	const items = props.cards.map((c, i) => {
		const a = (i / n) * Math.PI * 2 - ang;
		return {c, i, x: Math.sin(a) * R, z: Math.cos(a)};
	}).sort((a, b) => a.z - b.z);
	return (
		<div data-qa-box="carousel-3d" style={{position: 'absolute', left: 0, right: 0, top: y - 260, height: 520, fontFamily: FONT_FAMILY, opacity: prog(f, 0, 10)}}>
			{items.map(({c, i, x, z: zz}) => (
				<div key={i} dir="auto" style={{...card({position: 'absolute', left: 540 + x - 150, top: 260 - 110, width: 300, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: COLORS.text, borderColor: zz > 0.9 ? COLORS.accent : COLORS.stroke}), scale: String(0.65 + 0.35 * (zz + 1) / 2), filter: `brightness(${0.45 + 0.55 * (zz + 1) / 2})`, zIndex: Math.round(zz * 100) + 100}}>
					{c}
				</div>
			))}
		</div>
	);
});
