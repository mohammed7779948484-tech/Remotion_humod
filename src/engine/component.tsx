import type React from 'react';
import type {z} from 'zod';
import type {ComponentSchemaDef} from '../schema';

/** What a library component receives: its validated props and its own length (the layer window). */
export type ComponentRenderProps<P> = {props: P; durationInFrames: number};

/**
 * Component side of a library component (src/library/<category>/<id>/index.tsx default-exports
 * `defineComponent(schema, Component)`). The engine plays it inside a <Sequence> that starts on its
 * anchor word, so `useCurrentFrame()` is 0 when the layer appears.
 */
export type ComponentDef<D extends ComponentSchemaDef = ComponentSchemaDef> = {
	meta: D;
	Component: React.FC<ComponentRenderProps<z.output<D['props']>>>;
};

export const defineComponent = <D extends ComponentSchemaDef>(meta: D, Component: React.FC<ComponentRenderProps<z.output<D['props']>>>): ComponentDef<D> => ({meta, Component});
