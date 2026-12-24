
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «avatar-bracket-carousel»: the brackets never move; the queue springs through them. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	let pos = 0;
	for (let i = 1; i < props.items.length; i++) pos += springAt(f, fps, 'snappy', Math.round(i * props.every * fps));
	const k = Math.round(pos);
	const y = PLACEMENT_Y[props.y];
	const B = 200;
	const corner = (x: number, yy: number, sx: number, sy: number) => <path d={`M ${x} ${yy + sy * 40} L ${x} ${yy} L ${x + sx * 40} ${yy}`} fill="none" stroke={COLORS.accent} strokeWidth={6} strokeLinecap="round" />;
	return (
		<div dir="rtl" data-qa-box="avatar-slot" style={{position: 'absolute', left: 0, right: 0, top: y - 220, height: 440, fontFamily: FONT_FAMILY, opacity: prog(f, 0, 8)}}>
			<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontSize: 80, fontWeight: 900, color: COLORS.text}}>
				<span>{props.before}</span>
				<span style={{position: 'relative', width: B, height: B}}>
					<div style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						{props.items.map((it, i) => {
							const d = i - pos;
							if (Math.abs(d) > 1.5) return null;
							return <div key={i} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, translate: `0 ${d * 170}px`, scale: String(1 - Math.min(0.55, Math.abs(d) * 0.45)), opacity: 1 - Math.min(1, Math.abs(d) * 0.75), filter: Math.abs(d) > 0.05 ? `blur(${Math.abs(d) * 6}px)` : undefined}}>{it.face}</div>;
						})}
					</div>
					<svg width={B} height={B} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						{corner(0, 0, 1, 1)}
						{corner(B, 0, -1, 1)}
						{corner(0, B, 1, -1)}
						{corner(B, B, -1, -1)}
					</svg>
				</span>
				<span>{props.after}</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 44, fontWeight: 700, color: COLORS.accent}}>{props.items[Math.min(props.items.length - 1, k)].label}</div>
		</div>
	);
});
