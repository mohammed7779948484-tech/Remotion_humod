import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «type-and-filter»: the grid converges on its own while the query is typed. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const q = [...props.query];
	const typed = Math.min(q.length, Math.floor(Math.max(0, f - 0.4 * fps) / (0.08 * fps)));
	const progress = typed / q.length;
	const others = props.items.map((_, i) => i).filter((i) => i !== props.match);
	const lift = springAt(f, fps, 'smooth', Math.round(0.4 * fps + q.length * 0.08 * fps + 4));
	let row = 0;
	return (
		<div dir="rtl" data-qa-box="type-filter" style={{position: 'absolute', left: 110, width: 860, top: PLACEMENT_Y[props.y] - 300, fontFamily: FONT_FAMILY}}>
			<div style={{height: 110, borderRadius: RADIUS.pill, background: COLORS.surfaceRaised, border: `2px solid ${typed ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 36px', fontSize: 46, fontWeight: 700, color: COLORS.text}}>
				<svg width={40} height={40} viewBox="0 0 40 40"><circle cx={17} cy={17} r={12} stroke={COLORS.textMuted} strokeWidth={4} fill="none" /><path d="M26 26 L36 36" stroke={COLORS.textMuted} strokeWidth={4} strokeLinecap="round" /></svg>
				<span>{q.slice(0, typed).join('')}</span>
				<span style={{width: 4, height: 46, background: COLORS.accent, opacity: Math.floor(f / 8) % 2 ? 0.2 : 1}} />
			</div>
			<div style={{position: 'relative', marginTop: 26, height: props.items.length * 92}}>
				{props.items.map((it, i) => {
					const me = i === props.match;
					const order = others.indexOf(i);
					const gone = me ? 0 : interpolate(progress, [order / others.length, (order + 1) / others.length], [0, 1], clamp);
					const y = row * 92;
					if (gone < 1) row += 1 - gone;
					return (
						<div key={i} style={{position: 'absolute', left: 0, right: 0, top: me ? interpolate(lift, [0, 1], [y, 0]) : y, height: 78, borderRadius: RADIUS.md, background: me && lift > 0.5 ? COLORS.accentSoft : COLORS.surface, border: `2px solid ${me && lift > 0.5 ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 42, fontWeight: 600, color: COLORS.text, opacity: 1 - gone, scale: String(me ? 1 + lift * 0.04 : 1 - gone * 0.06)}}>
							{it}
						</div>
					);
				})}
			</div>
		</div>
	);
});
