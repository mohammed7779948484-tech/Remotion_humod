
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «theme-switch-moves» (theme-sweep): a slanted boundary with a light line re-skins the frame in place. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const t = prog(f, 2, 26, EASE.inOut);
	const x = props.from === 'right' ? lerp(1500, -500, t) : lerp(-500, 1500, t);
	const skew = 1920 * Math.tan((15 * Math.PI) / 180);
	const covered = props.from === 'right' ? `polygon(${x}px 0, 1080px 0, 1080px 1920px, ${x - skew}px 1920px)` : `polygon(0 0, ${x}px 0, ${x - skew}px 1920px, 0 1920px)`;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{clipPath: covered, background: props.tint === 'dark' ? 'rgba(2,6,14,0.55)' : 'rgba(240,244,250,0.35)', mixBlendMode: props.tint === 'dark' ? 'multiply' : 'screen'}} />
			{t > 0 && t < 1 ? <div style={{position: 'absolute', left: x - skew / 2 - 3, top: -100, width: 6, height: 2120, background: '#E6FFFA', boxShadow: '0 0 30px 10px rgba(45,212,191,0.6)', rotate: '15deg', transformOrigin: '50% 50%'}} /> : null}
		</AbsoluteFill>
	);
});
