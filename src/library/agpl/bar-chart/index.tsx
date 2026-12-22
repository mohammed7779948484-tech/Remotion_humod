/* Hamoudi wrapper for OpenMontage BarChart. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {COLORS, FONT_FAMILY, RADIUS} from '../../../brand';
import {PLACEMENT_Y} from '../../../schema/component';
import {defineComponent} from '../../../engine/kit';
import {BarChart} from '../_openmontage/charts/BarChart';
import schema from './schema';

/** Brand palette: teal first (the one accent), then calm blues and the warm coral last. */
const PALETTE = [COLORS.accent, '#5B8DEF', '#9FB0C6', '#F2C14E', COLORS.fail];

export default defineComponent(schema, ({props}) => (
	<div
		data-qa-box="bar-chart"
		style={{position: 'absolute', left: 60, top: PLACEMENT_Y[props.y] - 270, width: 960, height: 540, borderRadius: RADIUS.lg, background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, overflow: 'hidden', fontFamily: FONT_FAMILY}}
	>
		<div style={{position: 'absolute', inset: 0}}>
			<BarChart data={props.data} title={props.title} colors={PALETTE} textScale={2.1} fontFamily={FONT_FAMILY} textColor={COLORS.text} backgroundColor="transparent" gridColor={COLORS.stroke} animationStyle={props.style} />
		</div>
	</div>
));
