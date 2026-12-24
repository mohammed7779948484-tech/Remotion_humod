
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «radial-ripple-phone-chips»: rings breathe out of phase, the screen scrolls, chips pop then float. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cx = 540;
	const cy = 970;
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY}}>
			{[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: cx, top: cy, width: 520 + i * 200, height: 520 + i * 200, translate: '-50% -50%', borderRadius: '50%', border: `2px solid rgba(45,212,191,${0.35 - i * 0.07})`, scale: String(1 + 0.04 * Math.sin(f / 14 - i * 0.9))}} />)}
			<div style={{position: 'absolute', left: cx - 170, top: cy - 340, width: 340, height: 680, borderRadius: 56, background: '#0A121F', border: '10px solid #1F3A5F', overflow: 'hidden', opacity: prog(f, 0, 8)}}>
				{props.screen ? (
					<Img src={props.screen.startsWith('http') ? props.screen : staticFile(props.screen)} style={{width: '100%', translate: `0 ${-f * 2}px`}} />
				) : (
					<div style={{translate: `0 ${-(f * 2) % 140}px`}}>
						{Array.from({length: 9}, (_, i) => <div key={i} style={{margin: '18px 16px', height: 104, borderRadius: 18, background: i % 3 === 0 ? COLORS.accentSoft : COLORS.surfaceRaised}} />)}
					</div>
				)}
			</div>
			{props.chips.map((c, i) => {
				const s = springAt(f, fps, 'bouncy', Math.round((0.5 + i * 0.25) * fps));
				const right = i % 2 === 0;
				const row = Math.floor(i / 2);
				return <div key={i} style={{position: 'absolute', [right ? 'right' : 'left']: 50, top: cy - 260 + row * 200 + Math.sin(f / 16 + i) * 8, padding: '18px 34px', borderRadius: RADIUS.pill, background: '#FFFFFF', color: COLORS.phoneInk, fontSize: 42, fontWeight: 800, scale: String(s), boxShadow: '0 12px 30px rgba(0,0,0,0.35)'}}>{c}</div>;
			})}
		</AbsoluteFill>
	);
});
