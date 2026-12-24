
import {useCurrentFrame} from 'remotion';
import {COLORS, FONT_FAMILY, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «type-rhythm-sync» (karaoke-fill-sync / font-weight-pump): the reading follows the voice inside the layer window. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const words = props.text.trim().split(/\s+/);
	const lens = words.map((w) => [...w].length + 2);
	const total = lens.reduce((a, b) => a + b, 0);
	const span = durationInFrames * 0.85;
	let acc = 0;
	const bare = (w: string) => w.replace(/[؟،!?.«»]/g, '');
	return (
		<div dir="rtl" data-qa-text="karaoke" style={{position: 'absolute', left: SAFE.text.left, right: 1080 - SAFE.text.right, top: PLACEMENT_Y[props.y] - props.size * 0.75, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${props.size * 0.24}px`, fontFamily: FONT_FAMILY, fontSize: props.size, lineHeight: 1.35, opacity: prog(f, 0, 6)}}>
			{words.map((w, i) => {
				const a = (acc / total) * span;
				acc += lens[i];
				const b = (acc / total) * span;
				const lit = prog(f, a, a + 4);
				const pump = props.mode === 'pump' ? Math.exp(-Math.max(0, f - a) / 5) * (f >= a ? 1 : 0) : 0;
				const key = props.accent && bare(w) === bare(props.accent);
				return (
					<span key={i} style={{display: 'inline-block', fontWeight: props.mode === 'pump' ? Math.round(700 + 200 * pump) : 900, color: lit > 0.5 ? (key ? COLORS.accent : COLORS.text) : 'rgba(159,176,198,0.35)', scale: String(1 + 0.06 * pump), textShadow: f >= a && f < b ? '0 0 24px rgba(45,212,191,0.35)' : undefined}}>
						{w}
					</span>
				);
			})}
		</div>
	);
});
