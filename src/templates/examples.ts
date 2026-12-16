import {customExample} from '../custom-shots/example-counter/example';
import {hookExample} from './hook/example';
import {outroExample} from './outro/example';
import {proofExample, proofFaceExample} from './proof/example';
import {requestExample} from './request/example';
import {walkthroughExample} from './walkthrough/example';

/** One example per template (Studio "Templates" folder + agent/03-template-catalog). */
export const TEMPLATE_EXAMPLES = {
	hook: hookExample,
	request: requestExample,
	walkthrough: walkthroughExample,
	proof: proofExample,
	'proof-face': proofFaceExample,
	outro: outroExample,
	custom: customExample,
} as const;
