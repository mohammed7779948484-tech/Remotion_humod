import type React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, EASE, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {PLACEMENT_Y} from '../../../schema/component';
import {lerp, prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «light-play-moves»: B = single sheen pass; A = spotlight sweep that leaves the title lit. */
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const y = PLACEMENT_Y[props.y];
	const t = prog(f, 4, 26, EASE.inOut);
	const pos = lerp(-30, 130, t);
	const base: React.CSSProperties = {position: 'absolute', left: 60, right: 60, top: y - props.size * 0.7, textAlign: 'center', fontFamily: FONT_FAMILY, fontSize: props.size, fontWeight: 900, whiteSpace: 'nowrap'};
	if (props.mode === 'spotlight') {
		const lit = prog(f, 20, 34);
		return (
			<div dir="rtl" data-qa-text="sheen" style={{...base, color: 'transparent', backgroundImage: `radial-gradient(circle at ${pos}% 50%, #FFFFFF 0%, #FFFFFF 18%, rgba(159,176,198,${0.18 + 0.82 * lit}) 34%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>
				{props.text}
			</div>
		);
	}
	return (
		<div dir="rtl" data-qa-text="sheen" style={{...base, color: 'transparent', backgroundImage: `linear-gradient(110deg, ${COLORS.text} ${pos - 12}%, #E6FFFA ${pos - 3}%, #FFFFFF ${pos}%, #E6FFFA ${pos + 3}%, ${COLORS.text} ${pos + 12}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', opacity: prog(f, 0, 6)}}>
			{props.text}
		</div>
	);
});
