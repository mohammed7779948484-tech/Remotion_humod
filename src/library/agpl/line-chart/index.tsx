/* Hamoudi wrapper for OpenMontage LineChart. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {COLORS, FONT_FAMILY, RADIUS} from '../../../brand';
import {PLACEMENT_Y} from '../../../schema/component';
import {defineComponent} from '../../../engine/kit';
import {LineChart} from '../_openmontage/charts/LineChart';
import schema from './schema';

/** Brand palette: teal first (the one accent), then calm blues and the warm coral last. */
const PALETTE = [COLORS.accent, '#5B8DEF', '#9FB0C6', '#F2C14E', COLORS.fail];

export default defineComponent(schema, ({props}) => (
	<div
		data-qa-box="line-chart"
		style={{position: 'absolute', left: 60, top: PLACEMENT_Y[props.y] - 270, width: 960, height: 540, borderRadius: RADIUS.lg, background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, overflow: 'hidden', fontFamily: FONT_FAMILY}}
	>
		<div style={{position: 'absolute', inset: 0}}>
			<LineChart series={props.series} title={props.title} colors={PALETTE} textScale={2.1} fontFamily={FONT_FAMILY} textColor={COLORS.text} backgroundColor="transparent" gridColor={COLORS.stroke} xLabel={props.xLabel} yLabel={props.yLabel} />
		</div>
	</div>
));
