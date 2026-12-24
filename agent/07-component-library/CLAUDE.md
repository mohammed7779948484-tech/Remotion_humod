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

- `at` / `until`: seconds from the scene start, or a word or phrase of the voice-over: «كلمة», «شات جي بي تي»
  (a phrase, found even when Whisper splits it), «كلمة#2» (second time), «كلمة@end» (when it ends), «كلمة+0.2»
  (offset), or `voice`, `voice-end`, `end`, `end-1`. Matching ignores tashkeel, alef/ta-marbuta variants and
  punctuation. A word that is not in the voice-over is a QA error.
- `y: 'auto'` (pieces with a row): the engine picks a free row that the template's text, Hamoudi and the other
  pieces shown at the same time do not use. Two pieces in the same row hand over (the first ends 6 frames after the
  next one starts). Every piece fades in (3 frames) and out (6 frames) on top of its own motion.
- A piece with no sounds of its own gets its category's entrance sound (text: soft whoosh, ui: soft pop, data: tick,
  overlay: pluck, media: panel slide). `sfx: false` silences it.
- Length: `until`, else `forSec`, else the component's default.
- `plane`: `world` moves with the scene camera (default for most), `screen` stays on the glass.
- `sfx`: `true` = the component's own sounds (already timed to its motion), `false` = silent, or one sound id.
- Customise through `props` only. Never edit a library component for one video: copy it into the episode
  (layer 3) instead.

## What there is (by category)

| Category | Components |
|---|---|
| text | `word-slam` (lead word crash + assemble), `word-sweep` (teal light wave on one word), `flying-words` (tunnel of tool names), `countdown` (arc dial), `blur-slide` (calm default title + sub), `marker-underline` (marker stroke under one word), `outline-word-fill` (hollow word → solid in one frame, once per video), `typewriter-retype` (type, delete, retype: «مو X… Y»), `word-roll` (vertical drum for the last word), `pill-slot` (one stem, endings cycle in a pill), `glitch-status` (process status line), `brace-reveal` ({ tool name }), `text-mask` (word as a window, fly-through), `stroke-build` (strokes build the word), round 3: `paper-title` (paper card title), `pill-wheel` (word wheel in a pill), `word-converge` (two words lock into a phrase), `title-demote` (title shrinks to a corner label), `word-assembly`, `word-drop`, `karaoke` (line lights word by word), `word-relay` (verbs relay beside image cards), `word-geometry` (word inside a drawn shape), `ink-title` (crosshair + stamped title opening), `grain-dissolve` (line boils into a short mark), `neon-marquee` (three-word neon recap) |
| ui | `prompt-pill` (glass input, word-by-word typing), `cursor-click` (desktop cursor + ripple), `card-stack` (stack → fan), `list-reveal` (checklist), `chip-select` (pick one chip, the rest go dark), `voice-wave` (voice input with live waveform), `type-filter` (type to filter a list), `document-reveal` (a document writes itself), `beat-steps` (steps on the beat), round 3: `avatar-slot` (roles roll through a blank), `sources-merge` (sources converge into one result), `carousel-3d`, `clone-echo` (instant copies), `deck-deal` (cards thrown into a grid), `park-and-deal` (document parks, points dealt), `trace-outline` (ink line draws a box), `lift-shadow` (card lifts off the table), `hub-map` (apps connected to a hub), `stack-press` (cards pile + counter), `neon-frame` (neon frame leads, page drops in), `product-card` (card fills itself, price struck), `paper-stack` (research papers pile), `row-embed` (row drops into a table), `bento-reveal`, `ripple-phone` (phone + rings + chips), `gap-dial` (a number pushes the layout), `diagram-cascade` (a prompt grows a tree), `hashtag-pill`, `picker-wheel` (vertical picker that snaps), `segmented-toggle` (mode switch close-up), `crane-rows` (one row → whole dashboard), `card-flourish` (card conjured from a flash), `orbit-ring` (cards orbit a title), `hero-spotlight` (beam picks the hero card), `logo-lockup`, `group-photo` (everything gathers for the end), `strip-away` (UI evaporates, the button stays), `icon-flip-bloom` (icon flips into the brand), `space-cards` (3D steps, camera flies to each), `parallax-rail`, `exploded-view`, `terminal-hop` (three terminals in space), `quad-split` (four micro-scenes at once), `sakuga-dash` (steps on threes, then a dash), `freeze-note` (stream freezes, circled note), `card-flip` (feature → result number), `card-flock` (pages tumble into a slogan), `line-carry` (a bar line draws the next card), `mosaic-reframe` (12 tiles, three layouts) |
| data | `gauge` (needle + readout), `before-after-slider` (fling + scrub), `stat-reveal` (AGPL), `timeline-travel` (time axis with stops), `scroll-brake` (long list, hard stop on one row), `bar-chart` / `line-chart` / `pie-chart` / `kpi-grid` (AGPL, OpenMontage charts), round 3: `bar-wave` (bars with staggered gradients), `live-chart` (stream / swarm into a number / axis rescale shock), `score-slam` (the big number slams down) |
| fx | `impact-burst` (anime hit), `particles` (AGPL), `spotlight` (dim the rest, light one spot), `scan-bracket` (brackets + scan band: the AI reads), `annotate-circle` (hand circle + arrow + note), round 3: `assemble-flyin` (skeleton, then words fly in), `aurora-flip` (light aurora, then the floor drops to black), `brand-frame` (frame flips colour per mode), `reticle-lock` (HUD corners lock on a spot or a custom `box`), `flyline` (glow arcs between nodes), `icon-bounce`, `sheen` (light sweep / spotlight on a title), `riso-hit` (two-plate misregistration hit), `blueprint-assemble` (scanline fills slots), `dot-wave`, `theme-sweep` (slanted re-skin), `flow-lines` (data landscape opening), `fracture` (tiles gather into a poster, then fly out), `icon-field` (grey icon field lit by bands), `gradient-bg` (living gradient background) |
| camera | `camera-focus` (push-in on a spot; zoom 1 = back; kind smooth/snap/cut), `camera-punch` (crash zoom with an impact kick, once per video), `camera-creep` (slow tension push over the window), round 3: `camera-jump` (2–4 hard jump-cut punch-ins on one spot, no tween) |
| media | `lottie` (any Lottie JSON), `screenshot-pan` (real screenshot → fake screen recording, AGPL), `terminal` (AGPL), `page-cam` (2.5D camera gliding and tilting over a tall screenshot; `preset: graze` low flight over the page, `steep` 60° side glide), round 3: `waterfall-wall` (screenshot columns scrolling on a leaning wall), `cursor-tour` (camera + cursor tour of a page), `tilt-reveal` (page tilts up from overhead), `flash-crops` (three white-flash crops), `comic-panels` (three slanted panels on beats), `trailer-bumper` (3 × 9-frame cold open, black beat, title) |
| hamoudi | `hamoudi-gesture` (nod, shake-head, shrug, wave, point, think, celebrate, oops, surprise, lean-in, look, abshir: blended in and out on a word), `hamoudi-react` (his expression changes on a word, then goes back or `keep`s) |
| overlay | `kinetic-line`, `speech-bubble`, `tag` (the system's own primitives as layers) |

Transitions gained `iris` (circle match from the focus spot), and in round 2 `tiles`, `shards`, `zigzag`, `page`,
`ink`, `pixel`, `brush`, and in round 3 `blinds`, `barn` (doors open from the centre), `glitch` (one hard tear), `lift`
(new scene pushes up, old one stacks away), `leak` (warm light leak hides the cut), `whiteout` (white flash, before a
clean end card) (one or two different ones per video, never all; `auto` stays the default). Other video-shotcraft
transition cards are already covered: `circle-match-iris` → `iris`, `print-texture` ink bleed → `ink`, `shot-transitions` →
`push`/`whip`/`zoom`, `transition-travel` → text masks in `kinetic-line`.

One card was not ported: `letterspace-materialize` pulls letters apart, which breaks Arabic joining; `word-assembly`
and `stroke-build` cover the idea word by word.

To see pieces before using them: every component has a `Component-<id>` composition in Remotion Studio (folder
Library, rendered with its example props), and `npm run library-sheet -- <ids>` renders stills and a contact
sheet to `out/library/`. Look at the sheet before putting a new piece in a video.

Hamoudi: `script.hamoudi.living` (none / subtle (default) / expressive / cartoon) adds breathing, follow-through
and settle to every move. Give him one gesture or expression on most scenes, on the word it reacts to.

Music: with `sound.beatSync` (default on) every cut lands on a beat of the music bed (the scene before it is held at
most 0.35 s longer); the closing fade starts on a bar line. Beat maps: `npm run beats` after adding a track.

After the render, QA measures motion: a short whose in-shot frames rarely move fast reads as a slideshow (warning
below 6 % fast frames), and nothing may stand still for 2.5 s. The final render also gets an independent film review
(where attention drops, with timecodes) in report.md. Sounds: 7 originals + 73 kit sounds (`list-sounds`).

## Rules that still hold
Philosophy first ([01](../01-philosophy/CLAUDE.md)): teal is rare, one idea per screen, real proof only.
Big hits (`camera-punch`, `impact-burst`) once or twice per video. Text from layers goes through the same safe-area
and phone-readability QA as templates.

## Adding a component to the library
`src/library/<category>/<id>/{schema.ts, index.tsx}` like the existing ones: `defineComponentSchema` (id = folder,
props, defaultSec, sfx, region, **source + licence**, example) and `defineComponent`. Imports: `../../../brand`,
`../../../primitives`, `../../../engine/kit`, `../../../schema/component` only (ESLint enforces it). Then
`npm run typecheck && npm test`, and add its line to THIRD_PARTY.md if it is reused code.
