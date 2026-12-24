import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'exploded-view',
	category: 'ui',
	title: 'Exploded view',
	summary: 'A flat page is treated as a 3D object: its parts (background, panels, text, buttons) fly apart along Z on a tilted view, hold so you can see the layers, then come back together.',
	when: 'Showing what something is made of: «الموقع فيه ٤ طبقات…». A big move: at most twice a video.',
	defaultSec: 3.6,
	props: z.object({
		layers: z.array(z.string().min(1).max(16)).min(2).max(5),
	}),
	region: () => ({x: 90, y: 500, w: 900, h: 920}),
	sfx: () => [{at: 0.2, sfx: 'whoosh-heavy', volume: 0.4}, {at: 2.6, sfx: 'click-snap', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/camera/space-camera-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {layers: ['الخلفية', 'الأقسام', 'النصوص', 'الأزرار']},
});
