import {z} from 'zod';
import {AssetSchema, defineTemplateSchema} from '../../schema/define';

export default defineTemplateSchema({
	id: 'proof',
	title: 'Proof frame',
	summary: 'The REAL screenshot of the final result from Mohammed\'s phone, held ~1 s inside a motion frame.',
	when: 'After the steps (35 → 45 s). Required in missions (or before-after). Never a fake; a stand-in must set placeholder: true.',
	looks: ['phone', 'face', 'stamp'],
	minSec: 1.6,
	props: z.object({
		look: z.enum(['phone', 'face', 'stamp']).default('phone').describe('phone: slides into an animated phone · face: appears inside Hamoudi\'s screen face · stamp: a tilted card with a «دليل ✓» stamp slamming on it'),
		image: AssetSchema.describe('Real screenshot of the final result (portrait PNG/JPG)'),
		label: z.string().max(60).describe('Small line under the proof, e.g. «الصفحة الأولى · PDF»'),
		holdSec: z.number().min(0.6).max(2.5).default(1).describe('Extra seconds the proof stays after the voice'),
		placeholder: z.boolean().default(false).describe('Marks a stand-in image: renders «صورة تجريبية» on screen and QA warns. Never publish with true.'),
	}),
	extraSec: (p) => p.holdSec,
	sfx: (p) => [{at: 0.15, sfx: 'swish', volume: 0.6}, ...(p.look === 'stamp' ? [{at: 0.7, sfx: 'pop' as const}] : [])],
	example: {
		id: 'proof',
		voiceover: 'وهذي النتيجة من جوالي.',
		screen: {headline: 'النتيجة الحقيقية', accent: 'الحقيقية'},
		hamoudi: {expression: 'smug'},
		props: {look: 'stamp', image: 'episodes/0001-arabic-cv/proof.png', label: 'الصفحة الأولى · PDF', holdSec: 1, placeholder: true},
	},
});
