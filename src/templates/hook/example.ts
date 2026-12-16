import type {z} from 'zod';
import type {HookSceneSchema} from './schema';

/** Catalog example (also the Studio preview "Template-hook"). */
export const hookExample: z.input<typeof HookSceneSchema> = {
	id: 'hook',
	template: 'hook',
	voiceover: 'تخرجت، وما أحد رد عليك؟',
	screen: {headline: 'تخرجت وما أحد رد؟', accent: 'رد'},
	hamoudi: {expression: 'think', action: 'enter'},
	props: {variant: 'pain', showSkillCounter: true},
};
