import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const N = 48;
const noise = (a: number) => {
	const x = Math.sin(a * 91.17) * 43758.5453;
	return x - Math.floor(x);
};

/** video-shotcraft «voice-waveform-live»: talk → pause → talk → submit collapse. The speech envelope follows the words. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const words = props.text.trim().split(/\s+/);
	const talkEnd = durationInFrames - 0.8 * fps;
	const shown = Math.min(words.length, Math.floor(interpolate(f, [8, talkEnd], [0, words.length], clamp)));
	const speaking = f > 6 && f < talkEnd && Math.sin(f / 9) > -0.6;
	const collapse = interpolate(f, [talkEnd + 6, talkEnd + 16], [1, 0], {...clamp, easing: EASE.inOut});
	const enter = springAt(f, fps, 'smooth');
	return (
		<div dir="rtl" data-qa-box="voice-wave" style={{position: 'absolute', left: 80, right: 80, top: PLACEMENT_Y[props.y] - 160, fontFamily: FONT_FAMILY, opacity: enter}}>
			<div style={{fontSize: 44, fontWeight: 700, color: COLORS.text, minHeight: 130, textAlign: 'center', lineHeight: 1.35}}>{words.slice(0, shown).join(' ')}</div>
			<div style={{margin: '14px auto 0', width: interpolate(collapse, [0, 1], [130, 860]), height: 130, borderRadius: RADIUS.pill, background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, overflow: 'hidden'}}>
				{collapse > 0.15
					? Array.from({length: N}, (_, i) => {
							const mid = 1 - Math.abs(i - N / 2) / (N / 2);
							const live = speaking ? 0.25 + noise(i * 3 + Math.floor(f / 2)) * 0.75 : 0.06;
							const h = Math.max(6, 90 * live * (0.35 + 0.65 * mid) * collapse);
							return <span key={i} style={{width: 7, height: h, borderRadius: 4, background: i % 9 === 0 ? COLORS.accent : COLORS.textMuted}} />;
						})
					: <span style={{width: 34, height: 34, borderRadius: 34, background: COLORS.accent}} />}
			</div>
		</div>
	);
});
