# pipeline/ — the steps, the CLI and the MCP server

`run.ts` `make()` is the pipeline: 1 validate (`lib/load-script.ts`) → 2 voice (`voice/`) → 3 timeline (`src/schema/timeline.ts`) → 4 rules/durations/assets (`qa/static.ts`) → 5 browser layout QA + contact sheet (`qa/browser.ts`, `qa/post.ts`) → 6 review: pixel checks + Claude vs the philosophy checklist (`qa/review.ts`) → 7 render, draft or final, chunk-cached, audio mastered (`render.ts`, `audio/master.ts`) → 8 MP4 QA (`qa/post.ts`) → `out/<id>/report.md`.

Front doors: `tools.ts` (the tool functions) → `cli.ts` (`npx hamoudi …`) and `mcp.ts` (stdio MCP server, `.mcp.json`). `make.ts` = `npm run make`.

| File | What |
|---|---|
| `voice/types.ts` | provider contract: text in → audio file (+ optional word timings) |
| `voice/{edge,piper,elevenlabs,file}.ts` | providers; `auto` = edge if reachable else piper. Add the cloned voice here, never in scenes |
| `voice/align.ts` | Whisper word alignment of the script's words (`npm run setup:align` once) |
| `voice/lexicon.ts` | how TTS pronounces Latin tool names |
| `voice/index.ts` | cache, silence trim, loudnorm −16 LUFS, mouth envelope, word timings → `public/build/<id>/vo/` |
| `lib/ideas-script.ts` | parses an ideas-branch script (`03_scripts/output/*.md`, shot format) into a draft `script.ts` for `import-script`; `readiness` checks every draft against the schema without writing to the repo |
| `gen.ts` | registry codegen for templates, the component library and the SFX kit (runs before studio/make/test/typecheck) |
| `audio/master.ts` | final mix master: BS.1770 loudness → −14 LUFS, look-ahead limiter at −1 dBFS (ported from Huashu Motion), run by `render.ts` before the mux |
| `catalog.ts`, `schema.ts`, `validate.ts` | `npm run catalog`, `npm run schema`, `npm run validate` |
| `setup-voice.sh`, `setup-align.ts` | one-time installs (Piper + edge-tts; whisper.cpp + model) |

Environment: `REMOTION_BROWSER`, `REMOTION_GL` (default `angle`; `swangle` on a machine without a GPU), `REMOTION_LOG`, `HAMOUDI_CONCURRENCY`, `HAMOUDI_REVIEW=off`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, Anthropic credentials (`ant auth login` or `ANTHROPIC_API_KEY`) for the model review.
