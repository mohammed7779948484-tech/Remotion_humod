
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «line-carry-transition»: one continuous line from a progress bar into the next card's frame. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const fill = prog(f, 0, 14, EASE.inOut);
	const pan = prog(f, 12, 36, EASE.inOut);
	const draw = prog(f, 26, 48, EASE.inOut);
	const shift = -pan * 1080;
	const bx = 1080 + 140;
	const by = y - 260;
	const path = `M 140 ${y} L ${bx} ${y} L ${bx} ${by} L ${bx + 800} ${by} L ${bx + 800} ${y + 260} L ${bx} ${y + 260} L ${bx} ${y}`;
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, translate: `${shift}px 0`}}>
				<div style={{position: 'absolute', left: 140, width: 800, top: y - 90, fontSize: 48, fontWeight: 800, color: COLORS.textMuted, textAlign: 'right'}}>{props.label}</div>
				<div style={{position: 'absolute', left: 140, width: 800, top: y - 8, height: 16, borderRadius: 8, background: COLORS.surfaceRaised}} />
				<svg width={2400} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<path d={path} fill="none" stroke={COLORS.accent} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (fill * 0.18 + draw * 0.82)} />
				</svg>
				<div style={{position: 'absolute', left: bx, width: 800, top: by, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: COLORS.text, opacity: prog(f, 46, 56)}}>{props.title}</div>
			</div>
		</AbsoluteFill>
	);
});
