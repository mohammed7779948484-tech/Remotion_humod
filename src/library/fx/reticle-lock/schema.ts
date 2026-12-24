import {z} from 'zod';
import {defineComponentSchema, SPOTS, SpotSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'reticle-lock',
	category: 'fx',
	title: 'HUD reticle locks on',
	summary: 'Four L-shaped corner marks fly in from off-frame, overshoot and snap onto a target; on the lock frame they flash once, a thin crosshair and a small label appear; the target keeps moving under it (no freeze).',
	when: '«شوف هنا»: pointing at one thing without a red circle or an arrow.',
	defaultSec: 2.4,
	props: z.object({
		spot: SpotSchema.default('center'),
		label: z.string().max(18).default(''),
		/** A custom box (px) instead of a named spot, e.g. one pill or one button. */
		box: z.object({x: z.number(), y: z.number(), w: z.number().min(40), h: z.number().min(40)}).optional(),
	}),
	region: (p) => p.box ?? SPOTS[p.spot],
	sfx: () => [{at: 0.35, sfx: 'tick-glass', volume: 0.5}],
	source: {project: 'video-shotcraft', path: 'references/shots/effects/fui-hud-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {spot: 'center', label: 'الهدف'},
});
