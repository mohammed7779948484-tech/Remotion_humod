
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {card, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «canvas-materialize-moves» (diagram-cascade): lines grow BEFORE the node they lead to. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const typed = Math.floor(prog(f, 0, 30, EASE.linear) * props.prompt.length);
	const R = [540, 380];
	const n = props.children.length;
	const kids = props.children.map((c, i) => [260 + (i * 560) / Math.max(1, n - 1), 680]);
	const node = (x: number, y: number, label: string, at: number, big = false) => {
		const s = springAt(f, fps, 'bouncy', at);
		return <div key={`${label}-${x}-${y}`} style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', padding: big ? '22px 40px' : '14px 26px', borderRadius: RADIUS.md, background: big ? COLORS.accent : COLORS.surfaceRaised, color: big ? '#0B1728' : COLORS.text, border: big ? undefined : `2px solid ${COLORS.stroke}`, fontSize: big ? 52 : 38, fontWeight: 900, whiteSpace: 'nowrap', scale: String(s)}}>{label}</div>;
	};
	const line = (x1: number, y1: number, x2: number, y2: number, at: number) => <path key={`${x1}${y1}${x2}${y2}`} d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`} fill="none" stroke={COLORS.textMuted} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, at, at + 8)} />;
	const L1 = 46;
	const L2 = 66;
	return (
		<div dir="rtl" data-qa-box="diagram-cascade" style={{position: 'absolute', left: 40, width: 1000, top: 380, height: 1200, fontFamily: FONT_FAMILY}}>
			<div style={{...card({position: 'absolute', left: 100, right: 100, top: 0, height: 120, display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 42, color: COLORS.text}), opacity: prog(f, 0, 5)}}>
				{props.prompt.slice(0, typed)}
				<span style={{width: 4, height: 50, background: COLORS.accent, marginRight: 6, opacity: f % 16 < 8 ? 1 : 0}} />
			</div>
			<svg width={1000} height={1200} style={{position: 'absolute', inset: 0}}>
				{line(500, 120, R[0] - 40, R[1] - 50, 34)}
				{kids.map(([x, y], i) => line(R[0] - 40, R[1] + 40, x - 40, y - 40, L1 + i * 4))}
				{props.children.flatMap((c, i) => c.kids.map((_, j) => line(kids[i][0] - 40, kids[i][1] + 30, kids[i][0] - 40 + (j - (c.kids.length - 1) / 2) * 150, 980 - 40, L2 + i * 4 + j * 3)))}
			</svg>
			{node(R[0] - 40, R[1], props.root, 40, true)}
			{props.children.map((c, i) => node(kids[i][0] - 40, kids[i][1], c.label, L1 + 8 + i * 4))}
			{props.children.flatMap((c, i) => c.kids.map((k, j) => node(kids[i][0] - 40 + (j - (c.kids.length - 1) / 2) * 150, 980, k, L2 + 8 + i * 4 + j * 3)))}
		</div>
	);
});
