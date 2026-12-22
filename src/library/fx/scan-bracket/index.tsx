import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {SPOTS} from '../../../schema/component';
import schema from './schema';



/** video-shotcraft «scan-bracket-sweep» + «scanline-annotate-focus»: the subject stays still, only the light reads it. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const r = SPOTS[props.spot];
	const s = springAt(f, fps, 'bouncy');
	const pad = interpolate(s, [0, 1], [70, 0]);
	const L = 70;
	const corner = (x: number, y: number, sx: number, sy: number) => <path d={`M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`} fill="none" stroke={COLORS.accent} strokeWidth={7} strokeLinecap="round" />;
	const x0 = r.x - pad;
	const y0 = r.y - pad;
	const x1 = r.x + r.w + pad;
	const y1 = r.y + r.h + pad;
	const scanDur = Math.max(10, (durationInFrames - 14) / props.passes);
	const k = (f - 6) / scanDur;
	const pass = Math.floor(k);
	const u = k - pass;
	const scanY = pass % 2 === 0 ? r.y + u * r.h : r.y + (1 - u) * r.h;
	const scanning = f > 6 && pass < props.passes;
	const label = props.label ? [...props.label].slice(0, Math.max(0, Math.floor((f - 10) / 2))).join('') : '';
	return (
		<>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{corner(x0, y0, 1, 1)}
				{corner(x1, y0, -1, 1)}
				{corner(x0, y1, 1, -1)}
				{corner(x1, y1, -1, -1)}
				{scanning ? (
					<>
						<defs>
							<linearGradient id="scan-tail" x1="0" y1={pass % 2 === 0 ? 1 : 0} x2="0" y2={pass % 2 === 0 ? 0 : 1}>
								<stop offset="0" stopColor={COLORS.accent} stopOpacity={0.45} />
								<stop offset="1" stopColor={COLORS.accent} stopOpacity={0} />
							</linearGradient>
						</defs>
						<rect x={r.x} y={pass % 2 === 0 ? scanY - 120 : scanY} width={r.w} height={120} fill="url(#scan-tail)" />
						<rect x={r.x} y={scanY - 2} width={r.w} height={4} fill="#BFFFF5" />
					</>
				) : null}
			</svg>
			{props.label ? (
				<div dir="rtl" style={{position: 'absolute', left: r.x, top: Math.max(160, y0 - 70), fontFamily: FONT_FAMILY, fontSize: 34, fontWeight: 700, color: COLORS.accent, background: 'rgba(5,11,20,0.75)', padding: '6px 18px', borderRadius: 10}}>
					{label}
				</div>
			) : null}
		</>
	);
});
