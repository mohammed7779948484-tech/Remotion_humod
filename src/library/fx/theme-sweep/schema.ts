import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'theme-sweep',
	category: 'fx',
	title: 'Theme sweep',
	summary: 'A 15° slanted edge with a bright line sweeps across the whole frame; wherever it passes, the light skin turns dark in place — same layout, new theme, no cut.',
	when: 'Dark mode, or "the same thing, new look": «نفس الشغل… بشكل أحلى».',
	defaultSec: 2.4,
	plane: 'screen',
	props: z.object({
		/** Sweep direction: from the right (RTL natural) or from the left. */
		from: z.enum(['right', 'left']).default('right'),
		tint: z.enum(['dark', 'light']).default('dark'),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0.1, sfx: 'whoosh-soft', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/theme-switch-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {from: 'right', tint: 'dark'},
});
