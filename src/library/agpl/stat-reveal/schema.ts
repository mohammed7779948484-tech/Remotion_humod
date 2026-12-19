/* Hamoudi wrapper for OpenMontage StatReveal. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'stat-reveal',
	category: 'data',
	title: 'Stat reveal',
	summary: 'A big statistic springs in with a glow and its label, centred or on the right.',
	when: 'One real number on top of another template (the stat template is the full-scene version).',
	defaultSec: 2.2,
	plane: 'screen',
	props: z.object({
		stat: z.string().min(1).max(12),
		label: z.string().max(40).optional(),
		position: z.enum(['center', 'bottom-right', 'right']).default('center'),
	}),
	region: () => ({x: 140, y: 700, w: 800, h: 520}),
	sfx: () => [{at: 0, sfx: 'pop-pluck', volume: 0.6}],
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/StatReveal.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {stat: '+40%', label: 'أسرع من قبل'},
});
