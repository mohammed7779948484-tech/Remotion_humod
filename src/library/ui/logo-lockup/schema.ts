import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'logo-lockup',
	category: 'ui',
	title: 'Ring shrinks into a lockup',
	summary: 'A big neon ring with a cut snaps shut into a small solid dot, overshoots, and becomes the icon; the icon slides aside to make room and the wordmark slides in word by word; an accent tagline closes it.',
	when: 'The end card: icon + name + tagline (the channel lockup).',
	defaultSec: 3.4,
	props: z.object({
		icon: z.string().min(1).max(4).describe('emoji or 1–2 letters'),
		name: z.string().min(1).max(16),
		tagline: z.string().max(30).default(''),
	}),
	region: () => ({x: 60, y: 700, w: 960, h: 520}),
	sfx: () => [{at: 0.4, sfx: 'impact-suck', volume: 0.45}, {at: 0.9, sfx: 'logo-sting', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/outro/logo-shrink-wordmark-lockup.md', license: 'Apache-2.0', how: 'recipe'},
	example: {icon: '🤖', name: 'حمّودي', tagline: 'جرّب الأدوات قبل الكل'},
});
