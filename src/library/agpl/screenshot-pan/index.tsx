/*
 * Hamoudi wrapper for OpenMontage ScreenshotScene. AGPL-3.0 (see ../_openmontage/NOTICE.md and LICENSE).
 */
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, EASE, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {ScreenshotScene, type ScreenshotStep} from '../_openmontage/ScreenshotScene';
import schema from './schema';

export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const appear = interpolate(f, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out});
	const out = interpolate(f, [durationInFrames - 8, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div
			data-qa-box="screenshot-pan"
			style={{position: 'absolute', inset: 0, scale: String(props.scale * (0.96 + 0.04 * appear)), opacity: appear * out, borderRadius: RADIUS.xl, overflow: 'hidden', boxShadow: `0 0 0 3px ${COLORS.stroke}, 0 60px 120px -40px rgba(2,8,16,0.9)`}}
		>
			<ScreenshotScene backgroundImage={props.image} backgroundSize={props.imageSize} steps={props.steps as ScreenshotStep[]} accentColor={COLORS.accent} />
		</div>
	);
});
