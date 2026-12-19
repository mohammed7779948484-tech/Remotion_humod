/* Hamoudi wrapper for OpenMontage StatReveal. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {COLORS, FONT_FAMILY} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {StatReveal} from '../_openmontage/StatReveal';
import schema from './schema';

export default defineComponent(schema, ({props}) => (
	<div dir="rtl" data-qa-text="stat-reveal" style={{position: 'absolute', inset: 0, fontFamily: FONT_FAMILY}}>
		<StatReveal stat={props.stat} label={props.label} accentColor={COLORS.accent} textColor={COLORS.text} position={props.position} />
	</div>
));
