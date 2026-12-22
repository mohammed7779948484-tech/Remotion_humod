import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';



const CPS = 18;

/** video-shotcraft «typewriter-moves» (error-retype): the drama is in the three speeds. Characters, not words, so the Arabic shapes join as they are typed. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const A = [...props.first];
	const B = [...props.final];
	const t = f / fps;
	const typedA = Math.min(A.length, Math.floor(Math.max(0, t - 0.2) * CPS));
	const delStart = 0.2 + A.length / CPS + 0.6;
	const delEnd = delStart + A.length / 40;
	const retype = delEnd + 0.2;
	let text: string;
	if (t < delStart) text = A.slice(0, typedA).join('');
	else if (t < delEnd) text = A.slice(0, Math.max(0, A.length - Math.floor((t - delStart) * 40))).join('');
	else text = B.slice(0, Math.min(B.length, Math.floor(Math.max(0, t - retype) * CPS * 1.6))).join('');
	const blink = Math.floor(f / 8) % 2 === 0;
	const done = t > retype + B.length / (CPS * 1.6);
	return (
		<div dir="rtl" data-qa-text="typewriter-retype" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.9, textAlign: 'center', fontFamily: FONT_FAMILY}}>
			{props.kicker ? <div style={{fontSize: props.size * 0.42, fontWeight: 700, color: COLORS.textMuted, marginBottom: 10}}>{props.kicker}</div> : null}
			<div style={{fontSize: props.size, fontWeight: 900, color: done ? COLORS.accent : COLORS.text, lineHeight: 1.3, minHeight: props.size * 1.3}}>
				{text}
				<span style={{display: 'inline-block', width: 6, height: props.size * 0.9, background: COLORS.accent, marginInlineStart: 8, verticalAlign: 'middle', opacity: blink || !done ? 1 : 0}} />
			</div>
		</div>
	);
});
