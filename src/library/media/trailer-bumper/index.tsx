
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «trailer-grammar-moves» (trailer-bumper): 3 × 9f fast cuts, black silence, then the title. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const k = Math.floor(f / 9);
	const S = (p: string) => (p.startsWith('http') ? p : staticFile(p));
	const title = prog(f, 42, 52, EASE.out);
	return (
		<AbsoluteFill dir="rtl" style={{background: '#000', fontFamily: FONT_FAMILY}}>
			{k < 3 ? <Img src={S(props.shots[k])} style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(1.1 + (f % 9) * 0.01), transformOrigin: ['30% 20%', '70% 50%', '50% 80%'][k]}} /> : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', fontSize: 110, fontWeight: 900, color: '#FFFFFF', opacity: title, letterSpacing: 0, scale: String(lerp(1.08, 1, title))}}>{props.title}</div>
		</AbsoluteFill>
	);
});
