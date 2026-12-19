import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import type {FocusKey} from '../brand';
import {Depth} from '../primitives';
import {LIBRARY_COMPONENTS} from '../library/_registry/components';
import {componentMeta, layerWindow, type AnchorCtx, type Layer, type Scene} from '../schema';
import type {ComponentDef} from './component';
import {useScene} from './SceneContext';
import type {DirectorItem} from './director';

/** The anchor context of the current scene (real word timings when the voice exists). */
export const useAnchorCtx = (scene: Scene): AnchorCtx => {
	const {voice, voiceStartFrame, durationInFrames, script} = useScene();
	const {fps} = useVideoConfig();
	return useMemo(
		() => ({fps, durationInFrames, voiceStartFrame, voiceover: scene.voiceover, words: voice?.words ?? null, rate: scene.voiceRate ?? script.voice.rate}),
		[fps, durationInFrames, voiceStartFrame, scene.voiceover, scene.voiceRate, voice, script.voice.rate],
	);
};

/** Director input: every layer's start + region; camera layers turn into explicit focus keys. */
export const directorItems = (layers: readonly Layer[], ctx: AnchorCtx): DirectorItem[] =>
	layers.map((layer) => {
		const w = layerWindow(layer, ctx);
		const meta = componentMeta(layer.use);
		const region = meta?.region ? meta.region(layer.props as never) : null;
		if (meta?.category === 'camera') {
			const p = layer.props as {zoom?: number; kind?: 'smooth' | 'snap'; hold?: boolean};
			const forced: FocusKey = {at: w.from, dur: p.kind === 'snap' ? 5 : 18, region, zoom: p.zoom ?? 1.25, kind: p.kind ?? 'smooth'};
			return {from: w.from, region, forced};
		}
		return {from: w.from, region};
	});

/**
 * Renders a scene's layers of one plane. world layers sit inside the scene camera (they move with it),
 * screen layers sit on the glass above it. Camera layers render nothing (they drive the camera).
 */
export const Layers: React.FC<{scene: Scene; plane: 'world' | 'screen'}> = ({scene, plane}) => {
	const ctx = useAnchorCtx(scene);
	const layers = (scene.layers ?? []) as Layer[];
	if (!layers.length) return null;
	return (
		<>
			{layers.map((layer, i) => {
				const meta = componentMeta(layer.use);
				if (!meta || meta.category === 'camera') return null;
				if ((layer.plane ?? meta.plane) !== plane) return null;
				const def = (LIBRARY_COMPONENTS as Record<string, ComponentDef>)[layer.use];
				if (!def) return null;
				const w = layerWindow(layer, ctx);
				const C = def.Component as React.FC<{props: unknown; durationInFrames: number}>;
				return (
					<Sequence key={`${layer.use}-${i}`} from={w.from} durationInFrames={w.durationInFrames} name={`layer · ${layer.use}`} layout="none">
						{plane === 'world' ? (
							// world layers move with the scene camera (and its focus moves) like the template's own content
							<Depth z={1} style={{pointerEvents: 'none'}}>
								<C props={layer.props} durationInFrames={w.durationInFrames} />
							</Depth>
						) : (
							<AbsoluteFill style={{pointerEvents: 'none'}}>
								<C props={layer.props} durationInFrames={w.durationInFrames} />
							</AbsoluteFill>
						)}
					</Sequence>
				);
			})}
		</>
	);
};
