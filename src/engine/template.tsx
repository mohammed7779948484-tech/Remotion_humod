import type React from 'react';
import type {z} from 'zod';
import type {CameraMove} from '../brand';
import type {TemplateSchemaDef} from '../schema';

/**
 * Component side of a template. Each template folder's index.tsx default-exports
 * `defineTemplate(schemaDef, Component, {camera})`; `npm run gen` registers it.
 */
export type TemplateDef<D extends TemplateSchemaDef = TemplateSchemaDef> = {
	meta: D;
	Component: React.FC<{scene: z.output<D['sceneSchema']>}>;
	/** Camera move when the script says camera: 'auto'. */
	camera: CameraMove;
	/** Frame used for the catalog still. */
	previewFrame?: number;
};

export const defineTemplate = <D extends TemplateSchemaDef>(meta: D, Component: React.FC<{scene: z.output<D['sceneSchema']>}>, opts: {camera?: CameraMove; previewFrame?: number} = {}): TemplateDef<D> => ({
	meta,
	Component,
	camera: opts.camera ?? 'drift',
	previewFrame: opts.previewFrame,
});
