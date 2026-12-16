# Hamoudi video system

Script-driven Remotion templates for «حمّودي», a faceless Arabic short-form channel about AI tools: vertical Reels, 1080×1920, 30 fps, under 60 s.

A production agent writes a small typed script and runs **one command**: validation → voice → QA → MP4 → QA report. Agents start at [AGENTS.md](AGENTS.md).

```bash
npm install
npm run setup:voice                                   # once: offline Arabic placeholder TTS (Piper) + edge-tts
npm run make -- episodes/0001-arabic-cv/script.ts     # → out/0001-arabic-cv/0001-arabic-cv.mp4 + report.md
npm run studio                                        # preview the video and every template
```

- **Script contract**: `src/schema/script.ts` (Zod) → `schema/hamoudi-script.schema.json`.
- **Templates**: hook, request, walkthrough (phone UI mockups), proof (phone or inside Hamoudi's face), outro; plus `custom` shots in `src/custom-shots/`. Catalog: [agent/03-template-catalog/catalog.md](agent/03-template-catalog/catalog.md).
- **Hamoudi**: the original React Three Fiber character in `src/hamoudi/`, wrapped by `src/character/HamoudiActor.tsx`.
- **Voice**: provider interface in `pipeline/voice/`; today Piper (offline placeholder), edge-tts, ElevenLabs (for the cloned voice) or pre-recorded files. Scenes never change when the voice does.
- **QA**: schema, durations and hook timing, assets, channel rules, fonts, safe areas, overlaps, Hamoudi size/placement (measured in the real browser), MP4 size/fps/length/loudness, and a contact sheet with the Reels UI overlaid.

Licence notes: Remotion is free for teams of up to 3 people (see https://www.remotion.dev/license). Reused sources and licences: [agent/05-reuse-first/sources.md](agent/05-reuse-first/sources.md).
