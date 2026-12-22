import {z} from 'zod';
import {defineComponentSchema, PLACEMENT_Y, PlacementSchema} from '../../../schema/component';

const CPS = 18;
export default defineComponentSchema({
	id: 'typewriter-retype',
	category: 'text',
	title: 'Typewriter: type, delete, retype',
	summary: 'Types a plain phrase, hesitates, backspaces it, then types the real one faster: hesitation, denial, statement, told by three typing speeds.',
	when: 'A correction or a «not X, but Y» line: «مو مجرد شات… هذا موظف عندك».',
	defaultSec: 4.8,
	props: z.object({
		/** Optional small line above (stays). */
		kicker: z.string().max(40).optional(),
		first: z.string().min(1).max(30),
		final: z.string().min(1).max(30),
		y: PlacementSchema,
		size: z.number().min(56).max(120).default(84),
	}),
	region: (p) => ({x: 80, y: PLACEMENT_Y[p.y] - p.size, w: 920, h: p.size * 2.4}),
	sfx: (p) => {
		const out: {at: number; sfx: 'type-key' | 'type-space'; volume: number}[] = [];
		const a = [...p.first].length;
		for (let i = 0; i < a; i += 2) out.push({at: 0.2 + i / CPS, sfx: 'type-key', volume: 0.3});
		const del = 0.2 + a / CPS + 0.6;
		out.push({at: del, sfx: 'type-space', volume: 0.35});
		const b = [...p.final].length;
		for (let i = 0; i < b; i += 2) out.push({at: del + a / 40 + 0.2 + i / (CPS * 1.6), sfx: 'type-key', volume: 0.35});
		return out;
	},
	source: {project: 'video-shotcraft', path: 'references/shots/typography/typewriter-moves.md', license: 'Apache-2.0', how: 'recipe'},
	example: {kicker: 'هذا مو', first: 'مجرد شات', final: 'موظف يشتغل عنك'},
});
