import {z} from 'zod';
import {defineComponentSchema, LayerAssetSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'ripple-phone',
	category: 'ui',
	title: 'Phone with breathing ripples',
	summary: 'A phone in the centre with four concentric rings breathing out of phase like water; the feed inside scrolls by itself; white chips pop in on both sides one after another with a spring and float.',
	when: 'The "this is it" shot of a mobile app, with its features named on both sides.',
	defaultSec: 4,
	props: z.object({
		chips: z.array(z.string().min(1).max(14)).min(2).max(6),
		screen: LayerAssetSchema.optional(),
	}),
	region: () => ({x: 0, y: 420, w: 1080, h: 1100}),
	sfx: (p) => p.chips.map((_, i) => ({at: 0.5 + i * 0.25, sfx: 'pop-soft' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'references/shots/effects/radial-ripple-phone-chips.md', license: 'Apache-2.0', how: 'recipe'},
	example: {chips: ['يلخص', 'يترجم', 'يكتب', 'يرد']},
});
