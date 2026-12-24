import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'hashtag-pill',
	category: 'ui',
	title: 'Hashtag becomes a pill',
	summary: '"#word" types in the centre with a solid caret; in one hard cut it becomes a wide pill tag; it holds, then shrinks and slides to its place in a page; a second hard cut reveals the finished page around it.',
	when: 'Tags, categories, keywords: «يصنّف لك الملاحظات تلقائيًا».',
	defaultSec: 3.6,
	props: z.object({
		tag: z.string().min(1).max(14),
		page: z.array(z.string().min(1).max(30)).min(1).max(4),
	}),
	region: () => ({x: 80, y: 520, w: 920, h: 880}),
	sfx: () => [{at: 1.2, sfx: 'click-snap', volume: 0.5}, {at: 2.4, sfx: 'shutter', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/hashtag-to-pill-materialize.md', license: 'Apache-2.0', how: 'recipe'},
	example: {tag: 'أفكار', page: ['فكرة فيديو عن الإيميل', 'سلسلة أدوات مجانية', 'تحدي ٧ أيام']},
});
