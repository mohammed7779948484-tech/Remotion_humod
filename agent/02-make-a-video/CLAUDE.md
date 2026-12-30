# 02-make-a-video — Hamoudi's script → MP4 (the normal path)

One job: turn the script Hamoudi wrote into `episodes/<id>/script.ts`, use the tools, hand off a QA-passed MP4. No React code on this path.

## Inputs
- Working (this run): Hamoudi's script (shots, his words, face, on-screen text, attached files) + the real result files and the proof screenshot from Mohammed's phone.
- Reference (every run): [script-format.md](script-format.md) (his script → scenes, templates and looks) · [../03-template-catalog/catalog.md](../03-template-catalog/catalog.md) · [../01-philosophy/philosophy.md](../01-philosophy/philosophy.md).
- Example: `episodes/0001-arabic-cv/script.ts` (10 scenes, 8 templates, passes QA).

Do NOT load: `src/`, `vendor/`, other episodes' outputs.

## Process (CLI shown; the MCP tools have the same names with underscores)
1. `npx hamoudi new-episode NNNN-short-slug --kind mission --title "…"`. If the script is on the ideas branch (`content/hamoudi-ideas`, `03_scripts/output/<date>-<slug>.md`), use `npx hamoudi import-script <that .md> NNNN-short-slug` instead: it fills every scene except the template props.
2. Put assets in `public/episodes/<id>/` (the proof screenshot as `proof.png`). Reference them as `episodes/<id>/proof.png`.
3. Fill the script: one shot = one scene. Pick a template and a `look` per [script-format.md](script-format.md); `npx hamoudi describe-template <id>` shows every prop. Keep Hamoudi's words; only fit them to the screen rule.
4. `npx hamoudi validate <script>` until valid.
5. `npx hamoudi qa <script>`: real voice, every check, `out/<id>/contact-sheet.jpg` (Reels UI overlaid) and the philosophy review. Fix every ✗ ERROR; read every ! warning.
6. Look at single scenes as you go: `npx hamoudi preview-scene <script> <sceneId>` (still) or `--clip`.
7. `npx hamoudi draft <script>` to watch the whole thing fast (half resolution), then `npx hamoudi final <script>`. Unchanged scenes come from the chunk cache.
8. Need something no template does? A custom shot ([04-custom-shots](../04-custom-shots/CLAUDE.md)). Never edit a template for one video.

## Outputs
`out/<id>/<id>.mp4` · `report.md` (status, durations, render stats, review, errors, warnings) · `contact-sheet.jpg` · `qa/*.jpg` · `preview/`

## Check
`final` exits 0 and `report.md` says **READY** (or READY with warnings you have read). Then Mohammed watches it: dialect, pronunciation, real results, consent. A PLACEHOLDER warning is never handed off as final.
