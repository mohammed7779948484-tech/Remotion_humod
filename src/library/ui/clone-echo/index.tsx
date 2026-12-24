
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, inQuad, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «cloner-depth-echo»: clones appear at once (a copy, not an animation), then accelerate back. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const out = f >= 9 ? 1 : 0;
	const back = inQuad(prog(f, durationInFrames * 0.55, durationInFrames * 0.55 + 10, EASE.linear));
	const bounce = springAt(f, fps, 'bouncy', Math.round(durationInFrames * 0.55 + 10));
	const y = PLACEMENT_Y[props.y];
	return (
		<div dir="rtl" data-qa-box="clone-echo" style={{position: 'absolute', left: 0, right: 0, top: y - 300, height: 600, fontFamily: FONT_FAMILY}}>
			{Array.from({length: props.count}, (_, i) => props.count - i).map((j) => (
				<div key={j} style={{...card({position: 'absolute', left: 340, top: 200, width: 400, height: 220}), translate: `${-j * 34 * out * (1 - back)}px ${-j * 26 * out * (1 - back)}px`, scale: String(1 - j * 0.04 * out * (1 - back)), opacity: out * (1 - back) * (0.5 - j * 0.04)}} />
			))}
			<div style={{...card({position: 'absolute', left: 340, top: 200, width: 400, height: 220, padding: 30, borderColor: COLORS.accent}), scale: String(f > durationInFrames * 0.55 + 10 ? 0.9 + bounce * 0.1 : 1), opacity: prog(f, 0, 6)}}>
				<div style={{fontSize: 52, fontWeight: 900, color: COLORS.text}}>{props.title}</div>
				<div style={{fontSize: 34, color: COLORS.textMuted, marginTop: 10}}>{props.body}</div>
			</div>
		</div>
	);
});
