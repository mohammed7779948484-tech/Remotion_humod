# Reuse ledger — what was found, chosen, and changed

| Part | Found | Chosen | Licence | What we changed / why new code |
|---|---|---|---|---|
| Project setup | `create-video` templates: Blank, React Three Fiber, TikTok, Prompt to Video, Audiogram… | Blank scaffold (`create-video --blank --no-tailwind`) | Remotion licence¹ | Added Zod contract, pipeline, ICM layer |
| 3D character | Mohammed's Hamoudi R3F source | **Used as is** in `src/hamoudi/` (pristine copy in `vendor/hamoudi-r3f/`) | private | One optional prop `screenSlot` (proof inside the face); see `src/hamoudi/CHANGES.md`. Wrapped by `src/character/HamoudiActor.tsx` |
| 3D runtime | `@remotion/three`, three, @react-three/fiber, drei, postprocessing (versions from the Hamoudi source) | same | Remotion¹ / MIT | — |
| Animation presets | Hamoudi `anim/presets.ts` | reused for every action (`enter`, `abshir`, `think`, `oops`, `celebrate`, `point`, `levelUp`) | private | mapping in HamoudiActor |
| Font | `@remotion/google-fonts` (network at render), Fontsource Cairo, the Hamoudi source's self-hosted Cairo + loader | **Hamoudi source's `public/fonts` + `font.ts`** | OFL-1.1 | none (offline, deterministic) |
| Fit text | `@remotion/layout-utils` `fitText` | used in ScreenText, Captions | Remotion¹ | one-line-first sizing rule |
| Transitions | `@remotion/transitions` (fade/slide/wipe, TransitionSeries) | used | Remotion¹ | RTL direction (`from-left`) |
| Captions | `@remotion/captions`, Element «Word Highlight Captions», remotion-captions-kit (MIT) | `@remotion/captions` + adapted Element | Remotion¹ | Cairo, RTL, teal active word, per-platform Y; off by default |
| Lower third | Element «Name Lower Third» | adapted → `primitives/overlays/LowerThird.tsx` | Remotion¹ | RTL crop, Cairo, tokens, in/out per step |
| Comment card | Element «YouTube Comment Highlight» | adapted → `primitives/overlays/CommentCard.tsx` | Remotion¹ | Arabic, letter avatar (no photos), platform tag, consent-aware |
| Chat bubbles | Element «On-Screen Messages» | bubble-tail CSS reused in `primitives/ui/UiBlocks.tsx` | Remotion¹ | mirrored for RTL, phone palette |
| Counters | Element «Number Counter» | easing reused in `SkillCounter`, custom shot `example-counter` | Remotion¹ | — |
| Safe zones | Element «Social Safe Zones» | its Reels/TikTok UI PNGs in `public/qa/` | Remotion¹ | used in the QA contact sheet |
| Background | `@remotion/noise` | used (teal spot drift) + SVG feTurbulence grain | Remotion¹ | — |
| Phone mockup, app UI blocks, tap finger | searched npm + Remotion Elements + kinetica-remotion (MIT, needs Tailwind v4): no RTL app-UI kit | **new code** `primitives/ui/` | — | nothing offered RTL Arabic app screens driven by data; kept pure CSS |
| Screen text (3 layers), word reveal | no Arabic word-by-word component found | **new code** `primitives/text/` | — | needed RTL + word (not letter) animation + accent rule |
| Skill badge, speech bubble, tag | none matching the brand | **new code** (small) | — | brand-specific |
| Script contract | Zod 4 (`discriminatedUnion`, `toJSONSchema`), `@remotion/zod-types` | Zod 4 | MIT | — |
| Voice (temporary) | edge-tts `ar-YE-SalehNeural`, Piper `ar_JO-kareem-medium`, ElevenLabs | Piper (offline default), edge-tts, ElevenLabs provider for the clone | Piper CLI GPL-3.0 (run as a separate tool, not linked); voice model: see its MODEL_CARD; edge-tts LGPL-3.0/MIT (uses Microsoft's endpoint unofficially: placeholder only) | provider interface, lexicon, cache, loudnorm |
| Lip sync | `@remotion/media-utils` visualizeAudio (as in the Hamoudi README) | **pipeline RMS envelope per frame** (ffmpeg) | — | provider-independent, no audio decoding in the browser |
| Rendering | `@remotion/renderer` + `@remotion/bundler` | used | Remotion¹ | ANGLE GL (from the Hamoudi source config) |
| QA | `ffprobe`/`ffmpeg ebur128`, Remotion `onBrowserLog` | used | LGPL/GPL (ffmpeg binaries) | in-page layout probe is new code |
| Agent layer | ICM (Interpretable Context Methodology, MIT) | used | MIT | folder contracts named CLAUDE.md |

| **v2 additions** | | | | |
| Layered architecture + registry | — | codegen (`pipeline/gen.ts`) writes `src/templates/_registry/*` from the folders | — | new code: Remotion has no plug-in registry; codegen keeps types and works in Node and the bundler |
| Custom transitions | `@remotion/transitions` presentations API (custom presentations) | push, zoom-through, whip, match cut, flash as custom presentations | Remotion¹ | built on the official API, not a fork |
| Light sweep / glow | `@remotion/effects` (`shine`, `glow`, `lightLeak`) and the Elements "Shine" | CSS versions (`primitives/fx`) | — | WebGL effects need canvas sources (`<Solid>`/`<CanvasImage>`); our cards are DOM, so a CSS band + box-shadow; same look, much cheaper in software WebGL |
| Kinetic typography | Elements: Text Marker, Popping Word Captions, Cylinder Text | ideas reused (marker sweep, pop) in `KineticText` | Remotion¹ | new code: no RTL Arabic word-by-word kinetic library exists |
| Camera / parallax | none for DOM scenes | new `Camera` + `Depth` (frame-driven) | — | small, pure function of the frame |
| SFX | `@remotion/sfx` set (remotion.media) | whoosh, whip, page-turn (swish), switch (pop), mouse-click (tap) downloaded to `public/audio/sfx/` | CC0 (freesound / kenney.nl, per the Remotion SFX pages) | `ding` and `fail` are NOT CC0 there, so they are synthesized with ffmpeg (ours) |
| Music bed | none licensed yet | `public/audio/music/soft-pad.mp3`, synthesized with ffmpeg (ours) | ours | placeholder: replace with a licensed calm track (same file name or a new `sound.music` id) |
| Ducking | Remotion `<Audio volume={(f)=>…}>` | per-frame gain from the voice timeline | Remotion¹ | — |
| Word alignment | `@remotion/install-whisper-cpp` (whisper.cpp 1.5.5, model `base`) | used; script words mapped to Whisper's timed characters with an Arabic-normalised DP | Remotion¹ / MIT (whisper.cpp) | alignment code is new |
| Agent CLI | `commander` | used | MIT | — |
| MCP server | `@modelcontextprotocol/sdk` | stdio server, same tools as the CLI | MIT | — |
| Model review | `@anthropic-ai/sdk` (structured output, server-side refusal fallback) | `pipeline/qa/review.ts` | MIT | pixel checks are new code |
| Chunk cache / draft | Remotion `renderMedia({frameRange, muted})`, audio-only `codec: 'aac'` | used + ffmpeg concat | Remotion¹ / ffmpeg | keying + joining is new code |

¹ Remotion is free for individuals and companies of up to 3 people; larger companies need a company licence (automated rendering = "Automators" tier). https://www.remotion.dev/license

| **v3 additions (الكنوز, 2026-12-19)** | full list and licences in [THIRD_PARTY.md](../../THIRD_PARTY.md) | | | |
| Component library (layer 2) | video-shotcraft (124 Remotion recipe cards), OpenMontage (28 composer components), Huashu Motion/Art Motion, Explainroo, Earshot, Claude Animated Shorts, Text to Lottie, LottieFiles motion skill; desktop tools (Synfig, Friction, Natron, OpenToonz, Pencil2D) and their MCPs rejected: not Remotion | 13 components from Shotcraft recipes/demos, 4 OpenMontage components wrapped (AGPL, isolated in `src/library/agpl/`), 3 own primitives as layers | Apache-2.0 / AGPL-3.0 / own | new layer contract (`schema/component.ts`, `schema/layers.ts`, `engine/Layers.tsx`): Remotion has no word-anchored layer system |
| Camera focus + director | Huashu Art Motion camera maths, Explainroo director | ported to `brand/camera.ts`, `engine/director.ts` | MIT | adapted to CSS translate+scale and 9:16 |
| Audio | Huashu Motion mixer (duck, loudness, limiter), Earshot (922 sound designs), Mixkit via Shotcraft | word-level ducking, `pipeline/audio/master.ts`, 73-sound kit | MIT / output free / Mixkit | Remotion still mixes in the browser; the master runs once on the rendered mix |
| Music | Huashu Motion library | 5 beds | author dedication | — |
| Lottie | `@remotion/lottie`, Text to Lottie skill | `lottie` layer + skill in agent/08 | Remotion¹ / MIT | — |
| Ideas-branch import (2026-12-30) | none: the input is our own markdown shot format (`content/hamoudi-ideas`, `_shared/script-rules.md`), no parser exists for it | own: `pipeline/lib/ideas-script.ts` + `import-script` tool | own | small regex parser over a format we defined; validation stays with the existing `validate` |
