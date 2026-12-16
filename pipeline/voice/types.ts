import type {WordTiming} from '../../src/schema/timeline';

/**
 * A voice provider turns text into an audio file. That is the whole contract: swapping the
 * temporary TTS for Mohammed's cloned voice means adding/choosing a provider, never touching a scene.
 */
export type VoiceRequest = {text: string; voiceId?: string; rate: number; episodeId: string; sceneId: string};
export type VoiceResult = {
	/** Absolute path of the produced audio (any format ffmpeg reads). */
	file: string;
	/** Word timings if the provider gives them (ms from audio start). Otherwise they are estimated. */
	words?: WordTiming[];
};
export type VoiceProvider = {
	id: 'piper' | 'edge' | 'elevenlabs' | 'file';
	/** Short line for the report, e.g. "piper ar_JO-kareem-medium (offline placeholder)". */
	describe: (voiceId?: string) => string;
	/** Throws with a human fix if the provider cannot run here (missing binary, key, network). */
	check: () => void;
	synthesize: (req: VoiceRequest, outBase: string) => Promise<VoiceResult>;
};
