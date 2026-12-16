# 02-make-a-video — Hamoudi's script → MP4 (the normal path)

One job: turn the script Hamoudi wrote into `episodes/<id>/script.ts`, run one command, hand off a QA-passed MP4. No new React code on this path.

## Inputs
- Working (this run): Hamoudi's script (shots, his words, face expression, on-screen text, attached files) + the real result files and the proof screenshot from Mohammed's phone.
- Reference (every run): [script-format.md](script-format.md) (how his script maps to scenes) · [../03-template-catalog/catalog.md](../03-template-catalog/catalog.md) (props per template) · [../01-philosophy/philosophy.md](../01-philosophy/philosophy.md).
- Example: `episodes/0001-arabic-cv/script.ts` (a complete, passing episode).

Do NOT load: `src/` code, `vendor/`, other episodes' outputs. You do not need them for a normal video.

## Process
1. Pick the next id `NNNN-short-slug`. Copy `agent/_templates/episode-script.ts` to `episodes/<id>/script.ts`.
2. Put assets in `public/episodes/<id>/` (proof screenshot as `proof.png`, any result images). Reference them as `episodes/<id>/proof.png`.
3. Fill the script: one shot of Hamoudi's script = one scene. Choose the template per [script-format.md](script-format.md). Keep his words; only fit them to the screen rule (kicker / 2–4-word headline with one accent word / sub).
4. Check while you write: `npm run validate -- episodes/<id>/script.ts`, then `npm run make -- episodes/<id>/script.ts --qa-only` and look at `out/<id>/contact-sheet.jpg` (the Reels UI is overlaid at 40 %).
5. Fix every ✗ ERROR (the message says what and where). Read every ! warning and fix it unless there is a reason.
6. Render: `npm run make -- episodes/<id>/script.ts`. First run of a machine: `npm run setup:voice`.
7. Need something no template does? Write a custom shot ([04-custom-shots](../04-custom-shots/CLAUDE.md)), reference it with `template: 'custom'`, and run step 6 again. Do not edit templates for one video.

## Outputs
- `out/<id>/<id>.mp4` · `out/<id>/report.md` (status, durations, errors, warnings) · `out/<id>/contact-sheet.jpg` · `out/<id>/qa/*.jpg`

## Check
`npm run make` exits 0 and `report.md` says **READY**. Then a person (Mohammed) watches it: dialect, pronunciation, real results, consent. A placeholder proof (warning «PLACEHOLDER») is never handed off as final.
