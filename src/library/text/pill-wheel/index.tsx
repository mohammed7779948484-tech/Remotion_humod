
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, outQuint, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «pill-chip-slot-cycle-handled»: the pill width follows the measured word (estimated per letter here), ghosts at 13 %. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const step = props.every * fps;
	let pos = 0;
	for (let i = 1; i < props.words.length; i++) pos += outQuint((f - 0.4 * fps - (i - 1) * step) / 12);
	const lineH = props.size * 1.3;
	const wOf = (w: string) => [...w].length * props.size * 0.52 + props.size * 0.7;
	const k = Math.floor(pos);
	const width = lerp(wOf(props.words[k]), wOf(props.words[Math.min(props.words.length - 1, k + 1)]), pos - k);
	return (
		<div dir="rtl" data-qa-text="pill-wheel" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - lineH / 2, height: lineH, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: props.size * 0.25, fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: props.size, color: COLORS.text, opacity: prog(f, 0, 8)}}>
			{props.before ? <span>{props.before}</span> : null}
			<span style={{position: 'relative', width, height: lineH, borderRadius: RADIUS.pill, background: '#060D18', border: `2px solid ${COLORS.accent}`, overflow: 'visible'}}>
				{props.words.map((w, i) => {
					const d = i - pos;
					if (Math.abs(d) > 1.4) return null;
					const inPill = Math.abs(d) < 0.5;
					return (
						<span key={i} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', lineHeight: `${lineH}px`, translate: `0 ${d * lineH}px`, opacity: inPill ? 1 - Math.abs(d) : 0.13, color: inPill ? COLORS.text : COLORS.textMuted, whiteSpace: 'nowrap'}}>
							{w}
						</span>
					);
				})}
			</span>
			{props.after ? <span>{props.after}</span> : null}
		</div>
	);
});
