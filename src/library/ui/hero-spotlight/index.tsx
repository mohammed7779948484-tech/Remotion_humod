
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {card, lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «spotlight-hero-card»: lights out, a beam sweeps and locks, the hero lifts, light traces its outline twice. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const n = props.cards.length;
	const k = Math.min(n - 1, props.pick);
	const cols = 2;
	const pos = (i: number) => [i % cols === 0 ? 560 : 120, 540 + Math.floor(i / cols) * 300];
	const [hx, hy] = pos(k);
	const dark = prog(f, 0, 10);
	const sweep = prog(f, 8, 40, EASE.inOut);
	const bx = lerp(100, hx + 200, sweep) + Math.sin(sweep * Math.PI) * 300;
	const by = lerp(1500, hy + 110, sweep);
	const lift = prog(f, 42, 54, EASE.out) * (1 - prog(f, 100, 112, EASE.inOut));
	const trace = prog(f, 50, 90, EASE.linear);
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY}}>
			{props.cards.map((c, i) => {
				const [x, y] = pos(i);
				const hero = i === k;
				return (
					<div key={i} style={{...card({position: 'absolute', left: x, top: y, width: 400, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: COLORS.text}), translate: hero ? `0 ${-lift * 40}px` : undefined, scale: hero ? String(1 + lift * 0.06) : undefined, zIndex: hero ? 3 : 1}}>
						{c}
						{hero && trace > 0 ? (
							<svg width={400} height={220} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
								<rect x={0} y={0} width={400} height={220} rx={24} fill="none" stroke="#F3D9A4" strokeWidth={5} pathLength={1} strokeDasharray="0.18 0.82" strokeDashoffset={-trace * 2} style={{filter: 'drop-shadow(0 0 10px #F3D9A4)'}} />
							</svg>
						) : null}
					</div>
				);
			})}
			<AbsoluteFill style={{zIndex: 2, pointerEvents: 'none', background: `radial-gradient(260px 200px at ${bx}px ${by}px, rgba(255,236,200,0.08), rgba(3,7,14,${0.82 * dark}) 100%)`}} />
			<div style={{position: 'absolute', zIndex: 2, left: bx - 160, top: -200, width: 320, height: by + 200, background: 'linear-gradient(rgba(255,236,200,0.18), rgba(255,236,200,0.03))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', opacity: dark}} />
		</AbsoluteFill>
	);
});
