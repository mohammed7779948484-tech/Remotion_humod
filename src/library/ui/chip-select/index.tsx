import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «chip-grid-single-select-blackout»: positions locked; only colour and opacity tell the choice. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const at = Math.round(props.pickAt * fps);
	const press = f >= at && f < at + 2;
	const chosen = f >= at + 2;
	const bounce = chosen ? 1 + 0.04 * Math.sin(Math.min(1, (f - at - 2) / 8) * Math.PI) : 1;
	const res = springAt(f, fps, 'smooth', at + 10);
	return (
		<div dir="rtl" data-qa-box="chip-select" style={{position: 'absolute', left: 80, right: 80, top: PLACEMENT_Y[props.y] - 160, fontFamily: FONT_FAMILY, textAlign: 'center'}}>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22}}>
				{props.chips.map((c, i) => {
					const s = springAt(f, fps, 'smooth', i * 4);
					const me = i === props.pick;
					const dim = chosen && !me ? interpolate(f, [at + 2, at + 10], [1, 0.18], clamp) : 1;
					return (
						<span key={i} style={{display: 'inline-block', padding: '22px 40px', borderRadius: RADIUS.pill, fontSize: 46, fontWeight: 800, background: me && press ? '#4A5A70' : me && chosen ? '#050B14' : COLORS.surface, color: COLORS.text, border: `2px solid ${me && chosen ? COLORS.accent : COLORS.stroke}`, opacity: s * dim, translate: `0 ${(1 - s) * 24}px`, scale: me ? String(bounce) : undefined}}>
							{c}
						</span>
					);
				})}
			</div>
			{props.result ? <div style={{marginTop: 40, fontSize: 44, fontWeight: 700, color: COLORS.accent, opacity: res, translate: `0 ${(1 - res) * 30}px`}}>{props.result}</div> : null}
		</div>
	);
});
