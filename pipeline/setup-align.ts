/** Installs whisper.cpp + the multilingual `base` model into .cache/whisper (npm run setup:align). Used only to align word timings. */
import path from 'node:path';
import {downloadWhisperModel, installWhisperCpp} from '@remotion/install-whisper-cpp';
import {CACHE} from './lib/paths';

export const WHISPER_DIR = path.join(CACHE, 'whisper');
export const WHISPER_VERSION = '1.5.5';
export const WHISPER_MODEL = 'base' as const;

if (import.meta.url === `file://${process.argv[1]}`) {
	await installWhisperCpp({to: WHISPER_DIR, version: WHISPER_VERSION});
	await downloadWhisperModel({model: WHISPER_MODEL, folder: WHISPER_DIR});
	console.log(`whisper.cpp ${WHISPER_VERSION} + ${WHISPER_MODEL} ready in ${WHISPER_DIR}`);
}
