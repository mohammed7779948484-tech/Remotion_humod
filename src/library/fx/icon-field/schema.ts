import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'icon-field',
	category: 'fx',
	title: 'Icon field lights up',
	summary: 'Small grey icons appear in a staggered grid until they fill the frame; a beat; then several brand-coloured bands ripple down very fast and colour the whole field.',
	when: 'Showing the scale of an ecosystem: «يشتغل مع أكثر من ٥٠ تطبيق».',
	defaultSec: 3.4,
	plane: 'screen',
	props: z.object({
		icons: z.array(z.string().min(1).max(4)).min(4).max(12).describe('Emoji, repeated to fill the field'),
		label: z.string().max(24).default(''),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 1.6, sfx: 'whoosh-fast', volume: 0.4}, {at: 1.8, sfx: 'logo-spark', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/opening/icon-field-colorize.md', license: 'Apache-2.0', how: 'recipe'},
	example: {icons: ['📧', '📅', '📁', '💬', '📊', '🎨', '🎵', '📝'], label: 'أكثر من ٥٠ تطبيق'},
});
