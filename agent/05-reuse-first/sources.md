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

¹ Remotion is free for individuals and companies of up to 3 people; larger companies need a company licence (automated rendering = "Automators" tier). https://www.remotion.dev/license
