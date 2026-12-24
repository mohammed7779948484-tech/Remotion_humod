
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «brand-ink-open»: crosshair → stamped words → typed subtitle → a full still second → float away. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const words = props.title.split(/\s+/).filter(Boolean);
	const draw = prog(f, 0, 14, EASE.inOut);
	const stampAt = (i: number) => 15 + i * 6;
	const subStart = stampAt(words.length) + 4;
	const n = Math.floor(prog(f, subStart, subStart + props.sub.length * 1.2, EASE.linear) * props.sub.length);
	const away = prog(f, durationInFrames - 12, durationInFrames, EASE.in);
	return (
		<div dir="rtl" data-qa-text="ink-title" style={{position: 'absolute', left: 0, right: 0, top: 700, height: 520, fontFamily: FONT_FAMILY, translate: `0 ${-away * 120}px`, opacity: 1 - away, filter: away > 0 ? `blur(${away * 10}px)` : undefined}}>
			<svg width={1080} height={520} style={{position: 'absolute', inset: 0}}>
				<line x1={540} y1={260} x2={540 - 440 * draw} y2={260} stroke={COLORS.textMuted} strokeWidth={2} />
				<line x1={540} y1={260} x2={540 + 440 * draw} y2={260} stroke={COLORS.textMuted} strokeWidth={2} />
				<line x1={540} y1={260} x2={540} y2={260 - 220 * draw} stroke={COLORS.textMuted} strokeWidth={2} />
				<line x1={540} y1={260} x2={540} y2={260 + 220 * draw} stroke={COLORS.textMuted} strokeWidth={2} />
				<circle cx={540} cy={260} r={150 * draw} fill="none" stroke={COLORS.accent} strokeWidth={2} opacity={0.5} />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontSize: 120, fontWeight: 900, color: COLORS.text, whiteSpace: 'nowrap'}}>
				{words.map((w, i) => {
					const t = prog(f, stampAt(i), stampAt(i) + 4, EASE.in);
					return <span key={i} style={{display: 'inline-block', marginLeft: 26, scale: String(lerp(1.6, 1, t)), opacity: t, background: COLORS.bg, padding: '0 10px'}}>{w}</span>;
				})}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 44, fontWeight: 600, color: COLORS.accent}}>{props.sub.slice(0, n)}</div>
		</div>
	);
});
