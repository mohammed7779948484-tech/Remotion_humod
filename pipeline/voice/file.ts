import fs from 'node:fs';
import path from 'node:path';
import {PUBLIC} from '../lib/paths';
import type {VoiceProvider} from './types';

/**
 * Pre-recorded audio: public/episodes/<episodeId>/vo/<sceneId>.(wav|mp3|m4a).
 * Use for real recordings by Mohammed or an external cloning tool's exports.
 */
export const file: VoiceProvider = {
	id: 'file',
	describe: () => 'pre-recorded files in public/episodes/<id>/vo/',
	check: () => {},
	synthesize: async (req) => {
		for (const ext of ['wav', 'mp3', 'm4a']) {
			const f = path.join(PUBLIC, 'episodes', req.episodeId, 'vo', `${req.sceneId}.${ext}`);
			if (fs.existsSync(f)) return {file: f};
		}
		throw new Error(`missing recording public/episodes/${req.episodeId}/vo/${req.sceneId}.(wav|mp3|m4a)`);
	},
};
