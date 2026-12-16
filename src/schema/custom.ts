import {z} from 'zod';
import {sceneBase} from './common';

/**
 * Custom shot (extension point). A one-off, fully coded component in src/custom-shots/<shotId>/,
 * referenced from the script by id. Its own `schema.ts` validates `props` (see custom-shots/schemas.ts).
 */
export const CustomSceneSchema = z.object({
	...sceneBase,
	template: z.literal('custom'),
	props: z.object({
		shotId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/).describe('Folder name in src/custom-shots/'),
		props: z.record(z.string(), z.unknown()).default({}).describe("Validated by the shot's own schema"),
	}),
});
export type CustomScene = z.infer<typeof CustomSceneSchema>;
