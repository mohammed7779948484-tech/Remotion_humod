# src/ — the Remotion code (code map)

Conventional React/TypeScript. A normal video never needs edits here: see [agent/02-make-a-video](../agent/02-make-a-video/CLAUDE.md). Before adding anything, read [agent/05-reuse-first](../agent/05-reuse-first/CLAUDE.md).

| Path | What |
|---|---|
| `Root.tsx`, `index.ts` | compositions: `HamoudiVideo` (all episodes), `Templates/*` previews, `Assets/ProofPlaceholder` |
| `tokens/index.ts` | THE design tokens (colours from `hamoudi/tokens.ts`, type, spacing, safe areas, motion) |
| `schema/` | the script contract: `script.ts` (Zod, `defineScript`), `common.ts`, `custom.ts`, `timeline.ts` (durations + voice → frames), `text.ts` |
| `templates/<id>/` | `schema.ts` (props), `<Id>.tsx` (component), `example.ts` (catalog example); `index.tsx` maps id → component |
| `primitives/` | `text/` (ScreenText, ArabicWordReveal, Captions, font), `ui/` (PhoneFrame, UiBlocks, TapFinger), `overlays/` (LowerThird, CommentCard, SkillCounter, SkillUnlockedBadge, Tag, SpeechBubble), `Background`, `transitions` |
| `character/HamoudiActor.tsx` | typed wrapper around the 3D character: expression, action, stage, voice-driven mouth, placement, proof-in-face |
| `hamoudi/` | the original 3D character source ([do not edit](hamoudi/CLAUDE.md)) |
| `audio/` | `VoiceTrack` (plays the scene's voice), `useMouthOpen` (lip sync from the voice envelope) |
| `video/` | `HamoudiVideo` (TransitionSeries of scenes), `SceneContext` (`useScene()`), `TemplatePreview`, `ProofPlaceholder` |
| `custom-shots/` | the extension point ([guide](../agent/04-custom-shots/CLAUDE.md)) |
| `qa/SafeAreaProbe.tsx` | in-browser layout check used by `npm run make` |

Rules: animate only from `useCurrentFrame()`; no CSS animations; no `useFrame()` in 3D; every visual value from `tokens`. After changing a template schema or example run `npm run catalog` and `npm run schema`; always `npm run typecheck`.
