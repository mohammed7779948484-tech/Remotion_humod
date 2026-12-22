import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import schema from './schema';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** video-shotcraft «document-typewriter-reveal» recipe, RTL: each line writes from the right edge with a caret on the newest one. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = springAt(f, fps, 'snappy');
	const per = 0.45 * fps;
	return (
		<div dir="rtl" data-qa-box="document-reveal" style={{position: 'absolute', left: 140, width: 800, top: PLACEMENT_Y[props.y] - 380, height: 760, borderRadius: RADIUS.lg, background: '#F7F8FA', boxShadow: '0 40px 90px rgba(0,0,0,0.45)', padding: '56px 60px', fontFamily: FONT_FAMILY, scale: String(0.9 + pop * 0.1), opacity: pop, boxSizing: 'border-box'}}>
			<div style={{fontSize: 52, fontWeight: 900, color: COLORS.phoneInk, marginBottom: 14}}>{props.title}</div>
			<div style={{height: 6, width: 120, background: COLORS.accent, borderRadius: 6, marginBottom: 40}} />
			{props.lines.map((l, i) => {
				const start = 0.5 * fps + i * per;
				const p = interpolate(f, [start, start + per * 0.9], [0, 1], {...clamp, easing: EASE.inOut});
				const chars = [...l];
				const shown = chars.slice(0, Math.round(p * chars.length)).join('');
				const active = p > 0 && p < 1;
				return (
					<div key={i} style={{position: 'relative', height: 64, marginBottom: 18}}>
						<div style={{position: 'absolute', insetInlineStart: 0, top: 16, height: 26, width: `${(1 - p) * 88 + 8}%`, borderRadius: 13, background: '#E3E7EE', opacity: 1 - p}} />
						<span style={{position: 'relative', fontSize: 38, fontWeight: 600, color: COLORS.phoneInk, lineHeight: '64px'}}>
							{shown}
							{active ? <span style={{display: 'inline-block', width: 4, height: 40, background: COLORS.accent, marginInlineStart: 4, verticalAlign: 'middle'}} /> : null}
						</span>
					</div>
				);
			})}
		</div>
	);
});
