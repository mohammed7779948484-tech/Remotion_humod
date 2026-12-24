
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «doc-park-left-pill-deal», RTL: the document parks to the RIGHT edge, the pills come on the left. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const park = prog(f, 8, 22, EASE.inOut);
	return (
		<div dir="rtl" data-qa-box="park-and-deal" style={{position: 'absolute', left: 0, right: 0, top: 480, height: 960, fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', top: 80, width: 640, height: 820, left: lerp(220, 1080 - 640 * 0.35, park), scale: String(lerp(1, 0.92, park)), borderRadius: RADIUS.lg, background: '#F7F8FA', boxShadow: '0 30px 80px rgba(0,0,0,0.45)', padding: 50, boxSizing: 'border-box', opacity: prog(f, 0, 6)}}>
				<div style={{fontSize: 48, fontWeight: 900, color: COLORS.phoneInk}}>{props.doc}</div>
				{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{height: 22, borderRadius: 11, background: '#E3E7EE', marginTop: 34, width: `${90 - (i % 3) * 15}%`}} />)}
			</div>
			{props.points.map((pt, i) => {
				const at = Math.round((0.8 + i * 0.8) * fps);
				const s = springAt(f, fps, 'bouncy', at);
				const words = pt.caption.split(/\s+/).filter(Boolean);
				return (
					<div key={i} style={{position: 'absolute', left: 80, width: 560, top: 120 + i * 260}}>
						<div style={{display: 'inline-block', padding: '16px 34px', borderRadius: RADIUS.pill, background: '#FFFFFF', border: `3px solid ${COLORS.accent}`, fontSize: 44, fontWeight: 900, color: COLORS.phoneInk, scale: String(s), opacity: Math.min(1, s * 2)}}>{pt.pill}</div>
						<div style={{marginTop: 18, fontSize: 36, fontWeight: 600}}>
							{words.map((w, j) => <span key={j} style={{color: f > at + 8 + j * 3 ? COLORS.text : 'rgba(159,176,198,0.25)'}}>{w} </span>)}
						</div>
					</div>
				);
			})}
		</div>
	);
});
