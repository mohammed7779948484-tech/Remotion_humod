
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «icon-performance-moves» (attention-bounce): escalating hops, squash on landing, camera drawn in. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const hop = 11;
	const k = Math.floor(f / hop);
	const ph = (f % hop) / hop;
	const inHop = k < props.jumps;
	const height = inHop ? Math.sin(ph * Math.PI) * (60 + k * 40) : 0;
	const sinceLand = inHop ? f % hop : f - props.jumps * hop;
	const squash = Math.exp(-sinceLand / 2.5) * 0.25;
	const drawn = prog(f, props.jumps * hop, props.jumps * hop + 14, EASE.out);
	return (
		<div dir="rtl" data-qa-box="icon-bounce" style={{position: 'absolute', left: 0, right: 0, top: y - 300, height: 600, scale: String(1 + drawn * 0.08), fontFamily: FONT_FAMILY, opacity: prog(f, 0, 5)}}>
			<div style={{position: 'absolute', left: 540 - 150, top: 360 - 300 - height, width: 300, height: 300, borderRadius: 72, background: COLORS.surfaceRaised, border: `3px solid ${COLORS.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, transformOrigin: '50% 100%', scale: `${1 + squash} ${1 - squash}`}}>{props.icon}</div>
			<div style={{position: 'absolute', left: 340, width: 400, top: 420, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', filter: 'blur(14px)', scale: String(1 - height / 400)}} />
			{props.label ? <div style={{position: 'absolute', left: 0, right: 0, top: 490, textAlign: 'center', fontSize: 60, fontWeight: 900, color: COLORS.accent, opacity: drawn, translate: `0 ${(1 - drawn) * 20}px`}}>{props.label}</div> : null}
		</div>
	);
});
