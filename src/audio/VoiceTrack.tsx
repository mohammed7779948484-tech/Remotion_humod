import {Audio} from '@remotion/media';
import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {useScene} from '../video/SceneContext';

/**
 * Plays the scene's voice-over. Scenes never reference audio files directly: the voice pipeline
 * writes public/build/<episode>/vo/<sceneId>.(wav|mp3) and the timeline points here. Swapping the TTS
 * for Mohammed's cloned voice only changes the files, never a scene.
 */
export const VoiceTrack: React.FC = () => {
	const {voice, voiceStartFrame} = useScene();
	if (!voice) return null;
	return (
		<Sequence from={voiceStartFrame} name="Voice" layout="none">
			<Audio src={staticFile(voice.src)} />
		</Sequence>
	);
};
