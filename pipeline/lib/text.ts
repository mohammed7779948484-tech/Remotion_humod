import {splitWords} from '../../src/schema/text';
import {MOTION} from '../../src/tokens';

/** Same formula as revealFrames() in ArabicWordReveal, without importing React. */
export const revealFramesPure = (text: string) => Math.max(0, splitWords(text).length - 1) * MOTION.wordStagger + MOTION.wordIn;
