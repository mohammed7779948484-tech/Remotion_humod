import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

const Mark = z.union([z.boolean(), z.string().max(16)]).describe('true = ✓, false = ✗, or a short value («22$»، «ضعيف»)');

export default defineTemplateSchema({
	id: 'comparison',
	title: 'Comparison',
	summary: 'Two options side by side over 2–5 criteria with ✓/✗ or short values; the winner glows.',
	when: '«أي واحد أحسن؟» moments, paid vs free, old way vs AI way. Be fair: true values only.',
	looks: ['table', 'versus'],
	minSec: 3,
	props: z.object({
		look: z.enum(['table', 'versus']).default('table').describe('table: rows of criteria with marks · versus: VS split with big names, then the verdict'),
		a: z.object({name: z.string().max(18), note: z.string().max(24).optional()}),
		b: z.object({name: z.string().max(18), note: z.string().max(24).optional()}),
		rows: z.array(z.object({label: z.string().max(22), a: Mark, b: Mark})).min(1).max(5),
		winner: z.enum(['a', 'b', 'none']).default('none'),
	}),
	sfx: (p) => [...p.rows.map((_, i) => ({at: 0.6 + i * 0.45, sfx: 'tap' as const, volume: 0.45})), ...(p.winner !== 'none' ? [{at: 0.8 + p.rows.length * 0.45, sfx: 'ding' as const, volume: 0.6}] : [])],
	example: {
		id: 'compare',
		voiceover: 'المدفوع أو المجاني؟ لشغلك، المجاني يكفي.',
		screen: {kicker: 'أيهم أحسن؟', headline: 'المجاني يكفي', accent: 'يكفي'},
		hamoudi: {expression: 'think'},
		props: {look: 'table', a: {name: 'المجاني'}, b: {name: 'Plus', note: '20$ بالشهر'}, rows: [{label: 'سيرة ذاتية', a: true, b: true}, {label: 'بدون بطاقة', a: true, b: false}, {label: 'صور', a: 'محدود', b: true}], winner: 'a'},
	},
});
