
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «assemble-then-type-flyin»: the skeleton has no words; words fly in only after it is complete. */
const FROM = [[-900, 0], [900, 0], [0, -900], [0, 900], [-700, 700], [700, -700]];
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const boxes = [
		{x: 0, y: 0, w: 900, h: 220},
		...props.labels.map((_, i) => ({x: i % 2 ? 0 : 460, y: 260 + Math.floor(i / 2) * 260, w: 440, h: 220})),
		{x: 0, y: 820, w: 900, h: 8},
	];
	const typeAt = 6 + boxes.length * 4 + 10;
	const words = [props.title, ...props.labels];
	return (
		<div dir="rtl" data-qa-box="assemble-flyin" style={{position: 'absolute', left: 90, width: 900, top: 460, height: 1000, fontFamily: FONT_FAMILY, perspective: 1400}}>
			<svg width={900} height={1000} style={{position: 'absolute', inset: 0, opacity: 0.18}}>
				{Array.from({length: 10}, (_, i) => <line key={i} x1={i * 100} y1={0} x2={i * 100} y2={1000} stroke={COLORS.textMuted} />)}
			</svg>
			{boxes.map((b, i) => {
				const t = prog(f, 6 + i * 4, 18 + i * 4, EASE.snap);
				const [fx, fy] = FROM[i % FROM.length];
				return <div key={i} style={{position: 'absolute', right: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.h > 20 ? RADIUS.md : 4, background: i === 0 ? COLORS.accentSoft : i === boxes.length - 1 ? COLORS.accent : COLORS.surface, border: b.h > 20 ? `2px solid ${COLORS.stroke}` : undefined, translate: `${fx * (1 - t)}px ${fy * (1 - t)}px`, opacity: t}} />;
			})}
			{words.map((w, i) => {
				const b = boxes[i];
				return (
					<div key={i} style={{position: 'absolute', right: b.x + 36, top: b.y + (i === 0 ? 60 : 80), fontSize: i === 0 ? 76 : 46, fontWeight: i === 0 ? 900 : 700, color: COLORS.text, whiteSpace: 'nowrap'}}>
						{w.split(/\s+/).map((part, j) => {
							const t = prog(f, typeAt + i * 8 + j * 3, typeAt + i * 8 + j * 3 + 10, EASE.out);
							return <span key={j} style={{display: 'inline-block', transform: `translateZ(${(1 - t) * 500}px) rotateY(${(1 - t) * -70}deg)`, opacity: t, marginLeft: 14}}>{part}</span>;
						})}
					</div>
				);
			})}
		</div>
	);
});
