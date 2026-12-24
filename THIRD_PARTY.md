# Third-party parts and their licences

Mohammed's use of this system is non-commercial. Every reused part is listed here with its licence so it can be
swapped quickly if that ever changes. Columns: **Swap if monetized?** = what a paid/commercial use would need.

## Code

| Part in this repo | From | Licence | How | Swap if monetized? |
|---|---|---|---|---|
| `src/brand/camera.ts` (zlerp, anchor, push-to maths) | Huashu Art Motion `scripts/engine/lib/camera.js` (via huashu-motion `runtime/clip/lib/camera.js`) | MIT © 2026 alchaincyf | ported | no (MIT) |
| `src/engine/director.ts` (automatic camera rules) | Explainroo `engine/director.js` | MIT © vincentsch | rules adapted | no |
| Phone readability check in `src/engine/SafeAreaProbe.tsx` | Explainroo `engine/readability.js` | MIT | adapted | no |
| `pipeline/audio/master.ts` (BS.1770 loudness, look-ahead limiter) | Huashu Motion `cli/lib/sound.js` | MIT © 2026 Huashu | ported | no |
| Word-level music ducking in `src/schema/timeline.ts` | Huashu Motion `duck()` | MIT | ported | no |
| `src/library/{text,ui,data,fx,camera}/*` marked *Apache-2.0* in their `schema.ts` `source` | video-shotcraft recipe cards and demos | Apache-2.0 © Vincentwei1021 | ported or re-implemented from the recipe | no (Apache-2.0: keep this notice) |
| `src/engine/transitions.tsx` `iris` | video-shotcraft `circle-match-iris` | Apache-2.0 | re-implemented | no |
| `src/library/agpl/**` (`screenshot-pan`, `terminal`, `stat-reveal`, `particles` + `_openmontage/` copies) | OpenMontage `remotion-composer/src/components/` | **AGPL-3.0** | copied verbatim (2 tiny documented edits) + wrappers | **review**: AGPL is copyleft. Commercial use is allowed, but distributing the system or running it as a service obliges sharing the whole combined source. To drop it: delete `src/library/agpl/` and run `npm run gen` |
| `src/library/media/lottie` | `@remotion/lottie` (official) | Remotion licence¹ | wrapper | see ¹ |
| **Round 2 (Dec 22, 2026): engine parts taken and rebuilt** | | | | |
| `findTerm` / anchor grammar in `src/schema/layers.ts` (phrases, `@end`) | Huashu Motion `runtime/clip/cues.js` `findWord` | MIT © 2026 Huashu | adapted | no |
| Layer hand-over and smoothstep weights (`resolveLayers`, `layerWeight`) | Stickman MCP `src/motion-layers.ts` `computeLayerWeight` | MIT © 2026 Stickman MCP contributors | adapted | no |
| Auto rows (`y: 'auto'`) | Explainroo `engine/layout.js` (layout areas) | MIT | idea | no |
| Category entrance sounds (`CATEGORY_SFX`) | Explainroo `engine/stage.js` | MIT | idea | no |
| Transitions `tiles`, `shards`, `zigzag`, `page`, `ink`, `pixel` | Huashu Art Motion `scripts/engine/transitions.js` (canvas) | MIT © 2026 alchaincyf | rewritten as Remotion presentations | no |
| Transition `brush` | Explainroo `engine/transitions.js` | MIT | rewritten | no |
| Impact kick, "big reframes are cuts" (`src/brand/camera.ts`, `src/engine/director.ts`) | Claude Animated Shorts `templates/bridge/story.ts` (camera grammar) | MIT © 2026 Mr omi | rules adapted | no |
| `src/library/media/page-cam` (2.5D camera over a screenshot) | video-shotcraft `template/src/aifl/live/PageCam.tsx` | Apache-2.0 | ported | no |
| `pipeline/audio/vendor/huashu-beats.js` (beat tracker) + `pipeline/audio/beats.ts` + cut-on-beat in `src/schema/timeline.ts` | Huashu Motion `cli/lib/beats.js`, `track.js` (cut alignment) | MIT © 2026 Huashu | vendored (1 documented edit) + rules adapted | no |
| `src/character/motion.ts` (living motion, word-timed gestures) | Stickman MCP `src/secondary-motion.ts` (preset weights), `src/motion-layers.ts` | MIT | adapted (no mocap data taken) | no |
| `src/library/hamoudi/*` | own, timing model after Stickman MCP | own | — | no |
| `pipeline/qa/motion.ts` (slideshow gate, pops, dead time, black frames) | Huashu Art Motion `scripts/film_gate.py`, Huashu Motion `cli/lib/qa.js`, Claude Animated Shorts `scripts/short_qa.py` | MIT | thresholds and method adapted | no |
| `pipeline/qa/film-review.ts` (independent reviewer) | Huashu Motion `skills/huashu-motion/references/verification.md` | MIT | rules adapted | no |
| 22 new library pieces marked *Apache-2.0* in their `schema.ts` (`blur-slide`, `marker-underline`, `outline-word-fill`, `typewriter-retype`, `word-roll`, `pill-slot`, `glitch-status`, `brace-reveal`, `list-reveal`, `chip-select`, `voice-wave`, `type-filter`, `spotlight`, `scan-bracket`, `annotate-circle`, `timeline-travel`, `scroll-brake`, `text-mask`, `beat-steps`, `stroke-build`, `camera-creep`, `page-cam`) | video-shotcraft recipe cards | Apache-2.0 | re-implemented from the recipe (RTL, per word) | no |
| `src/library/agpl/{bar-chart,line-chart,pie-chart,kpi-grid}` + `_openmontage/charts/` | OpenMontage `remotion-composer/src/components/charts/` | **AGPL-3.0** | copied (edits listed in `_openmontage/NOTICE.md`) + wrappers | **review** (same as the other AGPL parts) |
| **Round 3 (Dec 24, 2026): the rest of video-shotcraft** | | | | |
| 76 more library pieces marked *Apache-2.0* in their `schema.ts` `source` (the remaining recipe cards of typography, ui-entrance, effects, interaction, opening, outro, rhythm, camera, data and the transition components), plus `page-cam` presets `graze` / `steep` | video-shotcraft `references/shots/**` | Apache-2.0 © Vincentwei1021 | re-implemented from the recipe for 9:16 and Arabic (word by word, never letter by letter) | no |
| Transitions `blinds`, `barn`, `glitch`, `lift`, `leak`, `whiteout` in `src/engine/transitions.tsx` | video-shotcraft `wipe-transitions`, `page-turn-transitions`, `tear-streak-transitions`, `bottom-push-stack-wipe`, `transition-hidden-cut`, `white-flash-logo-simplify-cut` | Apache-2.0 | re-implemented | no |
| Jump-cut keys (`jumps` in `directorItems`, `camera-jump`) | video-shotcraft `rhythm-interrupt-moves` | Apache-2.0 | re-implemented | no |
| `src/library/_shared/kit.tsx`, `src/engine/ComponentPreview.tsx`, `pipeline/library-sheet.ts` | own | own | — | no |

## Assets

| Asset | From | Licence | Swap if monetized? |
|---|---|---|---|
| `public/audio/sfx/kit/*.wav` (67) | Earshot renders | output free for any use incl. commercial, no credit (sources CC0 / public domain) | no |
| `public/audio/sfx/kit/mixkit-*.wav` (6) | Mixkit via video-shotcraft | Mixkit SFX Free License | no |
| `public/audio/music/{calm-tech,focus-minimal,bright-step,playful-spark,gentle-story}.mp3` | Huashu Motion library `music-v1` | author dedication, any use incl. commercial; no warranty against content-ID matches | check claims; keep a licensed alternative ready |
| `public/lottie/text-to-lottie-sample.json` | Text to Lottie | MIT © 2026 Diffusion Studio | no |
| `public/lottie/check-done.json` | own (written for the demo, layer 3) | own | no |

## Reference material (read by the agent, not imported)

| Folder | From | Licence |
|---|---|---|
| `vendor/video-shotcraft/` (124 recipe cards + demo sources) | video-shotcraft @ `vendor/video-shotcraft/UPSTREAM` | Apache-2.0 (recipes credit their research sources in `shots/ATTRIBUTION.md`) |
| `vendor/claude-animated-shorts/` (ink outline, toon, lens blur, grade, synthesized audio, look reports) | Claude Animated Shorts | MIT (its reference frames were not copied) |
| `agent/08-build-missing/text-to-lottie/` | Text to Lottie skill | MIT |
| `agent/08-build-missing/motion-design/` | LottieFiles Motion Design Skill | MIT © 2025 LottieFiles |

## Looked at, used only as ideas (no licence to copy)

Motion Shelf (no licence: an index of projects only), Remtion_System (Mohammed's own repo; its engine was not ported, on his word), the Huashu author's cartoon character (`toon.js`, licensed for
that project only), and video-shotcraft's five sounds without a verifiable source. Nothing from them is in this repo.

¹ Remotion is free for individuals and companies of up to 3 people; larger companies need a company licence
(remotion.dev/license).
