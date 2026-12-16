# episodes/ — one folder per video (the product)

One job: hold each video's script. `episodes/<NNNN-slug>/script.ts` (default export via `defineScript`), plus optional notes. Assets for the same episode live in `public/episodes/<NNNN-slug>/` (Remotion serves only `public/`).

- New episode: `npx hamoudi new-episode NNNN-slug`. Guide: [agent/02-make-a-video](../agent/02-make-a-video/CLAUDE.md).
- Status of an episode: `out/<id>/report.md` (READY / READY (with warnings) / DRAFT / BLOCKED / QA ONLY). No report = not rendered yet.
- `0001-arabic-cv` is the reference episode: it passes QA and renders end to end (its proof image is a labelled placeholder).
