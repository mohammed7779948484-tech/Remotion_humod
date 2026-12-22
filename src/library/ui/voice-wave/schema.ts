import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'voice-wave',
	category: 'ui',
	title: 'Voice input, live waveform',
	summary: 'A recording capsule with 48 thin bars that rise while "speaking" (tall in the middle), shrink to a dotted line in pauses and scroll right→left; the transcript appears word by word beside it; it collapses on submit.',
	when: 'Talking to an AI by voice (ChatGPT voice, dictation): show what is said as a live capsule.',
	defaultSec: 3.4,
	props: z.object({
		text: z.string().min(1).max(60),
		y: PlacementSchema.default('lower'),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 170, w: 920, h: 340}),
	sfx: () => [{at: 0, sfx: 'notify-lift', volume: 0.4}],
	source: {project: 'video-shotcraft', path: 'references/shots/interaction/voice-waveform-live.md', license: 'Apache-2.0', how: 'recipe'},
	example: {text: 'لخّص لي هذا الفيديو في خمس نقاط'},
});
