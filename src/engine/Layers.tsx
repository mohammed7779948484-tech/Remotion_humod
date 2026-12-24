import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import type {FocusKey} from '../brand';
import {Depth} from '../primitives';
import {LIBRARY_COMPONENTS} from '../library/_registry/components';
import {componentMeta, layerWeight, resolveLayers, type AnchorCtx, type Layer, type ResolvedLayer, type Scene} from '../schema';
import type {ComponentDef} from './component';
import type {DirectorItem} from './director';

import {useAnchorCtx} from './anchorCtx';

export {useAnchorCtx};

/** Director input: every layer's start + region; camera layers turn into explicit focus keys. */
export const directorItems = (layers: readonly Layer[], ctx: AnchorCtx, hamoudi?: Scene['hamoudi'], template?: string): DirectorItem[] =>
	resolveLayers(layers, ctx, hamoudi, template).flatMap(({layer, props, from, durationInFrames}): DirectorItem[] => {
		const w = {from, durationInFrames};
		const meta = componentMeta(layer.use);
		if (meta?.category === 'hamoudi') return [{from: w.from, region: null}];
		const region = meta?.region ? meta.region(props as never) : null;
		if (meta?.category === 'camera') {
			const p = props as {zoom?: number; kind?: 'smooth' | 'snap' | 'cut'; hold?: boolean; creep?: boolean; jumps?: number; every?: number};
			if (p.jumps) {
				// video-shotcraft «rhythm-interrupt-moves» (jump-cut punch-in): same framing, hard jumps, no tween.
				const n = p.jumps;
				const step = Math.max(2, Math.round((p.every ?? 0.33) * ctx.fps));
				return Array.from({length: n}, (_, i) => ({from: w.from + i * step, region, forced: {at: w.from + i * step, dur: 1, region, zoom: 1 + ((p.zoom ?? 1.6) - 1) * ((i + 1) / n), kind: 'cut' as const}}));
			}
			const dur = p.creep ? Math.max(18, w.durationInFrames) : p.kind === 'snap' ? 5 : p.kind === 'cut' ? 1 : 18;
			const forced: FocusKey = {at: w.from, dur, region, zoom: p.zoom ?? 1.25, kind: p.creep ? 'smooth' : (p.kind ?? 'smooth')};
			return [{from: w.from, region, forced}];
		}
		return [{from: w.from, region}];
	});

/**
 * Renders a scene's layers of one plane. world layers sit inside the scene camera (they move with it),
 * screen layers sit on the glass above it. Camera layers render nothing (they drive the camera).
 */
/** Fades a layer in and out with its window weight (no piece pops on or off). */
const Weighted: React.FC<{durationInFrames: number; children: React.ReactNode}> = ({durationInFrames, children}) => {
	const f = useCurrentFrame();
	const w = layerWeight(f, durationInFrames);
	return <AbsoluteFill style={{opacity: w, pointerEvents: 'none'}}>{children}</AbsoluteFill>;
};

export const Layers: React.FC<{scene: Scene; plane: 'world' | 'screen'}> = ({scene, plane}) => {
	const ctx = useAnchorCtx(scene);
	const resolved: ResolvedLayer[] = useMemo(() => resolveLayers((scene.layers ?? []) as Layer[], ctx, scene.hamoudi, scene.template), [scene.layers, ctx, scene.hamoudi, scene.template]);
	if (!resolved.length) return null;
	return (
		<>
			{resolved.map(({layer, props, from, durationInFrames}, i) => {
				const meta = componentMeta(layer.use);
				if (!meta || meta.category === 'camera' || meta.category === 'hamoudi') return null;
				if ((layer.plane ?? meta.plane) !== plane) return null;
				const def = (LIBRARY_COMPONENTS as Record<string, ComponentDef>)[layer.use];
				if (!def) return null;
				const C = def.Component as React.FC<{props: unknown; durationInFrames: number}>;
				const body = (
					<Weighted durationInFrames={durationInFrames}>
						<C props={props} durationInFrames={durationInFrames} />
					</Weighted>
				);
				return (
					<Sequence key={`${layer.use}-${i}`} from={from} durationInFrames={durationInFrames} name={`layer · ${layer.use}`} layout="none">
						{plane === 'world' ? (
							// world layers move with the scene camera (and its focus moves) like the template's own content
							<Depth z={1} style={{pointerEvents: 'none'}}>
								{body}
							</Depth>
						) : (
							body
						)}
					</Sequence>
				);
			})}
		</>
	);
};
