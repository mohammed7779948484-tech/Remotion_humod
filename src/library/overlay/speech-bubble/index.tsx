import {interpolate, useCurrentFrame} from 'remotion';
import {defineComponent} from '../../../engine/kit';
import {SpeechBubble} from '../../../primitives';
import schema from './schema';

export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const out = interpolate(f, [durationInFrames - 6, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: props.x, top: props.y, opacity: out}}>
			<SpeechBubble text={props.text} tail={props.tail} fontSize={64} />
		</div>
	);
});
