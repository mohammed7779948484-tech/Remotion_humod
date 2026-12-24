
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «magician-card-flourish»: flash → spinning arc toward camera → hard freeze → pulse + sheen → copy. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const flash = f < 10 ? Math.sin((f / 10) * Math.PI) : 0;
	const t = prog(f, 8, 22, EASE.out);
	const spin = (1 - t) * 540;
	const frozen = f >= 22;
	const pulse = frozen ? Math.exp(-(f - 22) / 5) : 0;
	const sheen = prog(f, 24, 40, EASE.inOut);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY, perspective: 1600}}>
			{flash > 0 ? (
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<g transform={`translate(540 760) rotate(${(f / 10) * 90})`} opacity={flash}>
						<line x1={-260} y1={0} x2={260} y2={0} stroke="#BFE3FF" strokeWidth={6} />
						<line x1={0} y1={-260} x2={0} y2={260} stroke="#BFE3FF" strokeWidth={6} />
						<circle r={60} fill="#7CB8FF" style={{filter: 'blur(20px)'}} />
					</g>
				</svg>
			) : null}
			<div style={{position: 'absolute', left: 540 - 300 + (1 - t) * 200, top: 400 + (1 - t) * 360, width: 600, height: 820, transform: `translateZ(${(1 - t) * -1200}px) rotateY(${spin}deg) rotateZ(${(1 - t) * -20}deg)`, opacity: t > 0 ? 1 : 0, borderRadius: RADIUS.lg, overflow: 'hidden', background: `linear-gradient(160deg, #1F3A5F, #0F2A40)`, border: `3px solid ${COLORS.accent}`, boxShadow: `0 0 ${80 * pulse}px rgba(124,184,255,0.9), 0 40px 90px rgba(0,0,0,0.5)`}}>
				{props.image ? <Img src={props.image.startsWith('http') ? props.image : staticFile(props.image)} style={{width: '100%', height: 480, objectFit: 'cover'}} /> : <div style={{height: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 180}}>🎁</div>}
				<div style={{padding: '30px 40px', fontSize: 64, fontWeight: 900, color: COLORS.text}}>{props.title}</div>
				<div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${sheen * 140 - 30}%, rgba(255,255,255,0.35) ${sheen * 140 - 15}%, transparent ${sheen * 140}%)`}} />
			</div>
			{props.lines.map((l, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 1290 + i * 80, textAlign: 'center', fontSize: 46, fontWeight: 700, color: COLORS.textMuted, opacity: prog(f, 30 + i * 6, 38 + i * 6), translate: `0 ${(1 - prog(f, 30 + i * 6, 38 + i * 6)) * 20}px`}}>{l}</div>)}
		</AbsoluteFill>
	);
});
