import type {TransitionPresentation} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';

/**
 * Script transition id → @remotion/transitions presentation. RTL: forward motion comes from the left.
 * 'none' is a hard cut (no Transition element), used between consecutive walkthrough steps.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const presentationFor = (t: 'fade' | 'slide' | 'wipe'): TransitionPresentation<any> => {
	switch (t) {
		case 'slide':
			return slide({direction: 'from-left'});
		case 'wipe':
			return wipe({direction: 'from-left'});
		case 'fade':
		default:
			return fade();
	}
};
