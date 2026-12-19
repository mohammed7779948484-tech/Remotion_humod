import {Audio} from '@remotion/media';
import React, {useMemo} from 'react';
import {Sequence, staticFile} from 'remotion';
import {buildMusicGain, buildSoundCues, sfxFile, type VideoProps} from '../schema';

const SFX_FILE = (id: Parameters<typeof sfxFile>[0]) => staticFile(sfxFile(id));

/**
 * The sound layer of the whole video:
 * - music bed (public/audio/music/<name>.mp3), ducked automatically under the voice
 * - sound effects auto-synced to transitions and to template cues (taps, pops, dings)
 * Voices are played per scene by VoiceTrack, so this layer never touches the voice.
 */
export const Sound: React.FC<Pick<VideoProps, 'script' | 'timeline'>> = ({script, timeline}) => {
	const gain = useMemo(() => buildMusicGain(script, timeline), [script, timeline]);
	const cues = useMemo(() => buildSoundCues(script, timeline), [script, timeline]);
	return (
		<>
			{script.sound.music !== 'none' ? (
				<Sequence name="Music" layout="none">
					<Audio src={staticFile(`audio/music/${script.sound.music}.mp3`)} trimBefore={Math.round(script.sound.musicStartSec * 30)} volume={(f) => gain[Math.min(gain.length - 1, Math.max(0, f))] ?? 0} />
				</Sequence>
			) : null}
			{cues.map((c, i) => (
				<Sequence key={`${c.frame}-${c.sfx}-${i}`} from={c.frame} durationInFrames={120} name={`SFX ${c.sfx}`} layout="none">
					<Audio src={SFX_FILE(c.sfx)} volume={script.sound.sfxVolume * c.volume} />
				</Sequence>
			))}
		</>
	);
};
