import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'grain-dissolve',
	category: 'text',
	title: 'Line boils into a mark',
	summary: 'The whole line bursts into boiling grain noise with a slanted selection box around it; the noise cloud condenses fast into a bigger glowing short word; the jitter dies to zero and it holds.',
	when: 'Closing a long sentence into one short brand word: «… وكلها في: حمّودي».',
	defaultSec: 3,
	props: z.object({
		line: z.string().min(1).max(40),
		mark: z.string().min(1).max(14),
	}),
	region: () => ({x: 40, y: 700, w: 1000, h: 520}),
	sfx: () => [{at: 0.5, sfx: 'glitch-data', volume: 0.35}, {at: 1.3, sfx: 'logo-sting', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/outro/grain-dissolve.md', license: 'Apache-2.0', how: 'recipe'},
	example: {line: 'كل الأدوات اللي شفتها اليوم مجانية', mark: 'جرّبها'},
});
