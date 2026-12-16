import type {z} from 'zod';
import {exampleCounterPropsSchema} from './example-counter/schema';

/**
 * Registry of custom-shot PROP SCHEMAS (pure Zod, used by the pipeline in Node).
 * Add one line per shot. The component goes in ./registry.ts.
 */
export const CUSTOM_SHOT_SCHEMAS: Record<string, z.ZodType> = {
	'example-counter': exampleCounterPropsSchema,
};
