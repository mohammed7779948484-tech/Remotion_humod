# From Hamoudi's script to the scene list

Hamoudi (the script agent) writes each shot as: what is shown, what he says, his face, the on-screen text, attached files. Map each shot to ONE scene:

| Hamoudi's shot | Scene field |
|---|---|
| what he says | `voiceover` (dialect, as written; tool names in Latin letters are fine, the TTS lexicon reads them) |
| on-screen text | `screen.kicker` / `screen.headline` / `screen.accent` / `screen.sub` (the 3-layer rule) |
| face | `hamoudi.expression` (+ `hamoudi.action` for a movement: `abshir` on «أبشر», `think` while working, `oops` on failure, `celebrate` at the end) |
| what is shown | the template + its `props` (below) |
| attached files | `public/episodes/<id>/…`, referenced in props |

| Shot type | Template | Key props |
|---|---|---|
| hook (first 1.5 s) | `hook` | `variant`: pain / result (+`image`) / flip / mistake (+`image`) / comment (+`comment`) |
| the request / problem, «أبشر» | `request` | `request.text`, `request.from` (only with consent), `reply`, `replyAtSec`, `missionNo` |
| a step inside a tool | `walkthrough` (one per step) | `app`, `ui` blocks with the REAL text, `tap`, `step {n,total}`; set `transition: 'none'` between steps |
| the real screenshot | `proof` | `image`, `frame: 'phone' \| 'hamoudi-screen'`, `label`, optional `before` |
| Skill unlocked + call to action | `outro` | `variant`, `skill {name, category, count, total, requester}`, `gift` |
| anything else (chart, count, before/after animation, level-up reveal…) | `custom` | `shotId`, `props` ([04-custom-shots](../04-custom-shots/CLAUDE.md)) |

## Timing
- Omit `durationSec`: the scene lasts as long as its voice + padding. Set it only for silent or fixed beats.
- The hook must be ≤ 2.5 s (target 1.5): a hook voice-over of ~4 words. Its headline lands in < 1.5 s automatically if it has ≤ 6 words.
- Total 40–55 s (hard 59 s). Steps over 6.5 s get a warning: split them.

## UI blocks for `walkthrough`
`appBar`, `chat` (user/ai bubbles), `input` (`typing: true` types it on screen), `button`, `card`, `list` (`checked`), `file` (pdf/docx/xlsx/pptx/image/link), `image`. Up to 7 blocks; `tap.target` is the block index (0-based). `scroll` scrolls long results.

## Voice
`voice.provider`: `piper` (offline placeholder, default), `edge` (ar-YE-SalehNeural, online), `elevenlabs` (Mohammed's clone: needs `ELEVENLABS_API_KEY` + voice id), `file` (recordings in `public/episodes/<id>/vo/<sceneId>.wav`). Scenes never change when the provider does. `voice.rate` 1.0–1.2 for snappier delivery.
