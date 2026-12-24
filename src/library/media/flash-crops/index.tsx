
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

import {defineComponent} from '../../../engine/kit';


import schema from './schema';


/** video-shotcraft «beat-cut-moves» (flash-freeze triple): three white flashes, three crops, settle on the close-up. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const k = f < 8 ? 0 : f < 16 ? 1 : 2;
	const z = [1, 1.7, 2.8][k];
	const since = f - [0, 8, 16][k];
	const flash = Math.exp(-since / 2.2);
	const src = props.src.startsWith('http') ? props.src : staticFile(props.src);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img src={src} style={{position: 'absolute', left: 90, top: 210, width: 900, height: 1500, objectFit: 'cover', objectPosition: 'top', borderRadius: 24, transformOrigin: `${props.x * 100}% ${props.y * 100}%`, scale: String(z)}} />
			<AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.9}} />
		</AbsoluteFill>
	);
});
