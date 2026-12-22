/* Hamoudi wrapper for OpenMontage KPIGrid. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {COLORS, FONT_FAMILY, RADIUS} from '../../../brand';
import {PLACEMENT_Y} from '../../../schema/component';
import {defineComponent} from '../../../engine/kit';
import {KPIGrid} from '../_openmontage/charts/KPIGrid';
import schema from './schema';

/** Brand palette: teal first (the one accent), then calm blues and the warm coral last. */
const PALETTE = [COLORS.accent, '#5B8DEF', '#9FB0C6', '#F2C14E', COLORS.fail];

export default defineComponent(schema, ({props}) => (
	<div
		data-qa-box="kpi-grid"
		style={{position: 'absolute', left: 60, top: PLACEMENT_Y[props.y] - 360, width: 960, height: 720, borderRadius: RADIUS.lg, background: COLORS.surface, border: `2px solid ${COLORS.stroke}`, overflow: 'hidden', fontFamily: FONT_FAMILY}}
	>
		<div style={{position: 'absolute', inset: 0}}>
			<KPIGrid metrics={props.metrics} title={props.title} columns={2} colors={PALETTE} textScale={1} fontFamily={FONT_FAMILY} textColor={COLORS.text} backgroundColor="transparent" cardBackgroundColor={COLORS.surfaceRaised} positiveColor={COLORS.accent} negativeColor={COLORS.fail} animationStyle={props.style} frameWidth={960} frameHeight={720} />
		</div>
	</div>
));
