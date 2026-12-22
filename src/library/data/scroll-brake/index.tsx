import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ROW = 110;
const VIEW = 660;

/** video-shotcraft «scroll-brake-moves»: exponential deceleration, exact stop, the target lifts; the reticle locks on the stop frame. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const stopAt = Math.round(1.25 * fps);
	const loops = props.items.length * 2;
	const total = (loops + props.target) * ROW;
	const t = Math.min(1, f / stopAt);
	const k = 5;
	const p = (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));
	const scroll = p * total;
	const stopped = f >= stopAt;
	const lift = springAt(f, fps, 'bouncy', stopAt);
	const n = props.items.length;
	const rows = [];
	const first = Math.floor(scroll / ROW) - 3;
	for (let r = first; r < first + 10; r++) {
		const idx = ((r % n) + n) % n;
		const top = r * ROW - scroll + VIEW / 2 - ROW / 2;
		const isT = stopped && r === loops + props.target;
		rows.push(
			<div key={r} style={{position: 'absolute', left: 0, right: 0, top, height: ROW - 14, borderRadius: RADIUS.md, background: isT ? COLORS.accentSoft : COLORS.surface, border: `2px solid ${isT ? COLORS.accent : COLORS.stroke}`, display: 'flex', alignItems: 'center', padding: '0 34px', fontSize: 44, fontWeight: 700, color: COLORS.text, scale: isT ? String(1 + lift * 0.05) : undefined, filter: stopped ? undefined : `blur(${Math.min(6, (1 - p) * 10)}px)`}}>
				{props.items[idx]}
			</div>,
		);
	}
	const bite = interpolate(f, [stopAt, stopAt + 5], [1.5, 1], {...clamp, easing: EASE.snap});
	return (
		<div dir="ltr" data-qa-box="scroll-brake" style={{position: 'absolute', left: 110, width: 860, top: PLACEMENT_Y[props.y] - VIEW / 2, height: VIEW, overflow: 'hidden', fontFamily: FONT_FAMILY, maskImage: 'linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)'}}>
			{rows}
			{stopped ? <div style={{position: 'absolute', left: -6, right: -6, top: VIEW / 2 - ROW / 2 - 8, height: ROW + 2, border: `4px solid ${COLORS.accent}`, borderRadius: RADIUS.md + 4, scale: String(bite), opacity: interpolate(f, [stopAt, stopAt + 3], [0, 1], clamp)}} /> : null}
		</div>
	);
});
