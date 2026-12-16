import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {HamoudiActor} from '../../character/HamoudiActor';
import {ScreenText} from '../../primitives/text/ScreenText';
import {COLORS, FONT_FAMILY, SAFE} from '../../tokens';
import type {CustomShotProps} from '../types';
import {exampleCounterPropsSchema} from './schema';

/**
 * Example custom shot: a big number counting (e.g. «من 22 دولار إلى 0»).
 * Shows the contract: it receives the scene + its own validated props, uses tokens and primitives,
 * and may use Hamoudi through HamoudiActor. Copy src/custom-shots/_template to start a new one.
 */
export const ExampleCounter: React.FC<CustomShotProps> = ({scene, props}) => {
	const p = exampleCounterPropsSchema.parse(props);
	const frame = useCurrentFrame();
	const v = interpolate(frame, [8, 40], [p.from, p.to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.exp)});
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', top: SAFE.text.top + 40, left: SAFE.text.left}}>
				<ScreenText value={scene.screen} />
			</div>
			<div dir="rtl" style={{position: 'absolute', top: 780, left: SAFE.text.left, right: SAFE.text.left, display: 'flex', justifyContent: 'center'}}>
			<div data-qa-text="counter" style={{textAlign: 'center', fontFamily: FONT_FAMILY, color: COLORS.text}}>
				<div style={{fontSize: 260, fontWeight: 900, lineHeight: 1, color: COLORS.accent, fontVariantNumeric: 'tabular-nums'}}>{Math.round(v)}</div>
				<div style={{fontSize: 56, fontWeight: 800}}>{p.unit}</div>
				{p.caption ? <div style={{fontSize: 40, color: COLORS.textMuted, marginTop: 16}}>{p.caption}</div> : null}
			</div>
			</div>
			<HamoudiActor expression={scene.hamoudi.expression} action={scene.hamoudi.action} placement="left" />
		</AbsoluteFill>
	);
};
