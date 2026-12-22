import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'beat-steps',
	category: 'ui',
	title: 'Steps on the beat',
	summary: 'A column of numbered steps moves up one row per beat; a fixed capsule in the middle catches the current step and changes colour on the same beat, so row, colour and position all lock to one pulse.',
	when: 'Three to six quick steps said fast: «افتح… اكتب… انسخ… خلاص». Set every to the music beat (60/bpm × 2 is calm).',
	defaultSec: 3.6,
	props: z.object({
		steps: z.array(z.string().min(1).max(22)).min(2).max(6),
		/** Seconds per step (one or two beats of the music). */
		every: z.number().min(0.3).max(2).default(0.6),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 110, y: PLACEMENT_Y[p.y] - 300, w: 860, h: 600}),
	sfx: (p) => p.steps.map((_, i) => ({at: i * p.every, sfx: 'tap-tone' as const, volume: 0.4})),
	source: {project: 'video-shotcraft', path: 'references/shots/rhythm/beat-step-list-theme-cycle.md', license: 'Apache-2.0', how: 'recipe'},
	example: {steps: ['افتح الموقع', 'الصق النص', 'اضغط لخّص', 'خلاص'], every: 0.6},
});
