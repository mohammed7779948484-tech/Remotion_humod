import {z} from 'zod';
import type {SfxCue} from './cues';

/**
 * The component-library contract (layer 2 of the system). Pure Zod, no React, and NO import of
 * `common.ts` (common imports the library registry, so this file must stay a leaf).
 *
 * A component is a small reusable piece (a word that slams, a typing pill, a cursor click, a gauge…)
 * that the motion agent picks per video and places on a scene as a LAYER, anchored to a word of the
 * voice-over. Templates stay the stage; layers are what happens on it.
 *
 * Folder: src/library/<category>/<id>/{schema.ts, index.tsx}. `npm run gen` registers it.
 */
export const COMPONENT_CATEGORIES = ['text', 'ui', 'data', 'fx', 'camera', 'media', 'overlay', 'hamoudi'] as const;
export type ComponentCategory = (typeof COMPONENT_CATEGORIES)[number];

/** Where a reused component comes from (licence ledger: THIRD_PARTY.md). */
export type ComponentSource = {
	project: string;
	/** Path in the source project, e.g. "demos/interaction/glass-pill-dictation-typing". */
	path?: string;
	license: 'own' | 'MIT' | 'Apache-2.0' | 'AGPL-3.0';
	/** ported = code adapted; recipe = re-implemented from the project's recipe card / idea. */
	how: 'ported' | 'recipe' | 'wrapper';
};

/**
 * When a layer starts or ends, inside its scene.
 * - number: seconds from the scene start (0 = first frame)
 * - "word": the first time this word of the voice-over is spoken
 * - "word#2": its second occurrence · "word+0.2" / "word-0.3": offset in seconds
 * - "end" / "end-1": the scene end (minus seconds) · "voice" / "voice-end": voice start / end
 */
export const AnchorSchema = z
	.union([z.number().min(0).max(60), z.string().min(1)])
	.describe('Seconds from the scene start, or a word or phrase of the voice-over («كلمة», «عبارة من كلمتين», «كلمة#2», «كلمة@end» when it ends, «كلمة+0.2»), or "voice", "voice-end", "end", "end-1"');
export type Anchor = z.infer<typeof AnchorSchema>;

/** A rectangle in the 1080×1920 frame. Used by the camera director to frame a layer. */
export type Region = {x: number; y: number; w: number; h: number};

/** Path inside public/ or an https URL (local copy of common's AssetSchema: this file must not import common). */
export const LayerAssetSchema = z.string().min(1).describe('A path inside public/ (no leading slash) or an https:// URL');

export type ComponentMeta<Id extends string = string, P extends z.ZodType = z.ZodType> = {
	/** Must equal the folder name. */
	id: Id;
	category: ComponentCategory;
	title: string;
	summary: string;
	/** When the agent should pick it. */
	when: string;
	props: P;
	/** Default length when the layer has no `until` / `forSec`. */
	defaultSec: number;
	/** world = moves with the scene camera; screen = fixed on the glass (stickers, captions). */
	plane?: 'world' | 'screen';
	/** Sound effects in seconds from the layer start. */
	sfx?: (props: z.output<P>) => SfxCue[];
	/** Where it sits on screen (for the camera director). */
	region?: (props: z.output<P>) => Region;
	source: ComponentSource;
	/** Example props for the catalog, previews and tests. */
	example: Record<string, unknown>;
};

export const defineComponentSchema = <Id extends string, P extends z.ZodType>(meta: ComponentMeta<Id, P>) => {
	const layerSchema = z.object({
		use: z.literal(meta.id),
		at: AnchorSchema.default(0),
		until: AnchorSchema.optional(),
		forSec: z.number().min(0.2).max(20).optional().describe('Length in seconds (when `until` is not given)'),
		plane: z.enum(['world', 'screen']).optional(),
		/** true = the component's own sounds, false = silent, or one sound id for the start. */
		sfx: z.union([z.boolean(), z.string()]).default(true),
		props: meta.props,
	});
	return {...meta, plane: meta.plane ?? ('world' as const), layerSchema};
};

/** Any registered component, loosely typed. */
export type ComponentSchemaDef = Omit<ComponentMeta, 'props' | 'sfx' | 'region'> & {
	plane: 'world' | 'screen';
	props: z.ZodType;
	layerSchema: z.ZodType;
	sfx?: (props: never) => SfxCue[];
	region?: (props: never) => Region;
};

/** Vertical placement shared by text and UI components (centre y in the 1080×1920 frame, inside the text safe area). */
export const PLACEMENTS = ['top', 'upper', 'middle', 'lower'] as const;
export type Placement = (typeof PLACEMENTS)[number];
export const PlacementSchema = z
	.enum([...PLACEMENTS, 'auto'])
	.default('upper')
	.describe('top (under the safe top) · upper · middle · lower (above the platform UI) · auto (the engine picks a free row: not under Hamoudi, not on another layer shown at the same time)');
/** Centre y of each row. `auto` is resolved by the engine before a component sees it (resolveLayers); 640 is only a fallback. */
export const PLACEMENT_Y: Record<Placement | 'auto', number> = {top: 330, upper: 640, middle: 960, lower: 1260, auto: 640};

/**
 * The sound a component makes when it enters, when its schema declares none (idea from Explainroo's
 * stage: "entering elements add sound effects", engine/stage.js, MIT). A layer's own `sfx` setting wins.
 */
export const CATEGORY_SFX: Partial<Record<ComponentCategory, SfxCue[]>> = {
	text: [{at: 0, sfx: 'whoosh-soft' as SfxCue['sfx'], volume: 0.45}],
	ui: [{at: 0, sfx: 'pop-soft' as SfxCue['sfx'], volume: 0.55}],
	data: [{at: 0, sfx: 'tick-soft' as SfxCue['sfx'], volume: 0.5}],
	overlay: [{at: 0, sfx: 'pop-pluck' as SfxCue['sfx'], volume: 0.5}],
	media: [{at: 0, sfx: 'slide-panel' as SfxCue['sfx'], volume: 0.45}],
};
/** Named spots for camera layers and effects (x, y, w, h in the 1080×1920 frame). */
export const SPOTS = {
	top: {x: 80, y: 180, w: 920, h: 420},
	center: {x: 140, y: 620, w: 800, h: 680},
	bottom: {x: 80, y: 1100, w: 920, h: 420},
	hamoudi: {x: 40, y: 1060, w: 420, h: 420},
	phone: {x: 210, y: 380, w: 660, h: 1180},
} as const;
export const SpotSchema = z.enum(['top', 'center', 'bottom', 'hamoudi', 'phone']);
