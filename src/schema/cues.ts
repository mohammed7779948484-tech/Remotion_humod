/**
 * Pure rules shared by the timeline (Node) and the engine (browser): how `auto` transitions resolve,
 * how long each transition lasts, and which sound effect goes with it.
 */
export type TransitionKind = 'cut' | 'fade' | 'slide' | 'wipe' | 'push' | 'zoom' | 'whip' | 'match' | 'flash';
export const SFX_IDS = ['whoosh', 'whip', 'tap', 'pop', 'ding', 'swish', 'fail'] as const;
export type SfxId = (typeof SFX_IDS)[number];
export type SfxCue = {at: number; sfx: SfxId; volume?: number};

/** Overlap in frames per transition (all shorter than the voice tail padding of 12 frames). */
export const TRANSITION_FRAMES: Record<TransitionKind, number> = {cut: 0, fade: 8, slide: 10, wipe: 10, push: 10, zoom: 10, whip: 8, match: 6, flash: 10};
export const TRANSITION_SFX: Partial<Record<TransitionKind, SfxId>> = {push: 'whoosh', zoom: 'whoosh', whip: 'whip', slide: 'swish', wipe: 'swish', flash: 'swish'};

export const resolveTransition = (requested: string, template: string, prevTemplate: string | null): TransitionKind => {
	if (prevTemplate === null) return 'cut';
	if (requested === 'none' || requested === 'cut') return 'cut';
	if (requested !== 'auto') return requested as TransitionKind;
	if (prevTemplate === template) return 'match';
	if (prevTemplate === 'hook') return 'whip';
	if (template === 'proof' || template === 'before-after') return 'zoom';
	if (template === 'outro') return 'flash';
	if (template === 'failure') return 'cut';
	return 'push';
};
