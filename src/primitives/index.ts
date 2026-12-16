/** Primitives layer: reusable visual building blocks. Templates and custom shots import ONLY from here (and brand / engine / character). */
export {KineticText, kineticFrames} from './text/KineticText';
export type {KineticTextProps} from './text/KineticText';
export {ScreenText, screenTextFrames} from './text/ScreenText';
export type {ScreenTextValue, ScreenTextSurface} from './text/ScreenText';
export {Captions} from './text/Captions';
export {PhoneFrame, PHONE} from './ui/PhoneFrame';
export {UiBlocks, resolveAsset} from './ui/UiBlocks';
export {TapFinger} from './ui/Finger';
export {LowerThird} from './overlays/LowerThird';
export {CommentCard} from './overlays/CommentCard';
export {SkillCounter} from './overlays/SkillCounter';
export {SkillUnlockedBadge} from './overlays/SkillUnlockedBadge';
export {SpeechBubble} from './overlays/SpeechBubble';
export {Tag} from './overlays/Tag';
export {Background} from './fx/Background';
export {Camera, Depth} from './fx/Camera';
export {LightSweep} from './fx/LightSweep';
export {Glow, glowShadow} from './fx/Glow';
