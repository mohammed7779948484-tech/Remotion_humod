/* Hamoudi wrapper for OpenMontage TerminalScene. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {TerminalScene, type TerminalStep} from '../_openmontage/TerminalScene';
import schema from './schema';

export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const op = interpolate(f, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div data-qa-box="terminal" style={{position: 'absolute', inset: 0, scale: String(props.scale), opacity: op, borderRadius: RADIUS.xl, overflow: 'hidden'}}>
			<TerminalScene title={props.title} steps={props.steps as TerminalStep[]} accentColor={COLORS.accent} backgroundColor={COLORS.navy} />
		</div>
	);
});
