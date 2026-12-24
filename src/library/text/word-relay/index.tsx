
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {card, outQuint, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «word-relay-filmstrip»: the strip steps only on the word change; noun fixed, verb relayed. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const step = props.every * fps;
	let pos = 0;
	for (let i = 1; i < props.verbs.length; i++) pos += outQuint((f - i * step) / 10);
	const k = Math.round(pos);
	const H = 300;
	return (
		<div dir="rtl" data-qa-box="word-relay" style={{position: 'absolute', left: 60, width: 960, top: 520, height: 880, fontFamily: FONT_FAMILY, opacity: prog(f, 0, 8)}}>
			<div style={{position: 'absolute', left: 0, width: 420, top: 0, height: 880, overflow: 'hidden', maskImage: 'linear-gradient(transparent, #000 25%, #000 75%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 25%, #000 75%, transparent)'}}>
				{props.verbs.map((_, i) => {
					const d = i - pos;
					const src = props.images[i];
					return (
						<div key={i} style={{...card({position: 'absolute', left: 30, width: 360, height: H - 30, top: 440 - (H - 30) / 2 + d * H, overflow: 'hidden', background: i % 2 ? '#E9EDF3' : COLORS.surfaceRaised}), filter: `brightness(${1 - Math.min(0.6, Math.abs(d) * 0.5)}) blur(${Math.min(4, Math.abs(d) * 3)}px)`}}>
							{src ? <Img src={src.startsWith('http') ? src : staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: i % 2 ? COLORS.phoneInk : COLORS.text}}>{props.verbs[i]}</div>}
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', right: 0, width: 520, top: 440 - 70, textAlign: 'right', fontSize: 96, fontWeight: 900, lineHeight: 1.2}}>
				<div style={{color: COLORS.textMuted, fontSize: 60}}>{props.noun}</div>
				<div style={{color: COLORS.accent}}>{props.verbs[k]}</div>
			</div>
		</div>
	);
});
