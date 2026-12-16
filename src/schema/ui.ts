import {z} from 'zod';
import {AssetSchema} from './common';

/**
 * Motion-graphics app UI, drawn as blocks. The phone shows these top-to-bottom.
 * Text inside the blocks must be the REAL text and results Hamoudi produced.
 */
export const UiBlockSchema = z.discriminatedUnion('type', [
	z.object({type: z.literal('appBar'), title: z.string(), subtitle: z.string().optional()}),
	z.object({type: z.literal('chat'), from: z.enum(['user', 'ai']), text: z.string()}),
	z.object({
		type: z.literal('input'),
		placeholder: z.string().optional(),
		text: z.string().default(''),
		/** Types `text` letter by letter (word by word for Arabic) during the scene. */
		typing: z.boolean().default(false),
		dir: z.enum(['rtl', 'ltr']).default('rtl'),
	}),
	z.object({type: z.literal('button'), label: z.string(), primary: z.boolean().default(true)}),
	z.object({type: z.literal('card'), title: z.string().optional(), body: z.string()}),
	z.object({type: z.literal('list'), items: z.array(z.string()).min(1).max(6), checked: z.boolean().default(false)}),
	z.object({type: z.literal('file'), name: z.string(), kind: z.enum(['pdf', 'docx', 'xlsx', 'pptx', 'image', 'link'])}),
	z.object({type: z.literal('image'), src: AssetSchema, height: z.number().min(80).max(900).default(360)}),
]);
export type UiBlock = z.infer<typeof UiBlockSchema>;
