import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const ROW = 120;
const TONES = [COLORS.accent, '#5B8DEF', '#F2C14E', '#E879F9', '#34D399', '#FB923C'];

/** video-shotcraft «beat-step-list-theme-cycle»: three channels (row, colour, field) locked on one beat. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const per = props.every * fps;
	const k = Math.min(props.steps.length - 1, Math.floor(f / per));
	const local = f - k * per;
	const slide = interpolate(local, [0, 6], [1, 0], {...clamp, easing: EASE.snap});
	const pos = k - slide * (k > 0 ? 1 : 0);
	const tone = TONES[k % TONES.length];
	const enter = springAt(f, fps, 'smooth');
	return (
		<div dir="rtl" data-qa-box="beat-steps" style={{position: 'absolute', left: 110, width: 860, top: PLACEMENT_Y[props.y] - 300, height: 600, overflow: 'hidden', fontFamily: FONT_FAMILY, opacity: enter, maskImage: 'linear-gradient(to bottom, transparent, #000 25%, #000 75%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 25%, #000 75%, transparent)'}}>
			<div style={{position: 'absolute', left: 30, right: 30, top: 300 - ROW / 2, height: ROW, borderRadius: RADIUS.pill, background: tone, opacity: 0.22}} />
			<div style={{position: 'absolute', left: 30, right: 30, top: 300 - ROW / 2, height: ROW, borderRadius: RADIUS.pill, border: `3px solid ${tone}`}} />
			{props.steps.map((s, i) => {
				const top = 300 - ROW / 2 + (i - pos) * ROW;
				const on = i === k;
				return (
					<div key={i} style={{position: 'absolute', left: 60, right: 60, top, height: ROW, display: 'flex', alignItems: 'center', gap: 28, fontSize: on ? 56 : 44, fontWeight: on ? 900 : 600, color: on ? COLORS.text : COLORS.textMuted}}>
						<span style={{fontSize: 36, fontWeight: 800, color: on ? tone : COLORS.textMuted, minWidth: 40}}>{(i + 1).toLocaleString('ar-EG')}</span>
						{s}
					</div>
				);
			})}
		</div>
	);
});
