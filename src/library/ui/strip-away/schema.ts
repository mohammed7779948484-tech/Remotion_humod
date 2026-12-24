import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'strip-away',
	category: 'ui',
	title: 'Everything strips away but the button',
	summary: 'A subtraction ending: after the click, the editor UI evaporates layer by layer from the edges inward; on black only the button is left, it slides to the centre and grows, then fades out to hand over to the wordmark.',
	when: '«ضغطة وحدة… وخلصت»: publish, done, one-click.',
	defaultSec: 3.6,
	plane: 'screen',
	props: z.object({
		button: z.string().min(1).max(14),
		name: z.string().min(1).max(16),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: () => [{at: 0.3, sfx: 'click-mouse', volume: 0.55}, {at: 0.5, sfx: 'whoosh-soft', volume: 0.35}, {at: 2.4, sfx: 'logo-sting', volume: 0.45}],
	source: {project: 'video-shotcraft', path: 'references/shots/outro/ui-strip-away-outro.md', license: 'Apache-2.0', how: 'recipe'},
	example: {button: 'نشر', name: 'حمّودي'},
});
