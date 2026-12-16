# Hamoudi video system (v2)

Script-driven Remotion system for «حمّودي», a faceless Arabic short-form channel about AI tools: vertical Reels, 1080×1920, 30 fps, under 60 s. A production agent writes a small typed script and calls a few tools; everything else (voice, motion, sound, QA, render) is the system. Agents start at [AGENTS.md](AGENTS.md).

```bash
npm install
npm run setup:voice      # once: Piper (offline Arabic placeholder) + edge-tts (ar-YE-SalehNeural)
npm run setup:align      # once: whisper.cpp + model for word timings
npx hamoudi list-templates
npx hamoudi qa    episodes/0001-arabic-cv/script.ts   # all QA + contact sheet, no render
npx hamoudi draft episodes/0001-arabic-cv/script.ts   # fast half-res render
npx hamoudi final episodes/0001-arabic-cv/script.ts   # → out/0001-arabic-cv/0001-arabic-cv.mp4 + report.md
npm run studio                                        # preview the video, every template and every look
```

- **Layers** (`src/`): brand (tokens + motion language) · schema (the contract) · primitives · character (Hamoudi) · engine · templates · custom shots. Imports cross layers only through barrels (ESLint-enforced).
- **13 templates (12 + 1 example custom shot), 31 looks**, each one folder that registers itself: hook, request, walkthrough, proof, outro, tool-showcase, before-after, list-ranking, comparison, failure, diary, stat, plus custom shots (`x-…`). Catalog: [agent/03-template-catalog/catalog.md](agent/03-template-catalog/catalog.md).
- **Motion language**: easing/spring presets, 8 kinetic Arabic text styles (word by word, RTL), scene cameras with parallax depth, light sweeps and glow, 9 transitions incl. match cut, whip and zoom-through, drifting background.
- **Sound**: music bed with automatic ducking under the voice; SFX auto-synced to transitions, taps, pops and dings.
- **Voice**: `auto` (edge-tts if reachable, else Piper), ElevenLabs for the clone, or recordings; word timings aligned with Whisper; lip sync from the audio.
- **QA**: schema, hook ≤ 1.5 s (error), durations, assets, channel rules, fonts, safe areas, icon rail, overlaps, Hamoudi size/placement (measured in the browser), pixel checks (teal rarity, no red/black, navy), an optional Claude review of the contact sheet against the philosophy checklist, and MP4 checks.
- **Speed**: per-scene chunk cache, parallel browsers, draft mode; production fast path in [agent/06-production](agent/06-production/CLAUDE.md).
- **Agent tools**: `npx hamoudi …` CLI and the same tools as a local MCP server (`.mcp.json`).

Licence notes: Remotion is free for teams of up to 3 people (https://www.remotion.dev/license). Reused sources and licences: [agent/05-reuse-first/sources.md](agent/05-reuse-first/sources.md).
