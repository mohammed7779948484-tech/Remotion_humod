import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'group-photo',
	category: 'ui',
	title: 'Everyone gathers for the photo',
	summary: 'Elements from the whole video fly in from every side and gather around the wordmark for a group photo; the camera settles down a little, stage lights fade in and gold dust drifts.',
	when: 'A launch-style ending that brings back everything shown: «وكل هذا… في مكان واحد».',
	defaultSec: 3.6,
	plane: 'screen',
	props: z.object({
		name: z.string().min(1).max(16),
		items: z.array(z.string().min(1).max(4).describe('emoji')).min(3).max(8),
	}),
	region: () => ({x: 0, y: 400, w: 1080, h: 1100}),
	sfx: () => [{at: 0.2, sfx: 'whoosh-heavy', volume: 0.4}, {at: 1.0, sfx: 'applause', volume: 0.3}],
	source: {project: 'video-shotcraft', path: 'references/shots/outro/outro-group-photo-launch.md', license: 'Apache-2.0', how: 'recipe'},
	example: {name: 'حمّودي', items: ['📧', '📊', '🎨', '📝', '💬', '🎵']},
});
