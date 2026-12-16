/**
 * Studio / CLI config. The one-command pipeline (pipeline/make.ts) uses the Node APIs and passes the
 * same options itself (see pipeline/render.ts).
 */
import {Config} from '@remotion/cli/config';

Config.setRspack(true);
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// WebGL for Hamoudi (React Three Fiber). From the Hamoudi source: ANGLE renders reliably headless.
Config.setChromiumOpenGlRenderer('angle');
