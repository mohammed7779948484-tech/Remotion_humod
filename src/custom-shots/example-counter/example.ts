import type {z} from 'zod';
import type {CustomSceneSchema} from '../../schema/custom';

export const customExample: z.input<typeof CustomSceneSchema> = {
	id: 'price',
	template: 'custom',
	voiceover: 'كم تكلف؟ ولا ريال.',
	screen: {kicker: 'كم تكلف؟', headline: 'ولا ريال', accent: 'ريال'},
	hamoudi: {expression: 'cocky'},
	props: {shotId: 'example-counter', props: {from: 22, to: 0, unit: 'دولار', caption: 'كان الاشتراك الشهري'}},
};
