
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {card, lerp, prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «deck-deal-flyin»: hard acceleration out of the pile (ease-in then a snap stop), the board rises. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const n = props.cards.length;
	const cols = 3;
	const W = 280;
	const H = 200;
	const rise = prog(f, 14, 14 + n * 4 + 16, EASE.inOut);
	return (
		<div dir="rtl" data-qa-box="deck-deal" style={{position: 'absolute', left: 0, right: 0, top: 520, height: 900, fontFamily: FONT_FAMILY, translate: `0 ${-rise * 30}px`, perspective: 1600}}>
			{props.cards.map((c, i) => {
				const t = prog(f, 15 + i * 4, 25 + i * 4, EASE.snap);
				const row = Math.floor(i / cols);
				const col = i % cols;
				const gx = 540 + (1 - col) * (W + 30) - W / 2;
				const gy = 60 + row * (H + 30);
				const sx = 540 - W / 2 + i * 2;
				const sy = 700 - i * 3;
				return (
					<div key={i} dir="rtl" style={{...card({position: 'absolute', width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: COLORS.text}), left: lerp(sx, gx, t), top: lerp(sy, gy, t), rotate: `${lerp((rnd(i) - 0.5) * 14, 0, t)}deg`, opacity: prog(f, 0, 8), zIndex: t > 0 ? 100 + i : n - i}}>
						{c}
					</div>
				);
			})}
		</div>
	);
});
