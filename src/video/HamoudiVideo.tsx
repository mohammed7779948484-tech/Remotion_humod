import type {Caption} from '@remotion/captions';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {VoiceTrack} from '../audio/VoiceTrack';
import {Background} from '../primitives/Background';
import {Captions} from '../primitives/text/Captions';
import {presentationFor} from '../primitives/transitions';
import {SafeAreaProbe} from '../qa/SafeAreaProbe';
import type {VideoProps} from '../schema/timeline';
import {SceneRenderer} from '../templates';
import {FONT_FAMILY, MOTION} from '../tokens';
import {SceneProvider} from './SceneContext';

/**
 * The one composition every episode renders through. Input = validated script + timeline
 * (see src/schema/timeline.ts). Layers: background → scenes (TransitionSeries) → optional captions.
 * Each scene gets its voice, timing and the script through SceneContext.
 */
export const HamoudiVideo: React.FC<VideoProps> = ({script, timeline, qa}) => {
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

	return (
		<AbsoluteFill style={{fontFamily: FONT_FAMILY}}>
			<Background seed={script.meta.id} />
			<TransitionSeries>
				{script.scenes.flatMap((scene, i) => {
					const t = timeline.scenes[i];
					const containerId = `scene-${scene.id}`;
					const items: React.ReactNode[] = [];
					if (i > 0 && t.transitionInFrames > 0 && scene.transition !== 'none') {
						items.push(<TransitionSeries.Transition key={`${scene.id}-tr`} presentation={presentationFor(scene.transition)} timing={linearTiming({durationInFrames: t.transitionInFrames})} />);
					}
					items.push(
						<TransitionSeries.Sequence key={scene.id} name={`${i + 1}. ${scene.template} · ${scene.id}`} durationInFrames={t.durationInFrames}>
							<SceneProvider value={{script, sceneIndex: i, voice: t.voice, voiceStartFrame: t.voiceStartFrame, durationInFrames: t.durationInFrames, qa}}>
								<AbsoluteFill id={containerId}>
									<SceneRenderer scene={scene} />
									<VoiceTrack />
									{qa ? <SafeAreaProbe sceneId={scene.id} containerId={containerId} checkAtFrame={Math.max(0, t.durationInFrames - MOTION.transitionFrames - 2)} /> : null}
								</AbsoluteFill>
							</SceneProvider>
						</TransitionSeries.Sequence>,
					);
					return items;
				})}
			</TransitionSeries>
			{captions.length > 0 ? <Captions captions={captions} platform={script.captions.platform} /> : null}
		</AbsoluteFill>
	);
};
