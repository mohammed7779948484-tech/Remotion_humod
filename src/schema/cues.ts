/**
 * Pure rules shared by the timeline (Node) and the engine (browser): how `auto` transitions resolve,
 * how long each transition lasts, and which sound effect goes with it.
 */
export type TransitionKind = 'cut' | 'fade' | 'slide' | 'wipe' | 'push' | 'zoom' | 'whip' | 'match' | 'flash' | 'iris' | 'tiles' | 'shards' | 'zigzag' | 'page' | 'ink' | 'pixel' | 'brush' | 'blinds' | 'barn' | 'glitch' | 'lift' | 'leak' | 'whiteout';
import {SFX_KIT} from '../templates/_registry/sfx-kit';

/** The original seven (public/audio/sfx/<id>.wav) + the generated kit (public/audio/sfx/kit/<id>.wav, from Earshot and Mixkit; CREDITS.md there). */
export const CORE_SFX_IDS = ['whoosh', 'whip', 'tap', 'pop', 'ding', 'swish', 'fail'] as const;
export const SFX_IDS = [...CORE_SFX_IDS, ...SFX_KIT] as const;
export type SfxId = (typeof SFX_IDS)[number];
/** File under public/ for a sound id. */
export const sfxFile = (id: SfxId): string => ((CORE_SFX_IDS as readonly string[]).includes(id) ? `audio/sfx/${id}.wav` : `audio/sfx/kit/${id}.wav`);
export type SfxCue = {at: number; sfx: SfxId; volume?: number};

/** Overlap in frames per transition (all shorter than the voice tail padding of 12 frames). */
export const TRANSITION_FRAMES: Record<TransitionKind, number> = {cut: 0, fade: 8, slide: 10, wipe: 10, push: 10, zoom: 10, whip: 8, match: 6, flash: 10, iris: 11, tiles: 11, shards: 10, zigzag: 10, page: 11, ink: 11, pixel: 10, brush: 11, blinds: 10, barn: 11, glitch: 6, lift: 10, leak: 10, whiteout: 8};
export const TRANSITION_SFX: Partial<Record<TransitionKind, SfxId>> = {push: 'whoosh', zoom: 'whoosh', whip: 'whip', slide: 'swish', wipe: 'swish', flash: 'swish', iris: 'swoosh-in', tiles: 'click-snap', shards: 'glitch-short', zigzag: 'swipe', page: 'page-turn', ink: 'whoosh-airy', pixel: 'glitch-data', brush: 'swoosh-in', blinds: 'swish', barn: 'whoosh', glitch: 'glitch-short', lift: 'swoosh-in', leak: 'whoosh-airy', whiteout: 'swish'};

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
