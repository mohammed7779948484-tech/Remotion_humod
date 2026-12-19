# 08 — build what is missing (layer 3)

When neither a template nor a library component does the shot, build it, in this order:

1. **A layer with different props** (check `describe-component`): most "missing" shots are a prop away.
2. **A Lottie** for a small animated graphic (icon, check, arrow, loader, sticker): write it with the Text to
   Lottie skill in [text-to-lottie/](text-to-lottie/UPSTREAM-SKILL.md) (MIT, verbatim; its `references/` hold the
   spec map, design and motion taste and recipes), save it in `public/episodes/<id>/x.json` and place it with the
   `lottie` layer. Check it with a `preview-scene` still.
3. **A one-off custom shot** (`npx hamoudi new-shot x-name`, see [04](../04-custom-shots/CLAUDE.md)) for a whole
   scene, or a new component folder for a piece that sits on a scene.

Before coding motion, read the recipe closest to it in `vendor/video-shotcraft/shots/<category>/*.md` (124 tuned
recipe cards: intent, the motion core, parameters with "how it feels", known pitfalls) and its demo source in
`vendor/video-shotcraft/demos/` (Apache-2.0: keep the credit line in your file). For timing, easing and
choreography judgement use [motion-design/](motion-design/UPSTREAM-SKILL.md) (LottieFiles, MIT): its
`reference/timing-easing-tables.md` and `reference/quality-checklist.md` are the quick checks.

Arabic: animate whole WORDS, never letters (letters must stay joined); RTL order; Latin tool names stay LTR inside
(`dir="auto"` on the word).

**Promote on repeat**: when the same custom piece is used in a second episode, move it into `src/library/` with a
schema, a source line and a test example, so the next video picks it instead of rebuilding it.

Look (not yet wired): `vendor/claude-animated-shorts/bridge/` has an ink outline, toon shading, lens blur and grade
for three.js inside Remotion. Using them on Hamoudi means changing `src/hamoudi/Studio.tsx`, which is Mohammed's
original source: ask him first.
