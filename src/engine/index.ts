/** Engine layer: composition, scene context, template registry, transitions, sound, QA probe. */
export {HamoudiVideo} from './HamoudiVideo';
export {SceneProvider, useScene, useSceneOptional} from './SceneContext';
export type {SceneCtx} from './SceneContext';
export {SceneRenderer} from './SceneRenderer';
export {defineTemplate} from './template';
export type {TemplateDef} from './template';
export {CuedHamoudi, useNeighbours} from './CuedHamoudi';
export {useMouthOpen} from './useMouth';
export {TemplatePreview, TemplatePreviewSchema, previewScript, previewDuration} from './TemplatePreview';
export {ProofPlaceholder} from './ProofPlaceholder';
export {QA_LOG_PREFIX} from './SafeAreaProbe';
export type {QaReport, QaIssue} from './SafeAreaProbe';
export {presentationFor, timingFor} from './transitions';
export {ComponentPreview, ComponentPreviewSchema} from './ComponentPreview';
