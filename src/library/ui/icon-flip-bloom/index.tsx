
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «ui-to-brand-morph» (icon-flip-bloom): flip to an edge, bloom into the mark, slash, wordmark. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const flip = prog(f, 4, 14, EASE.in);
	const bloom = prog(f, 14, 26, EASE.out);
	const slash = prog(f, 22, 30, EASE.out);
	const words = props.name.split(/\s+/);
	return (
		<div dir="rtl" data-qa-box="icon-flip-bloom" style={{position: 'absolute', left: 0, right: 0, top: 640, height: 640, fontFamily: FONT_FAMILY, perspective: 1200}}>
			<div style={{position: 'absolute', left: 540 - 130, top: 100, width: 260, height: 260, borderRadius: 64, background: f < 14 ? COLORS.surfaceRaised : COLORS.accent, border: `3px solid ${COLORS.stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, transform: f < 14 ? `rotateY(${flip * 90}deg)` : `rotateY(${(1 - bloom) * 90}deg)`}}>
				{f < 14 ? props.icon : props.mark}
				<div style={{position: 'absolute', left: -20, top: 110, width: 300 * slash, height: 18, background: '#F59E0B', rotate: '-30deg', borderRadius: 9, opacity: slash}} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontSize: 120, fontWeight: 900, color: COLORS.text}}>
				{words.map((w, i) => {
					const t = prog(f, 28 + i * 4, 36 + i * 4, EASE.out);
					return <span key={i} style={{display: 'inline-block', marginLeft: 20, opacity: t, translate: `0 ${(1 - t) * -50}px`}}>{w}</span>;
				})}
			</div>
		</div>
	);
});
