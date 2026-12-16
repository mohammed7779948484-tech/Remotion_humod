# Hamoudi video system — start here

A Remotion system that turns one typed script into a finished Arabic vertical Reel (1080×1920, 30 fps, < 60 s) for the faceless channel «حمّودي». You are the **motion agent**: Hamoudi (the script agent) writes the script content; you put it in the script format, run one command, and hand off the MP4 + QA report to Mohammed.

**The core rule: never build from scratch.** Before writing any new component, look for one that exists: this repo's templates and primitives, the Hamoudi source, official Remotion templates/Elements (`npx remotion elements use <url>`), then well-maintained packages. Write new code only when nothing fits, and log it in [the reuse ledger](agent/05-reuse-first/CLAUDE.md).

## Where things live

| Folder | What it holds |
|---|---|
| `agent/` | everything for agents: philosophy, how-to, catalog, custom shots, reuse rule ([map](agent/CLAUDE.md)) |
| `episodes/<nnnn-slug>/` | the product: one folder per video, `script.ts` ([contract](episodes/CLAUDE.md)) |
| `public/episodes/<nnnn-slug>/` | that video's assets: real screenshots, recordings |
| `src/` | the Remotion code: schema, templates, primitives, Hamoudi ([code map](src/CLAUDE.md)) |
| `pipeline/` | the one command and its steps: voice, timeline, QA, render ([map](pipeline/CLAUDE.md)) |
| `schema/hamoudi-script.schema.json` | the script contract as JSON Schema (generated) |
| `out/<episode>/` | MP4, `report.md`, `contact-sheet.jpg` (generated, not committed) |
| `vendor/` | pristine copies of reused sources (Hamoudi 3D source, Remotion Elements); never imported |

## Route by task

| If you need to | Read | Then stop at |
|---|---|---|
| make a normal video from Hamoudi's script | [02-make-a-video](agent/02-make-a-video/CLAUDE.md) | `out/<id>/report.md` says READY |
| know which template/props to use | [03-template-catalog](agent/03-template-catalog/CLAUDE.md) | — |
| make a one-off shot no template covers | [04-custom-shots](agent/04-custom-shots/CLAUDE.md) | the shot passes QA |
| check a creative call (colour, wording, layout, what not to show) | [01-philosophy](agent/01-philosophy/CLAUDE.md) | — |
| add or change a template, primitive, or dependency | [05-reuse-first](agent/05-reuse-first/CLAUDE.md), then [src](src/CLAUDE.md) | `npm run typecheck` + `npm run catalog` pass |
| report status | `out/*/report.md` (first line after the title is the status) | — |

## Commands (run from the repo root)

- `npm run make -- episodes/<id>/script.ts`: validate → voice → QA → render → QA. Exit 0 = ready to hand off.
- `npm run make -- <script> --qa-only`: fast layout check while writing.
- `npm run validate -- <script>` · `npm run studio` · `npm run catalog` · `npm run schema` · `npm test` (contract tests) · `npm run setup:voice` (once per machine).

## The one rule

Nothing is handed off unless `npm run make` exits 0. Never publish a video with a placeholder proof.

Naming note: folder contracts are named `CLAUDE.md` (not `CONTEXT.md`) on purpose, so Claude Code loads each one automatically when it works in that folder. `CLAUDE.md` at the root only imports this file.
