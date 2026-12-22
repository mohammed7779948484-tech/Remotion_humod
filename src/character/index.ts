/** Hamoudi layer (public API). The original 3D source lives in src/hamoudi/ and is used only through this. */
export {HamoudiActor, ACTOR_BOX, ACTOR_FILL} from './HamoudiActor';
export type {HamoudiActorProps, HamoudiAction} from './HamoudiActor';
export type {Expression, Stage, SkillId} from '../hamoudi';
export {gesturePose, beatWeight, livingPose} from './motion';
export type {HamoudiBeat, Gesture, Living} from './motion';
