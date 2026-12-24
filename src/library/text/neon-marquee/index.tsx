
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog, TONES} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «neon-triple-marquee»: opposite scroll, phased lighting by thirds, row-by-row power-off. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill dir="rtl" style={{fontFamily: FONT_FAMILY, overflow: 'hidden', background: 'repeating-linear-gradient(0deg, #16202E 0 58px, #0E1621 58px 62px)'}}>
			<div style={{position: 'absolute', inset: -200, transform: 'rotate(-8deg)'}}>
				{props.words.map((w, r) => {
					const dir = r % 2 ? 1 : -1;
					const phase = ((f / 18 + r / 3) % 1) < 0.66 ? 1 : 0.35;
					const off = prog(f, durationInFrames - 20 + r * 5, durationInFrames - 18 + r * 5) > 0.5;
					const glow = off ? 0 : phase;
					return (
						<div key={r} style={{position: 'absolute', left: 0, top: 420 + r * 560, whiteSpace: 'nowrap', translate: `${dir * ((f * 6) % 900) - 900}px 0`, fontSize: 300, fontWeight: 900, color: 'transparent', WebkitTextStroke: `6px ${glow > 0.5 ? TONES[r] : '#2A3646'}`, textShadow: glow > 0.5 ? `0 0 30px ${TONES[r]}` : 'none'}}>
							{Array.from({length: 6}, () => w).join('  ·  ')}
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
});
