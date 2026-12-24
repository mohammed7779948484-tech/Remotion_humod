
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «page-waterfall-wall»: differential, opposite, endless scroll on a wall tilted back; slow push. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const src = props.src.startsWith('http') ? props.src : staticFile(props.src);
	const colW = 1180 / props.columns;
	const push = lerp(1, 1.12, f / durationInFrames);
	const h = props.pageHeight * (colW / 1080);
	return (
		<AbsoluteFill style={{perspective: 1400, overflow: 'hidden', opacity: prog(f, 0, 10)}}>
			<div style={{position: 'absolute', left: -50, top: 160, width: 1180, height: 1500, transform: `rotateX(28deg) scale(${push})`, transformOrigin: '50% 30%', display: 'flex', gap: 18}}>
				{Array.from({length: props.columns}, (_, c) => {
					const dir = c % 2 === 0 ? 1 : -1;
					const speed = 3 + c * 0.8;
					const off = (((f * speed * dir) % h) + h) % h;
					return (
						<div key={c} style={{position: 'relative', width: colW - 18, height: 1500, overflow: 'hidden', borderRadius: 18}}>
							{[0, 1, 2].map((k) => <Img key={k} src={src} style={{position: 'absolute', left: 0, width: '100%', height: h, top: -off + (k - 1) * h, objectFit: 'cover'}} />)}
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', inset: 0, zIndex: 5, background: 'linear-gradient(#0B1728 0%, rgba(11,23,40,0) 25%, rgba(11,23,40,0) 70%, #0B1728 100%)'}} />
		</AbsoluteFill>
	);
});
