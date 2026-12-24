
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «panel-grid-moves» (comic-panel-split): three slanted panels on three beats; the last eats the frame. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const src = props.src.startsWith('http') ? props.src : staticFile(props.src);
	const eat = prog(f, 30, 42, EASE.inOut);
	const polys = [
		`polygon(0 0, 100% 0, 100% 30%, 0 36%)`,
		`polygon(0 38%, 100% 32%, 100% 62%, 0 68%)`,
		`polygon(0 ${lerp(70, 0, eat)}%, 100% ${lerp(64, 0, eat)}%, 100% 100%, 0 100%)`,
	];
	const crops = [{s: 1.4, x: 30, y: 10}, {s: 2.1, x: 60, y: 40}, {s: 2.6, x: 50, y: 25}];
	return (
		<AbsoluteFill dir="rtl" style={{background: '#000', fontFamily: FONT_FAMILY}}>
			{[0, 1, 2].map((i) => {
				const on = f >= 3 + i * 9;
				if (!on) return null;
				const c = crops[i];
				return (
					<AbsoluteFill key={i} style={{clipPath: polys[i], zIndex: i === 2 ? 3 : 1}}>
						<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: `${c.x}% ${c.y}%`, scale: String(i === 2 ? lerp(c.s, 1.2, eat) : c.s), filter: i === 2 ? undefined : 'contrast(1.15)'}} />
						<div style={{position: 'absolute', right: 50, top: `${[12, 44, lerp(76, 80, eat)][i]}%`, padding: '10px 30px', background: '#FFE14D', color: '#111', fontSize: 70, fontWeight: 900, rotate: '-3deg', border: '5px solid #111'}}>{props.captions[i]}</div>
					</AbsoluteFill>
				);
			})}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, zIndex: 4, opacity: 1 - eat}}>
				<line x1={0} y1={1920 * 0.36} x2={1080} y2={1920 * 0.3} stroke="#000" strokeWidth={18} />
				<line x1={0} y1={1920 * 0.68} x2={1080} y2={1920 * 0.62} stroke="#000" strokeWidth={18} />
			</svg>
		</AbsoluteFill>
	);
});
