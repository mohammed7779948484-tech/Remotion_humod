import type {Caption} from '@remotion/captions';
import {TransitionSeries} from '@remotion/transitions';
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FONT_FAMILY} from '../brand';
import {Background, Captions} from '../primitives';
import type {TransitionKind, VideoProps} from '../schema';
import {SafeAreaProbe} from './SafeAreaProbe';
import {SceneProvider} from './SceneContext';
import {SceneRenderer} from './SceneRenderer';
import {Sound} from './Sound';
import {presentationFor, timingFor} from './transitions';
import {VoiceTrack} from './VoiceTrack';

/**
 * The one composition every episode renders through. Input = validated script + timeline.
 * Layers: background (continuous, never cut) → scenes (TransitionSeries, each inside its camera) →
 * captions → sound (music bed with ducking + auto SFX). Voices play per scene.
 */
export const HamoudiVideo: React.FC<VideoProps> = ({script, timeline, qa, quality, audioOnly}) => {
	const captions = useMemo<Caption[]>(() => {
		if (!script.captions.enabled) return [];
		const out: Caption[] = [];
		timeline.scenes.forEach((t) => {
			if (!t.voice) return;
			const offsetMs = ((t.from + t.voiceStartFrame) / timeline.fps) * 1000;
			t.voice.words.forEach((w) => out.push({text: ` ${w.text}`, startMs: offsetMs + w.startMs, endMs: offsetMs + w.endMs, timestampMs: offsetMs + (w.startMs + w.endMs) / 2, confidence: 1}));
		});
		return out;
	}, [script.captions.enabled, timeline]);

	if (audioOnly) {
		// audio pass: same voice timing, no visuals (no WebGL), so it renders in seconds
		return (
			<AbsoluteFill>
				{script.scenes.map((scene, i) => {
					const t = timeline.scenes[i];
					return (
						<Sequence key={scene.id} from={t.from} durationInFrames={t.durationInFrames} layout="none">
							<SceneProvider value={{script, sceneIndex: i, voice: t.voice, voiceStartFrame: t.voiceStartFrame, durationInFrames: t.durationInFrames, qa: false, quality}}>
								<VoiceTrack />
							</SceneProvider>
						</Sequence>
					);
				})}
				<Sound script={script} timeline={timeline} />
			</AbsoluteFill>
		);
	}

	return (
		<AbsoluteFill style={{fontFamily: FONT_FAMILY}}>
			<Background seed={script.meta.id} dust={quality === 'final'} />
			<TransitionSeries>
				{script.scenes.flatMap((scene, i) => {
					const t = timeline.scenes[i];
					const containerId = `scene-${scene.id}`;
					const items: React.ReactNode[] = [];
					if (i > 0 && t.transitionInFrames > 0) {
						const kind = t.transition as TransitionKind;
						items.push(<TransitionSeries.Transition key={`${scene.id}-tr`} presentation={presentationFor(kind)} timing={timingFor(kind)} />);
					}
					items.push(
						<TransitionSeries.Sequence key={scene.id} name={`${i + 1}. ${scene.template} · ${scene.id}`} durationInFrames={t.durationInFrames}>
							<SceneProvider value={{script, sceneIndex: i, voice: t.voice, voiceStartFrame: t.voiceStartFrame, durationInFrames: t.durationInFrames, qa, quality}}>
								<AbsoluteFill id={containerId}>
									<SceneRenderer scene={scene} />
									<VoiceTrack />
									{qa ? <SafeAreaProbe sceneId={scene.id} containerId={containerId} checkAtFrame={Math.max(0, t.durationInFrames - 12)} /> : null}
								</AbsoluteFill>
							</SceneProvider>
						</TransitionSeries.Sequence>,
					);
					return items;
				})}
			</TransitionSeries>
			{captions.length > 0 ? <Captions captions={captions} platform={script.captions.platform} /> : null}
			<Sound script={script} timeline={timeline} />
		</AbsoluteFill>
	);
};
