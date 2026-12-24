import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'fracture',
	category: 'fx',
	title: 'Fracture into a poster',
	summary: '5×5 tiles gather from a 3D shard state in rings from the centre into one poster; a beat to read the words; then every shard spins away from the centre and accelerates off frame.',
	when: 'A chaos-to-order opening, or (second half only) a hard transition: «من الفوضى… لخطة واضحة».',
	defaultSec: 3.6,
	props: z.object({
		title: z.string().min(1).max(20),
		sub: z.string().max(30).default(''),
		/** Fly away at the end. */
		explode: z.boolean().default(true),
	}),
	region: () => ({x: 90, y: 560, w: 900, h: 800}),
	sfx: (p) => [{at: 0, sfx: 'glitch-data', volume: 0.3}, {at: 1.0, sfx: 'impact-suck', volume: 0.45}, ...(p.explode ? [{at: 2.9, sfx: 'boom-short' as const, volume: 0.4}] : [])],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/fracture.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'خطة واضحة', sub: 'من الفوضى للترتيب'},
});
