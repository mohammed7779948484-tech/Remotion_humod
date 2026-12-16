# pipeline/ — the one command and its steps

`npm run make -- <script>` runs `make.ts`: 1 validate (`lib/load-script.ts`) → 2 voice (`voice/`) → 3 timeline (`src/schema/timeline.ts`) → 4 rule/duration/asset QA (`qa/static.ts`) → 5 browser layout QA + contact sheet (`qa/browser.ts`, `qa/post.ts`) → 6 render (`render.ts`) → 7 MP4 QA (`qa/post.ts`) → `out/<id>/report.md`.

| File | What |
|---|---|
| `voice/types.ts` | the provider contract (text in → audio file + optional word timings) |
| `voice/{piper,edge,elevenlabs,file}.ts` | providers; add the cloned voice here, never in scenes |
| `voice/lexicon.ts` | how TTS pronounces Latin tool names (TTS only) |
| `voice/index.ts` | cache (`.cache/voice`), silence trim, loudnorm −16 LUFS, mouth envelope, word timings → `public/build/<id>/vo/` |
| `setup-voice.sh` | `npm run setup:voice`: installs Piper + edge-tts in `.venv-voice`, downloads the Arabic voice |
| `catalog.ts`, `schema.ts`, `validate.ts` | `npm run catalog`, `npm run schema`, `npm run validate` |

Environment: `REMOTION_BROWSER` (headless Chrome path), `REMOTION_LOG`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`.
