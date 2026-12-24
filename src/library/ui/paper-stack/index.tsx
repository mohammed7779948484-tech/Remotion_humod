
import {useCurrentFrame} from 'remotion';
import {EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog, rnd} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «research-card-stack-scroll»: one paper every 12 frames, depth = blur + darkness. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const n = props.papers.length;
	const top = Math.min(n - 1, Math.floor(f / 12));
	return (
		<div dir="rtl" data-qa-box="paper-stack" style={{position: 'absolute', left: 140, width: 800, top: 560, height: 800, fontFamily: FONT_FAMILY}}>
			{props.papers.map((p, i) => {
				const t = prog(f, i * 12, i * 12 + 10, EASE.out);
				if (t <= 0) return null;
				const depth = top - i;
				const squash = f - (i * 12 + 10) >= 0 && f - (i * 12 + 10) < 2 ? 0.97 : 1;
				return (
					<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 120 - depth * 36, height: 520, borderRadius: RADIUS.md, background: '#F5F2EA', padding: 44, boxSizing: 'border-box', translate: `${(1 - t) * -700}px ${(1 - t) * 600}px`, rotate: `${(1 - t) * -12 + (rnd(i) - 0.5) * 3}deg`, scale: `1 ${squash}`, filter: depth > 0 ? `blur(${depth * 2.5}px) brightness(${1 - depth * 0.18})` : undefined, boxShadow: '0 20px 50px rgba(0,0,0,0.35)', zIndex: i}}>
						<div style={{fontSize: 48, fontWeight: 900, color: '#1A2230'}}>{p.title}</div>
						{depth === 0 ? (
							<>
								<div style={{fontSize: 32, color: '#5B6B80', marginTop: 12}}>{p.meta}</div>
								<div style={{fontSize: 36, color: '#1A2230', marginTop: 26, lineHeight: 1.5}}>{p.body}</div>
							</>
						) : null}
					</div>
				);
			})}
		</div>
	);
});
