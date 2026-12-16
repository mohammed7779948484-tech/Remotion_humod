import type {z} from 'zod';
import type {ProofSceneSchema} from './schema';

export const proofExample: z.input<typeof ProofSceneSchema> = {
	id: 'proof',
	template: 'proof',
	voiceover: 'وهذي النتيجة من جوالي.',
	screen: {headline: 'النتيجة الحقيقية', accent: 'الحقيقية'},
	hamoudi: {expression: 'smug'},
	props: {image: 'episodes/0001-arabic-cv/proof.png', frame: 'phone', label: 'الصفحة الأولى · PDF', holdSec: 1, placeholder: true},
};

/** Same proof, shown inside Hamoudi's screen face. */
export const proofFaceExample: z.input<typeof ProofSceneSchema> = {
	...proofExample,
	id: 'proof-face',
	screen: {headline: 'شوف بنفسك', accent: 'بنفسك'},
	props: {...proofExample.props, frame: 'hamoudi-screen'},
};
