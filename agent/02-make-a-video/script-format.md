# From Hamoudi's script to the scene list

Each shot of Hamoudi's script (what is shown, what he says, his face, on-screen text, attached files) becomes ONE scene:

| Hamoudi's shot | Scene field |
|---|---|
| what he says | `voiceover` (dialect as written; Latin tool names are fine, the TTS lexicon reads them). `voiceRate` speeds up one scene (the hook) |
| on-screen text | `screen.kicker` / `screen.headline` (2–4 words) / `screen.accent` (ONE word, teal) / `screen.sub`; `screen.motion` overrides the text animation |
| face | `hamoudi.expression` + `hamoudi.action` (`abshir` on «أبشر», `think` while working, `oops` on failure, `celebrate` at the end, `point`, `levelUp`) |
| what is shown | template + `props` (with `props.look` for the visual variant) |
| attached files | `public/episodes/<id>/…`, referenced in props |

## Which template
| Moment | Template · looks |
|---|---|
| first 1.5 s | `hook` · card / slam / split — variants pain, result, flip, mistake, comment. **Hard cap 1.5 s**: voice-over of 2–3 short words, `voiceRate: 1.3` |
| the request / problem, «أبشر» | `request` · card / thread / spotlight |
| introduce the tool | `tool-showcase` · card / spotlight |
| a step inside the tool | `walkthrough` (one per step) · phone / focus (zooms at the tap) / tilt. Consecutive steps match-cut automatically |
| a list / top-N | `list-ranking` · stack / countdown |
| X vs Y | `comparison` · table / versus |
| an exact number | `stat` · counter / bar / ring |
| before vs after | `before-after` · slider / side / flip (counts as proof) |
| the real screenshot | `proof` · phone / face / stamp |
| it failed | `failure` · glitch / calm (coral; «المهمة فشلت», never mock the name) |
| diary, level-up | `diary` · log / levelup |
| Skill unlocked + CTA | `outro` · celebrate / minimal / keyword |
| anything else | a custom shot `x-…` ([04-custom-shots](../04-custom-shots/CLAUDE.md)) |

## Motion, transitions, sound (all automatic; override only with a reason)
- `transition: auto` picks: whip after the hook, match cut between same-template scenes, zoom into proof, flash into the outro, push otherwise. Others: cut, fade, slide, wipe, push, zoom, whip, match, flash, iris, tiles, shards, zigzag, page, ink, pixel, brush, blinds, barn, glitch, lift, leak, whiteout (see 07 for what each looks like; one or two different ones per video).
- `camera: auto` uses the template's move; or still, push, pull, drift, rise, shake-in.
- Text styles (`screen.motion`): rise, pop, slam, mask, blur, marker, typewriter, split.
- Sound: soft music bed ducked under the voice; whoosh/whip on transitions, tap on UI taps, pop on reveals, ding on success. `sound.music: 'none'` or `sfx: false` (script or scene) to turn off.

## Timing
Omit `durationSec`: a scene lasts its voice + padding (proof adds `holdSec`). Total 40–55 s (hard 59). Steps over 6.5 s get a warning: split them.

## Voice
`voice.provider: 'auto'` (default) uses edge-tts `ar-YE-SalehNeural` when it is reachable, else Piper (offline placeholder). Also `elevenlabs` (Mohammed's clone: `ELEVENLABS_API_KEY` + voice id) and `file` (recordings in `public/episodes/<id>/vo/<sceneId>.wav`). Word timings come from the provider or are aligned with Whisper (`npm run setup:align` once). Scenes never change when the voice does.
