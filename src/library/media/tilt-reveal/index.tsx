
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {EASE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «overhead-camera-moves» (tilt-reveal): pitch from overhead to square, with the page settling forward. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const t = prog(f, 0, 40, EASE.out);
	const src = props.src.startsWith('http') ? props.src : staticFile(props.src);
	return (
		<AbsoluteFill style={{perspective: 1500}}>
			<div style={{position: 'absolute', left: 90, top: 260, width: 900, height: 1400, transformOrigin: '50% 100%', transform: `rotateX(${lerp(68, 0, t)}deg) translateZ(${lerp(-300, 0, t)}px)`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', opacity: prog(f, 0, 6)}}>
				<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
				<div style={{position: 'absolute', inset: 0, background: `linear-gradient(rgba(11,23,40,${0.6 * (1 - t)}), transparent)`}} />
			</div>
		</AbsoluteFill>
	);
});
