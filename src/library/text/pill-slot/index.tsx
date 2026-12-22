import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, SAFE, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «pill-slot-cycle»: the stem is nailed down; eyes stay on the slot. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const step = props.every * fps;
	const start = 0.4 * fps;
	const n = props.items.length + (props.final ? 1 : 0);
	const k = Math.max(0, Math.min(n - 1, Math.floor((f - start) / step)));
	const local = f - start - k * step;
	const inP = interpolate(local, [0, 8], [0, 1], {...clamp, easing: EASE.out});
	const outP = k < n - 1 ? interpolate(local, [step - 6, step], [0, 1], {...clamp, easing: EASE.inOut}) : 0;
	const isFinal = props.final !== undefined && k === n - 1;
	const label = isFinal ? (props.final as string) : props.items[k];
	const enter = springAt(f, fps, 'smooth');
	return (
		<div dir="rtl" data-qa-text="pill-slot" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.8, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: props.size * 0.28, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, color: COLORS.text, opacity: enter}}>
			<span>{props.stem}</span>
			<span
				style={{
					display: 'inline-block',
					padding: isFinal ? 0 : `${props.size * 0.08}px ${props.size * 0.34}px`,
					borderRadius: RADIUS.pill,
					background: isFinal ? 'transparent' : COLORS.accentSoft,
					border: isFinal ? 'none' : `2px solid ${COLORS.accent}`,
					color: isFinal ? COLORS.accent : COLORS.text,
					opacity: f < start ? 0 : inP * (1 - outP),
					translate: `0 ${(1 - inP) * 40 - outP * 60}px`,
					filter: inP < 0.98 ? `blur(${(1 - inP) * 10}px)` : outP > 0 ? `blur(${outP * 8}px)` : undefined,
					whiteSpace: 'nowrap',
				}}
			>
				{label}
			</span>
		</div>
	);
});
