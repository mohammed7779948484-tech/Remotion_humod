
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {arNum, lerp, prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «chart-live-moves»: oscilloscope-stream, unit-dot-swarm-regroup and axis-rescale-shock. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y0 = PLACEMENT_Y[props.y] - 320;
	const W = 920;
	const H = 520;
	const label = props.label ? <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: H + 30, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: 46, fontWeight: 800, color: COLORS.text}}>{props.label}</div> : null;
	if (props.mode === 'stream') {
		const pts = Array.from({length: 90}, (_, i) => {
			const t = f - 90 + i;
			const spike = Math.exp(-Math.abs(t - 40) / 2) * 180;
			return `${(i / 89) * W},${H / 2 - Math.sin(t / 4) * 40 - Math.sin(t / 9) * 30 - spike}`;
		});
		return (
			<div data-qa-box="live-chart" style={{position: 'absolute', left: 80, width: W, top: y0, height: 640}}>
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<polyline points={pts.join(' ')} fill="none" stroke={COLORS.accent} strokeWidth={5} style={{filter: 'drop-shadow(0 0 10px #2DD4BF)'}} />
					<circle cx={W} cy={Number(pts[89].split(',')[1])} r={10} fill="#E6FFFA" />
				</svg>
				{label}
			</div>
		);
	}
	if (props.mode === 'swarm') {
		const act = prog(f, 10, 40, EASE.inOut);
		const form = prog(f, 44, 70, EASE.inOut);
		return (
			<div data-qa-box="live-chart" style={{position: 'absolute', left: 80, width: W, top: y0, height: 640}}>
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					{Array.from({length: props.count}, (_, i) => {
						const sx = rnd(i) * W;
						const sy = rnd(i + 3) * H;
						const gx = 200 + (i % 2 ? 520 : 0) + rnd(i + 5) * 160 - 80;
						const gy = H / 2 + rnd(i + 7) * 200 - 100;
						const c = 24;
						const gx2 = W / 2 - (c * 22) / 2 + (i % c) * 22;
						const gy2 = H / 2 - 60 + Math.floor(i / c) * 22;
						const x = lerp(lerp(sx, gx, act), gx2, form);
						const yy = lerp(lerp(sy, gy, act), gy2, form);
						return <circle key={i} cx={x} cy={yy} r={7} fill={i % 7 ? COLORS.accent : '#7CB8FF'} opacity={0.85} />;
					})}
				</svg>
				<div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: 110, fontWeight: 900, color: COLORS.text, opacity: prog(f, 66, 76)}}>{arNum(props.count)}</div>
				{label}
			</div>
		);
	}
	const vals = props.values;
	const last = vals.length - 1;
	const prevMax = Math.max(...vals.slice(0, last));
	const rescale = prog(f, 54, 70, EASE.out);
	const max = lerp(prevMax * 1.2, Math.max(...vals) * 1.1, rescale);
	const shoot = prog(f, 40, 52, EASE.out);
	const bw = W / vals.length;
	return (
		<div data-qa-box="live-chart" style={{position: 'absolute', left: 80, width: W, top: y0, height: 640, overflow: 'visible'}}>
			{[0.25, 0.5, 0.75, 1].map((g) => <div key={g} style={{position: 'absolute', left: 0, right: 0, top: H - g * H, height: 1, background: 'rgba(159,176,198,0.2)'}} />)}
			{vals.map((v, i) => {
				const grow = i === last ? shoot : prog(f, i * 3, i * 3 + 14, EASE.out);
				const h = (v / max) * H * grow;
				return <div key={i} style={{position: 'absolute', bottom: 640 - H, left: i * bw + bw * 0.18, width: bw * 0.64, height: h, borderRadius: 12, background: i === last ? COLORS.accent : '#3B82F6', opacity: i === last ? 1 : 0.7}} />;
			})}
			{label}
		</div>
	);
});
