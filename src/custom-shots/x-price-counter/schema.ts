import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

/** Example custom shot: a big number counting to the real price (e.g. «من 20 دولار إلى 0»). */
export default defineTemplateSchema({
	id: 'x-price-counter',
	kind: 'custom',
	title: 'Price counter (custom shot)',
	summary: 'A big number counting from → to, with unit and caption.',
	when: 'One-off: «كم تكلف؟ ولا ريال».',
	minSec: 2,
	props: z.object({
		from: z.number().default(0),
		to: z.number(),
		unit: z.string().default('').describe('e.g. «دولار بالشهر»'),
		caption: z.string().max(60).optional(),
	}),
	sfx: () => [{at: 1.3, sfx: 'pop'}],
	example: {
		id: 'price',
		voiceover: 'وكم تكلف؟ ولا ريال.',
		screen: {kicker: 'كم تكلف؟', headline: 'ولا ريال', accent: 'ريال'},
		hamoudi: {expression: 'cocky'},
		props: {from: 20, to: 0, unit: 'دولار بالشهر', caption: 'النسخة المجانية تكفي'},
	},
});
