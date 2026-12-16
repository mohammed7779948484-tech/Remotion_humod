import {z} from 'zod';

/** 1. Rename the folder to your shot id (lowercase slug). 2. Describe your props here. */
export const myShotPropsSchema = z.object({
	title: z.string(),
});
