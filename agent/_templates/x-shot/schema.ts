import {z} from 'zod';
import {defineTemplateSchema} from '../../schema/define';

/**
 * Starter for a custom shot. Copy this folder to src/custom-shots/x-<name>/, set id to the folder
 * name, describe the props, write index.tsx, then `npm run gen` (or `npx hamoudi new-shot x-<name>`).
 */
export default defineTemplateSchema({
	id: 'x-my-shot',
	kind: 'custom',
	title: 'My shot',
	summary: 'What it shows, in one line.',
	when: 'When to use it.',
	props: z.object({
		title: z.string(),
	}),
	example: {id: 'my-shot', voiceover: '', screen: {headline: 'عنوان'}, props: {title: 'مثال'}},
});
