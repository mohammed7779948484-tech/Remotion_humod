import type React from 'react';
import {ExampleCounter} from './example-counter';
import type {CustomShotProps} from './types';

/**
 * Registry of custom-shot COMPONENTS (browser). Add one line per shot, and its schema in ./schemas.ts.
 * The script references a shot by its id: {template: 'custom', props: {shotId: 'example-counter', props: {...}}}
 */
export const CUSTOM_SHOTS: Record<string, React.FC<CustomShotProps>> = {
	'example-counter': ExampleCounter,
};
