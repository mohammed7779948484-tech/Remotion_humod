import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'assemble-flyin',
	category: 'fx',
	title: 'Skeleton first, then the words',
	summary: 'Two stages: a text-less skeleton (frames, cards, divider lines, colour blocks) flies in from all sides and snaps into place; then the words fly in from 3D space word by word, big title first, small labels last, until the page is whole.',
	when: '«وصمم لي الصفحة كاملة»: a page or a poster that builds itself.',
	defaultSec: 4,
	props: z.object({
		title: z.string().min(1).max(26),
		labels: z.array(z.string().min(1).max(20)).min(2).max(4),
	}),
	region: () => ({x: 90, y: 460, w: 900, h: 1000}),
	sfx: () => [{at: 0, sfx: 'whoosh-fast', volume: 0.35}, {at: 1.3, sfx: 'type-key', volume: 0.3}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/assemble-then-type-flyin.md', license: 'Apache-2.0', how: 'recipe'},
	example: {title: 'صفحة متجرك', labels: ['المنتجات', 'العروض', 'تواصل معنا']},
});
