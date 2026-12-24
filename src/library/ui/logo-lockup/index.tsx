
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «logo-shrink-wordmark-lockup» (the shotcraft logo itself is not used: the icon is a prop). */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const shrink = prog(f, 0, 12, EASE.in);
	const icon = springAt(f, fps, 'bouncy', 12);
	const slide = prog(f, 22, 34, EASE.inOut);
	const words = props.name.split(/\s+/);
	return (
		<div dir="rtl" data-qa-box="logo-lockup" style={{position: 'absolute', left: 0, right: 0, top: 700, height: 520, fontFamily: FONT_FAMILY}}>
			{f < 14 ? (
				<svg width={1080} height={520} style={{position: 'absolute', inset: 0}}>
					<circle cx={540} cy={220} r={lerp(420, 24, shrink)} fill={shrink > 0.9 ? '#FFFFFF' : 'none'} stroke={COLORS.accent} strokeWidth={lerp(18, 40, shrink)} strokeDasharray={`${lerp(2200, 160, shrink)} 60`} style={{filter: 'drop-shadow(0 0 20px #2DD4BF)'}} />
				</svg>
			) : (
				<div style={{position: 'absolute', left: 540 - 90 + slide * 220, top: 130, width: 180, height: 180, borderRadius: 48, background: COLORS.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, scale: String(icon)}}>{props.icon}</div>
			)}
			<div style={{position: 'absolute', right: 540 + 120 - slide * 220, top: 150, fontSize: 120, fontWeight: 900, color: COLORS.text, whiteSpace: 'nowrap', opacity: slide > 0 ? 1 : 0}}>
				{words.map((w, i) => {
					const t = prog(f, 28 + i * 4, 38 + i * 4, EASE.out);
					return <span key={i} style={{display: 'inline-block', marginLeft: 20, opacity: t, translate: `${(1 - t) * -60}px 0`}}>{w}</span>;
				})}
			</div>
			{props.tagline ? <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 48, fontWeight: 700, color: COLORS.accent, opacity: prog(f, 44, 54)}}>{props.tagline}</div> : null}
		</div>
	);
});
