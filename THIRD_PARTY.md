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

## Assets

| Asset | From | Licence | Swap if monetized? |
|---|---|---|---|
| `public/audio/sfx/kit/*.wav` (67) | Earshot renders | output free for any use incl. commercial, no credit (sources CC0 / public domain) | no |
| `public/audio/sfx/kit/mixkit-*.wav` (6) | Mixkit via video-shotcraft | Mixkit SFX Free License | no |
| `public/audio/music/{calm-tech,focus-minimal,bright-step,playful-spark,gentle-story}.mp3` | Huashu Motion library `music-v1` | author dedication, any use incl. commercial; no warranty against content-ID matches | check claims; keep a licensed alternative ready |
| `public/lottie/text-to-lottie-sample.json` | Text to Lottie | MIT © 2026 Diffusion Studio | no |

## Reference material (read by the agent, not imported)

| Folder | From | Licence |
|---|---|---|
| `vendor/video-shotcraft/` (124 recipe cards + demo sources) | video-shotcraft @ `vendor/video-shotcraft/UPSTREAM` | Apache-2.0 (recipes credit their research sources in `shots/ATTRIBUTION.md`) |
| `vendor/claude-animated-shorts/` (ink outline, toon, lens blur, grade, synthesized audio, look reports) | Claude Animated Shorts | MIT (its reference frames were not copied) |
| `agent/08-build-missing/text-to-lottie/` | Text to Lottie skill | MIT |
| `agent/08-build-missing/motion-design/` | LottieFiles Motion Design Skill | MIT © 2025 LottieFiles |

## Looked at, used only as ideas (no licence to copy)

Motion Shelf (no licence: an index of projects only), the Huashu author's cartoon character (`toon.js`, licensed for
that project only), and video-shotcraft's five sounds without a verifiable source. Nothing from them is in this repo.

¹ Remotion is free for individuals and companies of up to 3 people; larger companies need a company licence
(remotion.dev/license).
