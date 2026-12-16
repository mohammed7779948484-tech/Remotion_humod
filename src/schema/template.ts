import {z} from 'zod';
import {sceneBase} from './common';
import type {SfxCue} from './cues';

/**
 * The template contract (pure, no React). Every template and custom shot has a `schema.ts` whose
 * default export is `defineTemplateSchema({...})`. `npm run gen` discovers the folders and builds the
 * registry, so adding a template = adding one folder.
 */
export type TemplateKind = 'template' | 'custom';

export type TemplateMeta<Id extends string = string, P extends z.ZodType = z.ZodType> = {
	/** Must equal the folder name. Custom shots must start with `x-`. */
	id: Id;
	kind?: TemplateKind;
	title: string;
	/** One line: what it shows. */
	summary: string;
	/** When to use it in the video structure. */
	when: string;
	/** Visual variants selectable from the script with `props.look`. First = default. */
	looks?: readonly string[];
	/** Props schema (use .prefault({}) when every prop is optional). */
	props: P;
	/** Shortest sensible duration (seconds) when sized by the voice. */
	minSec?: number;
	/** Seconds added after the voice (e.g. the proof hold). */
	extraSec?: (props: z.output<P>) => number;
	/** Hard cap (seconds); QA fails above it. */
	maxSec?: number;
	/** Sound effects this template triggers, in seconds from the scene start (taps, pops, dings). */
	sfx?: (props: z.output<P>) => SfxCue[];
	/** A complete scene (without `template`) used by the catalog, previews and tests. */
	example: Record<string, unknown>;
};

export const defineTemplateSchema = <Id extends string, P extends z.ZodType>(meta: TemplateMeta<Id, P>) => {
	const sceneSchema = z.object({...sceneBase, template: z.literal(meta.id), props: meta.props});
	return {...meta, kind: meta.kind ?? ('template' as TemplateKind), sceneSchema};
};

/** Any registered template, loosely typed (for registries and the engine). */
export type TemplateSchemaDef = Omit<TemplateMeta, 'props' | 'extraSec' | 'sfx'> & {
	kind: TemplateKind;
	props: z.ZodType;
	sceneSchema: z.ZodType;
	extraSec?: (props: never) => number;
	sfx?: (props: never) => SfxCue[];
};
