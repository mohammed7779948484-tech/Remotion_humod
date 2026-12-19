import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

const CPS = 3;
export default defineComponentSchema({
	id: 'prompt-pill',
	category: 'ui',
	title: 'Prompt pill (typing)',
	summary: 'A frosted glass input pill drops into place; the prompt types word by word with a caret while a warm teal glow inside fades out.',
	when: 'Showing what Hamoudi typed into an AI tool (the real prompt, short).',
	defaultSec: 3,
	props: z.object({
		/** The real prompt (keep it under ~45 characters). */
		text: z.string().min(1).max(90),
		dir: z.enum(['rtl', 'ltr']).default('rtl'),
		y: PlacementSchema,
		icon: z.enum(['mic', 'send']).default('send'),
	}),
	region: (p) => ({x: 100, y: PLACEMENT_Y[p.y] - 80, w: 880, h: 160}),
	sfx: (p) => p.text.trim().split(/\s+/).map((_, i) => ({at: (8 + i * CPS * 2) / 30, sfx: 'type-key' as const, volume: 0.35})),
	source: {project: 'video-shotcraft', path: 'demos/interaction/glass-pill-dictation-typing', license: 'Apache-2.0', how: 'ported'},
	example: {text: 'اكتب لي سيرة ذاتية لمهندس مدني', dir: 'rtl'},
});
