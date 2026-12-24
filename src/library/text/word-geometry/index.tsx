
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, outQuint, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «word-relay-geometry»: each word gets a different geometric relay; never two at once. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const n = props.words.length;
	const per = durationInFrames / n;
	const k = Math.min(n - 1, Math.floor(f / per));
	const t = f - k * per;
	const y = PLACEMENT_Y[props.y];
	const out = k < n - 1 ? prog(t, per - 6, per) : 0;
	const kind = k % 3;
	const R = 230;
	return (
		<div data-qa-text="word-geometry" style={{position: 'absolute', left: 0, right: 0, top: y - 300, height: 600}}>
			<svg width={1080} height={600} style={{position: 'absolute', inset: 0}}>
				{kind === 0 ? (
					<>
						<circle cx={540} cy={300} r={R * lerp(1.3, 1, outQuint(t / 20))} fill="none" stroke={COLORS.textMuted} strokeWidth={2} strokeDasharray="10 12" transform={`rotate(${t * 0.8} 540 300)`} opacity={0.7 * (1 - out)} />
						<circle cx={540 + Math.cos(t / 7) * R} cy={300 + Math.sin(t / 7) * R} r={9} fill={COLORS.accent} opacity={1 - out} />
					</>
				) : kind === 1 ? (
					[0, 1, 2].map((j) => <circle key={j} cx={540} cy={300} r={R * (0.8 + j * 0.12) * lerp(1, 0.92, prog(t, 20, 30))} fill="none" stroke={COLORS.accent} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, j * 4, 14 + j * 4)} opacity={0.6 * (1 - out)} />)
				) : null}
			</svg>
			<div dir="rtl" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, color: COLORS.text, opacity: prog(t, 0, 6) * (1 - out), scale: String(lerp(1, 0.86, out))}}>
				<span style={kind === 2 ? {backgroundImage: `linear-gradient(100deg, #FFFFFF 30%, #B9C6D6 45%, #FFFFFF ${lerp(-20, 130, prog(t, 4, 26))}%, #FFFFFF 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : undefined}>{props.words[k]}</span>
			</div>
		</div>
	);
});
