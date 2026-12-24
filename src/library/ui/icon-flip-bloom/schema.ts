import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'icon-flip-bloom',
	category: 'ui',
	title: 'Icon flips into the brand',
	summary: 'An app icon turns on its Y axis until it is a thin vertical line; from that line the brand mark opens up, an accent slash slides in, and the wordmark lands word by word.',
	when: '«الأداة اللي تستخدمها كل يوم… هي هذي»: the last beat before the end card.',
	defaultSec: 3,
	props: z.object({
		icon: z.string().min(1).max(4),
		mark: z.string().min(1).max(4),
		name: z.string().min(1).max(16),
	}),
	region: () => ({x: 60, y: 640, w: 960, h: 640}),
	sfx: () => [{at: 0.4, sfx: 'swoosh-in', volume: 0.4}, {at: 0.8, sfx: 'logo-spark', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/outro/ui-to-brand-morph.md', license: 'Apache-2.0', how: 'recipe'},
	example: {icon: '📝', mark: '🤖', name: 'حمّودي'},
});
