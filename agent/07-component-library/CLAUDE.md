# 07 — the component library (layer 2): pick, place on a word, customise

The system has three layers:

1. **Fixed foundations** (never per video): brand, 1080×1920, voice + word timings, word-level music ducking,
   the audio master (−14 LUFS, peaks < −1 dBFS), the camera (moves, focus keys, `director`), render and QA.
2. **The component library** (this page): small pieces you pick per video and place on any scene as `layers`,
   each one starting on a word of that scene's voice-over. Templates stay the stage; layers are what happens on it.
3. **Build what is missing** ([08-build-missing](../08-build-missing/CLAUDE.md)): a one-off shot or component in
   the episode, promoted to the library when it repeats.

## Tools

`npx hamoudi list-components` · `describe-component <id>` · `list-sounds` (MCP: `list_components`,
`describe_component`, `list_sounds`).

## A layer

```ts
{
  id: 'prompt', template: 'walkthrough', voiceover: 'افتح ChatGPT واكتب له الطلب', …,
  camera: 'director',                       // optional: auto push-in on each layer as it appears
  layers: [
    {use: 'prompt-pill', at: 'واكتب', props: {text: 'اكتب لي سيرة ذاتية لمهندس مدني'}},
    {use: 'tag', at: 'ChatGPT', forSec: 1.5, props: {text: 'مجاني', x: 540, y: 300}},
    {use: 'camera-punch', at: 'الطلب', props: {spot: 'center'}},
  ],
}
```

- `at` / `until`: seconds from the scene start, or a word of the voice-over: «كلمة», «كلمة#2» (second time),
  «كلمة+0.2» (offset), or `voice`, `voice-end`, `end`, `end-1`. Matching ignores tashkeel, alef/ta-marbuta
  variants and punctuation. A word that is not in the voice-over is a QA error.
- Length: `until`, else `forSec`, else the component's default.
- `plane`: `world` moves with the scene camera (default for most), `screen` stays on the glass.
- `sfx`: `true` = the component's own sounds (already timed to its motion), `false` = silent, or one sound id.
- Customise through `props` only. Never edit a library component for one video: copy it into the episode
  (layer 3) instead.

## What there is (by category)

| Category | Components |
|---|---|
| text | `word-slam` (lead word crash + assemble), `word-sweep` (teal light wave on one word), `flying-words` (tunnel of tool names), `countdown` (arc dial) |
| ui | `prompt-pill` (glass input, word-by-word typing), `cursor-click` (desktop cursor + ripple), `card-stack` (stack → fan) |
| data | `gauge` (needle + readout), `before-after-slider` (fling + scrub), `stat-reveal` (AGPL) |
| fx | `impact-burst` (anime hit), `particles` (AGPL) |
| camera | `camera-focus` (push-in on a spot; zoom 1 = back), `camera-punch` (crash zoom, once per video) |
| media | `lottie` (any Lottie JSON), `screenshot-pan` (real screenshot → fake screen recording, AGPL), `terminal` (AGPL) |
| overlay | `kinetic-line`, `speech-bubble`, `tag` (the system's own primitives as layers) |

Transitions gained `iris` (circle match from the focus spot). Sounds: 7 originals + 73 kit sounds (`list-sounds`).

## Rules that still hold
Philosophy first ([01](../01-philosophy/CLAUDE.md)): teal is rare, one idea per screen, real proof only.
Big hits (`camera-punch`, `impact-burst`) once or twice per video. Text from layers goes through the same safe-area
and phone-readability QA as templates.

## Adding a component to the library
`src/library/<category>/<id>/{schema.ts, index.tsx}` like the existing ones: `defineComponentSchema` (id = folder,
props, defaultSec, sfx, region, **source + licence**, example) and `defineComponent`. Imports: `../../../brand`,
`../../../primitives`, `../../../engine/kit`, `../../../schema/component` only (ESLint enforces it). Then
`npm run typecheck && npm test`, and add its line to THIRD_PARTY.md if it is reused code.
