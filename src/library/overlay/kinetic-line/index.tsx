import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {KineticText} from '../../../primitives';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div dir="rtl" data-qa-text="kinetic-line" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.65, textAlign: 'center', opacity: out}}>
			<KineticText text={props.text} accent={props.accent} style={props.style} fontSize={props.size} color={props.muted ? COLORS.textMuted : COLORS.text} />
		</div>
	);
});
