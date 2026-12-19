/* Hamoudi wrapper for OpenMontage ParticleOverlay. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {COLORS} from '../../../brand';
import {defineComponent} from '../../../engine/kit';
import {ParticleOverlay} from '../_openmontage/ParticleOverlay';
import schema from './schema';

export default defineComponent(schema, ({props}) => <ParticleOverlay type={props.type} count={props.count} intensity={props.intensity} color={COLORS.accent} />);
