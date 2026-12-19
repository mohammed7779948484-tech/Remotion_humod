/* Hamoudi wrapper for OpenMontage ParticleOverlay. AGPL-3.0 (see ../_openmontage/NOTICE.md). */
import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'particles',
	category: 'fx',
	title: 'Particles',
	summary: 'An ambient particle layer: fireflies, petals, sparkles, mist or light rays, deterministic per frame.',
	when: 'A soft mood behind a calm scene (diary, outro) or sparkles on a success. Keep it subtle.',
	defaultSec: 4,
	props: z.object({
		type: z.enum(['fireflies', 'petals', 'sparkles', 'mist', 'light-rays']).default('fireflies'),
		count: z.number().int().min(4).max(80).default(24),
		intensity: z.number().min(0.1).max(1).default(0.5),
	}),
	sfx: () => [],
	source: {project: 'OpenMontage', path: 'remotion-composer/src/components/ParticleOverlay.tsx', license: 'AGPL-3.0', how: 'wrapper'},
	example: {type: 'sparkles', count: 20},
});
