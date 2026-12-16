import {z} from 'zod';

/** Props for the example custom shot. Every custom shot has a schema.ts like this one. */
export const exampleCounterPropsSchema = z.object({
	from: z.number().default(0),
	to: z.number(),
	unit: z.string().default('').describe('e.g. «دولار»، «ثانية»'),
	caption: z.string().max(60).optional(),
});
export type ExampleCounterProps = z.infer<typeof exampleCounterPropsSchema>;
