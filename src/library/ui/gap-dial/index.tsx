
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, EASE, FONT_FAMILY, RADIUS, springAt} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «autolayout-gap-dial»: the number and the displacement lock in sync; a 10f anticipation before the pull. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const y = PLACEMENT_Y[props.y];
	const pull = prog(f, 12, 46, EASE.inOut) - 0.08 * Math.sin(prog(f, 2, 12, EASE.linear) * Math.PI);
	const back = springAt(f, fps, 'bouncy', Math.round(durationInFrames * 0.62));
	const k = Math.max(0, pull) * (1 - back);
	const gap = Math.round(lerp(props.from, props.to, k));
	const n = props.blocks.length;
	const W = 220;
	const total = n * W + (n - 1) * gap * 2.4;
	return (
		<div dir="rtl" data-qa-box="gap-dial" style={{position: 'absolute', left: 0, right: 0, top: y - 200, height: 400, fontFamily: FONT_FAMILY, opacity: prog(f, 0, 6)}}>
			<div style={{position: 'absolute', left: 540 - total / 2 - 20, width: total + 40, top: 120, height: 160, border: `2px solid #3B82F6`, borderRadius: 8}} />
			{props.blocks.map((b, i) => (
				<div key={i} style={{position: 'absolute', right: 540 - total / 2 + i * (W + gap * 2.4), top: 140, width: W, height: 120, borderRadius: RADIUS.md, background: COLORS.surfaceRaised, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: COLORS.text}}>{b}</div>
			))}
			{props.blocks.slice(1).map((_, i) => <div key={i} style={{position: 'absolute', right: 540 - total / 2 + (i + 1) * W + i * gap * 2.4, width: gap * 2.4, top: 190, height: 20, background: 'rgba(255,107,107,0.35)', borderLeft: '2px solid #FF6B6B', borderRight: '2px solid #FF6B6B'}} />)}
			<div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center'}}>
				<span style={{display: 'inline-block', padding: '10px 28px', borderRadius: 10, background: '#FF6B6B', color: '#fff', fontSize: 44, fontWeight: 900, direction: 'ltr'}}>gap {gap}</span>
			</div>
		</div>
	);
});
