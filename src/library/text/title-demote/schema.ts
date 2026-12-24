import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'title-demote',
	category: 'text',
	title: 'Title shrinks into a label',
	summary: 'A big title appears centred and holds a beat, then shrinks to about 0.3× and slides to the top corner where it stays as the section label while the scene goes on under it.',
	when: 'Opening a section: «الأداة الأولى» big, then it stays small at the top while the content plays.',
	defaultSec: 3,
	props: z.object({
		text: z.string().min(1).max(30),
		/** Optional selection highlight sweeping in behind it on entry (variant B). */
		highlight: z.boolean().default(false),
	}),
	region: () => ({x: 80, y: 760, w: 920, h: 400}),
	sfx: () => [{at: 1.1, sfx: 'swoosh-out', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/title-demote-to-label.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'الأداة الأولى', highlight: true},
});
