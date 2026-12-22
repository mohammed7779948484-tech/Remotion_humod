import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «brace-expand»: the clip width is bound to the braces' inner edges, or the braces become decoration. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const caret = f < 6;
	const open = f >= 6 ? springAt(f, fps, 'bouncy', 14) : 0;
	const scale = f < 6 ? 0.4 : interpolate(open, [0, 1], [0.4, 1]);
	const half = interpolate(open, [0, 1], [0, 400]);
	const spacing = interpolate(f, [40, 64], [0, 0.02], {...clamp, easing: EASE.inOut});
	const brace: React.CSSProperties = {position: 'absolute', top: '50%', fontSize: props.size * 1.2, fontWeight: 300, color: COLORS.accent, scale: String(scale), translate: '0 -55%'};
	return (
		<div data-qa-text="brace-reveal" style={{position: 'absolute', left: 0, right: 0, top: PLACEMENT_Y[props.y] - props.size, height: props.size * 2, fontFamily: FONT_FAMILY}}>
			{caret ? <div style={{position: 'absolute', left: 537, top: props.size * 0.4, width: 6, height: props.size * 1.2, background: COLORS.accent, opacity: Math.floor(f / 3) % 2 ? 0.2 : 1}} /> : null}
			{!caret ? (
				<>
					<span style={{...brace, left: 540 - half - props.size * 0.5}}>{'{'}</span>
					<span style={{...brace, left: 540 + half}}>{'}'}</span>
					<div style={{position: 'absolute', left: 540 - half, width: half * 2, top: 0, height: '100%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<span dir="auto" style={{whiteSpace: 'nowrap', fontSize: props.size, fontWeight: 900, color: COLORS.text, letterSpacing: `${spacing}em`}}>{props.text}</span>
					</div>
				</>
			) : null}
		</div>
	);
});
