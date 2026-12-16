# 05-reuse-first — never build from scratch (factory)

One job: before ANY new code (template, primitive, effect, transition, audio, QA step), find something ready-made and adapt it. Write new code only when nothing fits, and record the decision in [sources.md](sources.md).

## Where to look, in order
1. **This repo**: `src/primitives/`, `src/templates/`, `src/custom-shots/`, Hamoudi's own presets (`src/hamoudi/anim/presets.ts`: enter, hopStep, lookAt, pointTap, abshirPop, struggling, oopsFail, levelUp, exprChange).
2. **Remotion packages**: `@remotion/transitions`, `@remotion/captions`, `@remotion/layout-utils`, `@remotion/noise`, `@remotion/media-utils`, `@remotion/shapes`, `@remotion/paths`, `@remotion/lottie`, `@remotion/effects`… (docs: append `.md` to any https://www.remotion.dev/docs URL).
3. **Remotion Elements** (official library, copied into the project as source): https://www.remotion.dev/elements. Preview: `npx remotion elements use <element-url> --dry-run`; install with `-y`, then move the file out of `src/` root and adapt it to tokens + RTL (see `vendor/remotion-elements/README.md`).
4. **Official templates**: `npx create-video@latest --help` lists them (TikTok captions, Three.js, Prompt-to-Video, Audiogram…).
5. **Well-maintained npm packages** with a permissive licence, recent releases, real users. Check the licence first.

## Process
1. Search the list above; note what you found.
2. Choose, install with npm, adapt (tokens, RTL, Cairo, frame-driven motion).
3. Add a row to [sources.md](sources.md): part, found, chosen, licence, what you changed. If you wrote new code, say why nothing fit.
4. Use Context7 (or the Remotion docs `.md` pages) for the current API of every library you touch.

## Check
Every dependency and adapted source has a row in `sources.md` with its licence.
