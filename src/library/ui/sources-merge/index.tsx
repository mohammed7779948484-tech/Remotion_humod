
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {inQuad, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «bezier-source-converge-merge», RTL: sources on the right, the merge on the left. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y0 = PLACEMENT_Y[props.y] - 330;
	const n = props.sources.length;
	const P = [220, 330];
	const pts = props.sources.map((_, i) => [860, 60 + (i * 540) / Math.max(1, n - 1)]);
	const path = (s: number[]) => `M ${s[0]} ${s[1]} C ${s[0] - 300} ${s[1]}, ${P[0] + 300} ${P[1]}, ${P[0]} ${P[1]}`;
	const at = (s: number[], t: number) => {
		const c1 = [s[0] - 300, s[1]];
		const c2 = [P[0] + 300, P[1]];
		const u = 1 - t;
		return [u * u * u * s[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * P[0], u * u * u * s[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * P[1]];
	};
	const merged = prog(f, 50, 60);
	return (
		<div dir="rtl" data-qa-box="sources-merge" style={{position: 'absolute', left: 60, width: 960, top: y0, height: 660, fontFamily: FONT_FAMILY}}>
			<svg width={960} height={660} style={{position: 'absolute', inset: 0}}>
				{pts.map((s, i) => <path key={i} d={path(s)} fill="none" stroke={COLORS.textMuted} strokeWidth={3} opacity={0.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, i * 4, 16 + i * 4)} />)}
				<circle cx={P[0]} cy={P[1]} r={lerp(18, 60, merged)} fill={COLORS.accentSoft} stroke={COLORS.accent} strokeWidth={4} />
			</svg>
			{props.sources.map((s, i) => {
				const t = inQuad(prog(f, 26 + i * 3, 48 + i * 3, EASE.linear));
				const [x, yy] = at(pts[i], t);
				return <div key={i} style={{position: 'absolute', left: x, top: yy, translate: '-50% -50%', scale: String(lerp(1, 0.2, t)), opacity: t > 0.95 ? 0 : 1, padding: '14px 28px', borderRadius: RADIUS.pill, background: COLORS.surfaceRaised, border: `2px solid ${COLORS.stroke}`, fontSize: 40, fontWeight: 700, color: COLORS.text, whiteSpace: 'nowrap'}}>{s}</div>;
			})}
			<div style={{position: 'absolute', left: P[0], top: P[1] + 80, translate: '-50% 0', fontSize: 46, fontWeight: 900, color: COLORS.accent, opacity: merged, whiteSpace: 'nowrap'}}>{props.result}</div>
		</div>
	);
});
