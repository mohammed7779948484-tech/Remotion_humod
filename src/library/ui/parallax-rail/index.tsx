
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «depth-layer-moves» (parallax rail): a 3-speed gradient across layers; the hero rises when it settles. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const t = prog(f, 0, 60, EASE.out);
	const k = Math.min(props.cards.length - 1, props.hero);
	const rise = prog(f, 60, 72, EASE.out);
	const W = 360;
	const base = (1 - t) * 900;
	return (
		<div dir="rtl" data-qa-box="parallax-rail" style={{position: 'absolute', left: 0, right: 0, top: y - 300, height: 600, fontFamily: FONT_FAMILY, overflow: 'hidden'}}>
			{Array.from({length: 7}, (_, i) => <div key={`b${i}`} style={{position: 'absolute', top: 60, left: i * 240 - 200 + base * 0.3, width: 200, height: 480, borderRadius: RADIUS.md, background: 'rgba(59,130,246,0.06)'}} />)}
			{props.cards.map((c, i) => {
				const hero = i === k;
				const x = 540 - W / 2 + (k - i) * (W + 40) + base;
				return <div key={i} style={{...card({position: 'absolute', top: 160, left: x, width: W, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: COLORS.text, borderColor: hero && rise > 0.5 ? COLORS.accent : COLORS.stroke}), translate: hero ? `0 ${-rise * 40}px` : undefined, scale: hero ? String(1 + rise * 0.08) : undefined, opacity: hero ? 1 : 1 - rise * 0.35}}>{c}</div>;
			})}
			{Array.from({length: 5}, (_, i) => <div key={`f${i}`} style={{position: 'absolute', top: 500, left: i * 300 - 100 + base * 1.8, width: 120, height: 12, borderRadius: 6, background: COLORS.accent, opacity: 0.35}} />)}
		</div>
	);
});
