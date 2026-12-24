import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'hero-spotlight',
	category: 'ui',
	title: 'Spotlight picks the hero',
	summary: 'The theatre goes dark; a tungsten spotlight with a visible beam sweeps across a page of cards and locks on one; that card lifts and floats while a champagne light runs twice around its outline, then it settles back.',
	when: 'One option is the star: «من بين كل هذي… هذي اللي تحتاجها».',
	defaultSec: 4,
	plane: 'screen',
	props: z.object({
		cards: z.array(z.string().min(1).max(14)).min(3).max(6),
		pick: z.number().int().min(0).max(5).default(1),
	}),
	region: () => ({x: 60, y: 500, w: 960, h: 920}),
	sfx: () => [{at: 0.3, sfx: 'whoosh-soft', volume: 0.35}, {at: 1.4, sfx: 'notify-lift', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/spotlight-hero-card.md', license: 'Apache-2.0', how: 'recipe'},
	example: {cards: ['ChatGPT', 'Claude', 'Gemini', 'Copilot'], pick: 1},
});
