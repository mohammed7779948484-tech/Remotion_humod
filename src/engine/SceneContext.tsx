import React, {createContext, useContext} from 'react';
import type {Script} from '../schema';
import type {SceneVoice} from '../schema';

/** What every scene component can read without prop drilling: the script, its own voice and timing. */
export type SceneCtx = {
	script: Script;
	sceneIndex: number;
	voice: SceneVoice | null;
	/** Frame inside the scene where the voice starts. */
	voiceStartFrame: number;
	durationInFrames: number;
	qa: boolean;
	quality: 'final' | 'draft';
};

const Ctx = createContext<SceneCtx | null>(null);
export const SceneProvider: React.FC<{value: SceneCtx; children: React.ReactNode}> = ({value, children}) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useScene = (): SceneCtx => {
	const v = useContext(Ctx);
	if (!v) throw new Error('useScene() must be used inside a scene rendered by HamoudiVideo (or a SceneProvider)');
	return v;
};
/** Same, but null outside a scene (for primitives that also work standalone). */
export const useSceneOptional = () => useContext(Ctx);
