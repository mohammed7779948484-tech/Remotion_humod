import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'brand-frame',
	category: 'fx',
	title: 'Brand frame snaps colour',
	summary: 'A thick solid frame grows around the whole screen before the content; on a mode change the whole frame flips colour in one frame (blue = mode A, green = mode B) and a small chapter tag swaps with it — chapter, status and brand in one border.',
	when: 'Two modes or two chapters in one video: «قبل / بعد»، «المجاني / المدفوع».',
	defaultSec: 3.6,
	plane: 'screen',
	props: z.object({
		modes: z.array(z.object({label: z.string().min(1).max(14), tone: z.enum(['teal', 'blue', 'green', 'amber', 'violet'])})).min(1).max(3),
		/** Seconds between mode flips. */
		every: z.number().min(0.6).max(4).default(1.6),
	}),
	region: () => ({x: 0, y: 0, w: 1080, h: 1920}),
	sfx: (p) => p.modes.slice(1).map((_, i) => ({at: (i + 1) * p.every, sfx: 'click-snap' as const, volume: 0.45})),
	source: {project: 'video-shotcraft', path: 'references/shots/effects/brand-frame-snap.md', license: 'Apache-2.0', how: 'recipe'},
	example: {modes: [{label: 'المجاني', tone: 'blue'}, {label: 'المدفوع', tone: 'green'}], every: 1.6},
});
