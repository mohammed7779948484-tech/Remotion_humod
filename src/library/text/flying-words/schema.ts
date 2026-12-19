import {z} from 'zod';
import {defineComponentSchema} from '../../../schema/component';

export default defineComponentSchema({
	id: 'flying-words',
	category: 'text',
	title: 'Flying words tunnel',
	summary: 'Words (tool names, keywords) fly at the viewer through a perspective tunnel and brush past the camera.',
	when: 'To show "so many…" (tools, ideas, uses) behind a scene, or as a burst before a reveal. Background plane: keep the headline readable.',
	defaultSec: 2.4,
	plane: 'world',
	props: z.object({
		words: z.array(z.string().min(1)).min(3).max(18),
		/** 0..1, how bright the words get. */
		intensity: z.number().min(0.2).max(1).default(0.7),
	}),
	sfx: () => [{at: 0, sfx: 'whoosh-airy', volume: 0.6}],
	source: {project: 'video-shotcraft', path: 'references/shots/typography/flying-words.md', license: 'Apache-2.0', how: 'recipe'},
	example: {words: ['ChatGPT', 'Claude', 'Gemini', 'Canva', 'Notion', 'Gamma', 'Perplexity', 'CapCut']},
});
