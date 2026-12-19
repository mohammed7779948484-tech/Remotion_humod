/**
 * What a template's index.tsx may import from the engine: defineTemplate and scene helpers, with NO
 * dependency on the registry (the full `engine` barrel imports the registry → circular).
 */
export {defineTemplate} from './template';
export type {TemplateDef} from './template';
export {useScene, useSceneOptional} from './SceneContext';
export {CuedHamoudi, useNeighbours} from './CuedHamoudi';
export {useMouthOpen} from './useMouth';
export {defineComponent} from './component';
export type {ComponentDef, ComponentRenderProps} from './component';
