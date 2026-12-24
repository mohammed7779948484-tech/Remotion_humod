
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {clamp01, lerp, prog, ss} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «cursor-flyover»: the cursor arrives first, the camera follows, the click leaves a ripple. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const n = props.stops.length;
	const seg = durationInFrames / (n + 1);
	const k = Math.floor(f / seg);
	const local = f - k * seg;
	const W = 900;
	const H = 1500;
	const at = (i: number) => (i < 0 || i >= n ? {x: 0.5, y: 0.5, z: 1} : {x: props.stops[i].x, y: props.stops[i].y, z: 2.1});
	const from = at(k - 1);
	const to = at(k);
	const cam = ss(clamp01((local - 6) / (seg * 0.4)));
	const cx = lerp(from.x, to.x, cam);
	const cy = lerp(from.y, to.y, cam);
	const z = lerp(from.z, to.z, cam);
	const cur = ss(clamp01(local / (seg * 0.35)));
	const clickF = seg * 0.55;
	const ripple = k < n && local > clickF ? clamp01((local - clickF) / 12) : 0;
	const src = props.src.startsWith('http') ? props.src : staticFile(props.src);
	const stop = k < n ? props.stops[k] : null;
	return (
		<AbsoluteFill dir="rtl" style={{overflow: 'hidden', fontFamily: FONT_FAMILY}}>
			<div style={{position: 'absolute', left: 90, top: 210, width: W, height: H, transformOrigin: `${cx * W}px ${cy * H}px`, transform: `translate(${(0.5 - cx) * W * (z - 1) / z}px, ${(0.5 - cy) * H * (z - 1) / z}px) scale(${z})`}}>
				<Img src={src} style={{width: W, height: H, objectFit: 'cover', objectPosition: 'top', borderRadius: 24}} />
				{stop ? (
					<>
						<div style={{position: 'absolute', left: stop.x * W - 60, top: stop.y * H - 60, width: 120, height: 120, borderRadius: '50%', border: `4px solid ${COLORS.accent}`, scale: String(ripple * 2), opacity: 1 - ripple}} />
						<svg width={44} height={56} viewBox="0 0 70 90" style={{position: 'absolute', left: lerp(from.x, stop.x, cur) * W, top: lerp(from.y, stop.y, cur) * H, scale: String(1 / z)}}>
							<path d="M5 5 L5 70 L22 55 L34 82 L46 76 L34 50 L58 50 Z" fill="#FFFFFF" stroke="#0B1728" strokeWidth={5} />
						</svg>
					</>
				) : null}
			</div>
			{stop?.label && ripple > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 1580, textAlign: 'center', fontSize: 56, fontWeight: 900, color: COLORS.accent, opacity: prog(local, clickF, clickF + 8)}}>{stop.label}</div> : null}
		</AbsoluteFill>
	);
});
