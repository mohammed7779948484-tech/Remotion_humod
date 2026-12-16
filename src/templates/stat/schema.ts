import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'stat',
	title: 'Stat / counter',
	summary: 'One exact number that counts up (or down), with unit and label; optional bar from → to, or a progress ring.',
	when: '«10 ثواني بدل 3 ساعات», prices, counts, percentages. Numbers always exact (philosophy).',
	looks: ['counter', 'bar', 'ring'],
	minSec: 2.2,
	props: z.object({
		look: z.enum(['counter', 'bar', 'ring']).default('counter').describe('counter: the big number · bar: two bars, before vs after · ring: a progress ring (percent)'),
		value: z.number().describe('The number shown at the end'),
		from: z.number().default(0).describe('Count starts here'),
		unit: z.string().max(20).default(''),
		label: z.string().max(50).optional(),
		compare: z.object({label: z.string().max(24), value: z.number(), unitLabel: z.string().max(20).optional()}).optional().describe('look bar: the "before" value (e.g. 180 minutes)'),
		decimals: z.number().int().min(0).max(2).default(0),
	}),
	sfx: () => [{at: 1.4, sfx: 'pop' as const}],
	example: {
		id: 'stat',
		voiceover: 'عشر ثواني، بدل ثلاث ساعات.',
		screen: {kicker: 'الوقت', headline: 'بدل ثلاث ساعات', accent: 'ساعات'},
		hamoudi: {expression: 'happy'},
		props: {look: 'bar', value: 10, from: 0, unit: 'ثواني', label: 'مع الطريقة الجديدة', compare: {label: 'قبل', value: 10800, unitLabel: '3 ساعات'}},
	},
});
