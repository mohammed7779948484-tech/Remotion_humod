import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'avatar-slot',
	category: 'ui',
	title: 'Avatar slot in a sentence',
	summary: 'A sentence with a blank held by four focus corners: avatars (emoji or images) roll vertically through the blank three times with a spring; the one in the frame is big and sharp, the others shrink, fade and blur by distance; a role label under it changes with it.',
	when: '«عندك ___ شخصي»: محامي، مصمم، مدرّس. Role-play uses of an AI.',
	defaultSec: 3.6,
	props: z.object({
		before: z.string().max(20).default(''),
		after: z.string().max(20).default(''),
		items: z.array(z.object({face: z.string().min(1).max(4).describe('An emoji'), label: z.string().max(16)})).min(2).max(5),
		every: z.number().min(0.5).max(1.5).default(0.8),
		y: PlacementSchema.default('middle'),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - 220, w: 920, h: 440}),
	sfx: (p) => p.items.slice(1).map((_, i) => ({at: (i + 1) * p.every, sfx: 'pop-soft' as const, volume: 0.4})),
	source: {project: 'video-shotcraft', path: 'references/shots/ui-entrance/avatar-bracket-carousel.md', license: 'Apache-2.0', how: 'recipe'},
	example: {before: 'عندك', after: 'شخصي', items: [{face: '⚖️', label: 'محامي'}, {face: '🎨', label: 'مصمم'}, {face: '📚', label: 'مدرّس'}]},
});
