
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, FONT_FAMILY, RADIUS, SAFE} from '../../../brand';
import {defineComponent} from '../../../engine/kit';

import {prog} from '../../_shared/kit';
import schema from './schema';


/** video-shotcraft «brand-frame-snap»: the frame grows before content and flips colour in ONE frame (no tween). */
const TONE = {teal: '#2DD4BF', blue: '#3B82F6', green: '#22C55E', amber: '#F59E0B', violet: '#8B5CF6'} as const;
export default defineComponent(schema, ({props}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = Math.min(props.modes.length - 1, Math.floor(f / (props.every * fps)));
	const m = props.modes[k];
	const grow = prog(f, 0, 12, EASE.out);
	const B = 26 * grow;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${B}px ${TONE[m.tone]}`, borderRadius: 0}} />
			<div dir="rtl" style={{position: 'absolute', top: SAFE.text.top + 10, right: 60, padding: '12px 30px', borderRadius: RADIUS.pill, background: TONE[m.tone], color: '#0B1728', fontFamily: FONT_FAMILY, fontSize: 40, fontWeight: 900, opacity: grow}}>{m.label}</div>
		</AbsoluteFill>
	);
});
