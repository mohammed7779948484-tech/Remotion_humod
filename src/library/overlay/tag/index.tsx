import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {Tag} from '../../../primitives';
import schema from './schema';

export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = springAt(f, fps, 'bouncy');
	const out = interpolate(f, [durationInFrames - 6, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: props.x, top: props.y, translate: '-50% -50%', scale: String(0.5 + 0.5 * s), opacity: Math.min(1, s * 2) * out}}>
			<Tag tone={props.tone} style={{fontSize: 40, padding: '10px 28px'}}>
				{props.text}
			</Tag>
		</div>
	);
});
