
import {useCurrentFrame} from 'remotion';
import {EASE, FONT_FAMILY, RADIUS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «paper-title-card»: each word lands with a tiny press (scale 1.08 → 1, a soft ink spread). */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const words = props.text.trim().split(/\s+/);
	const bare = (w: string) => w.replace(/[؟،!?.«»]/g, '');
	const dash = prog(f, 8 + words.length * 5, 20 + words.length * 5);
	return (
		<div dir="rtl" data-qa-box="paper-title" style={{position: 'absolute', left: 110, width: 860, top: PLACEMENT_Y[props.y] - 220, height: 440, borderRadius: RADIUS.md, background: '#F4EFE6', boxShadow: '0 30px 70px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_FAMILY, rotate: '-1deg', opacity: prog(f, 0, 8)}}>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', padding: '0 50px'}}>
				{words.map((w, i) => {
					const p = prog(f, 6 + i * 5, 12 + i * 5, EASE.snap);
					const acc = props.accent && bare(w) === bare(props.accent);
					return (
						<span key={i} style={{fontSize: 84, fontWeight: 900, lineHeight: 1.3, color: acc ? '#0F766E' : '#1A2230', fontStyle: acc ? 'italic' : undefined, opacity: p, scale: String(lerp(1.08, 1, p)), filter: p < 1 ? `blur(${(1 - p) * 3}px)` : undefined}}>
							{w}
						</span>
					);
				})}
			</div>
			<div style={{marginTop: 28, height: 8, width: 120 * dash, background: '#0F766E', borderRadius: 4}} />
		</div>
	);
});
