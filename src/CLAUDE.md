# src/ — the Remotion code (layers)

A normal video never needs edits here: use the tools ([agent/02-make-a-video](../agent/02-make-a-video/CLAUDE.md)). Before adding anything read [agent/05-reuse-first](../agent/05-reuse-first/CLAUDE.md).

Layers, lowest first. Each has an `index.ts` barrel; import another layer ONLY through its barrel (ESLint enforces it). Two leaf barrels exist to avoid cycles with the registry: template `schema.ts` files import `schema/define`, template `index.tsx` files import `engine/kit`.

| Layer | Path | Holds |
|---|---|---|
| brand | `brand/` | `tokens.ts` (colours from `hamoudi/tokens.ts`, type, spacing, safe areas), `motion.ts` (EASE, SPRING, BEAT, `ease`/`springAt`/`mix`, kinetic styles, camera moves), `fonts.ts` |
| schema | `schema/` | the contract (pure, Node + browser): `common`, `template` (`defineTemplateSchema`), `component` (`defineComponentSchema`, anchors; a leaf: must not import common), `layers` (layer union, anchor → frame), `script` (union over the registry), `timeline` (durations, sound cues, word-level ducking), `cues` (transitions + SFX ids), `ui` |
| character | `character/` | `HamoudiActor` (typed wrapper: expression, action presets, stage, mouth, placement, proof-in-face). The original 3D source is `hamoudi/` ([do not edit](hamoudi/CLAUDE.md)) |
| primitives | `primitives/` | `text/` KineticText (8 styles), ScreenText (4 surfaces), Captions · `ui/` PhoneFrame, UiBlocks, TapFinger · `overlays/` LowerThird, CommentCard, SkillCounter, SkillUnlockedBadge, Tag, SpeechBubble · `fx/` Background, Camera + Depth, LightSweep, Glow |
| engine | `engine/` | `HamoudiVideo`, `SceneContext` (`useScene()`), `SceneRenderer` (registry lookup + camera + layers), `Layers` (plays a scene's layers on their words), `director` (automatic focus moves), `component.tsx` (`defineComponent`), `transitions.tsx` (custom presentations), `Sound` (music ducking + SFX), `VoiceTrack`, `CuedHamoudi`, `SafeAreaProbe`, `TemplatePreview`, `template.tsx` (`defineTemplate`) |
| templates | `templates/<id>/` | `schema.ts` + `index.tsx`, nothing else to edit: `npm run gen` writes `templates/_registry/` |
| custom shots | `custom-shots/x-<name>/` | same shape, kind `custom` ([guide](../agent/04-custom-shots/CLAUDE.md)) |
| library | `library/<category>/<id>/` | layer-2 components placed on scenes as `layers` (anchored to words): `schema.ts` (`defineComponentSchema`, from `schema/component`) + `index.tsx` (`defineComponent`, from `engine/kit`). `npm run gen` writes `library/_registry/`. `library/agpl/` holds the AGPL parts, isolated ([guide](../agent/07-component-library/CLAUDE.md)) |
| root | `Root.tsx`, `index.ts` | compositions: `HamoudiVideo`, `Templates/*`, `Looks/*`, `Assets/ProofPlaceholder` |

## Add a template
1. Search first (05-reuse-first). 2. Create `templates/<id>/schema.ts` (`defineTemplateSchema` with props, looks, example, sfx, min/max sec) and `index.tsx` (`defineTemplate(schema, Component, {camera})`). 3. `npm run typecheck && npm test && npm run catalog`. Nothing else changes.

Rules: animate only from `useCurrentFrame()`; no CSS animations; no `useFrame()` in 3D; every visual value from brand; text containers carry `data-qa-text`, big visuals `data-qa-box`.
