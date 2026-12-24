
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {card, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «speed-ramp-freeze»: non-linear time remap — flow, freeze with a circled note, thaw. */
export default defineComponent(schema, ({props, durationInFrames}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const W = 320;
	const k = Math.min(props.cards.length - 1, props.pick);
	const freezeAt = 30;
	const thawAt = Math.round(durationInFrames * 0.7);
	// remapped time: slows into the freeze, holds, speeds back up
	const tt = f < freezeAt ? f - (f * f) / (4 * freezeAt) * 0 : f < thawAt ? freezeAt : freezeAt + (f - thawAt);
	const speed = 9;
	const targetX = 540 - W / 2;
	const startX = targetX - freezeAt * speed;
	const circle = prog(f, freezeAt + 2, freezeAt + 16, EASE.inOut) * (1 - prog(f, thawAt - 4, thawAt, EASE.linear));
	return (
		<div dir="rtl" data-qa-box="freeze-note" style={{position: 'absolute', left: 0, right: 0, top: y - 260, height: 520, fontFamily: FONT_FAMILY, overflow: 'hidden'}}>
			{props.cards.map((c, i) => {
				const x = startX + tt * speed - (i - k) * (W + 30);
				return <div key={i} style={{...card({position: 'absolute', top: 140, left: x, width: W, height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: COLORS.text}), filter: f >= freezeAt && f < thawAt ? 'none' : 'blur(1.5px)'}}>{c}</div>;
			})}
			<svg width={1080} height={520} style={{position: 'absolute', inset: 0}}>
				<ellipse cx={540} cy={260} rx={210} ry={160} fill="none" stroke="#FFE14D" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circle} transform="rotate(-6 540 260)" />
			</svg>
			{props.note ? <div style={{position: 'absolute', right: 120, top: 20, fontSize: 56, fontWeight: 900, color: '#FFE14D', rotate: '-6deg', opacity: circle}}>{props.note}</div> : null}
		</div>
	);
});
