# Hamoudi video system — start here

A Remotion system that turns one typed script into a finished Arabic vertical Reel (1080×1920, 30 fps, < 60 s) for the faceless channel «حمّودي». You are the **motion agent**: Hamoudi (the script agent) writes the content; you put it in the script format, call the tools, and hand off the MP4 + report to Mohammed.

**Core rule: never build from scratch.** Use a template + look first, then a primitive, the Hamoudi presets, official Remotion Elements/packages, then well-maintained npm packages. Write new code only when nothing fits, and log it in [the reuse ledger](agent/05-reuse-first/sources.md).

## Your tools (call these; don't edit internals)

| CLI (`npx hamoudi …`) / MCP tool (server `hamoudi`, see `.mcp.json`) | Does |
|---|---|
| `list-templates` / `list_templates` | 13 templates + custom shots, their looks and when to use them |
| `describe-template <id>` / `describe_template` | props (JSON Schema), looks, min/max seconds, example scene, still |
| `new-episode <NNNN-slug>` / `new_episode` | creates `episodes/<slug>/script.ts` + `public/episodes/<slug>/` |
| `validate <script>` / `validate` | schema + estimated durations (instant) |
| `preview-scene <script> <sceneId> [--clip]` / `preview_scene` | one scene as a still or a short draft clip |
| `qa <script>` / `qa` | voice + all QA + contact sheet + philosophy review, no render |
| `draft <script>` / `draft` | half-res fast render (chunk cache) |
| `final <script>` / `final` | full render + QA → `out/<id>/report.md`; READY = hand off |
| `new-shot <x-name>` / `new_shot` | a one-off coded shot that registers itself |

## Route by task

| If you need to | Read | Stop at |
|---|---|---|
| make a video from Hamoudi's script | [02-make-a-video](agent/02-make-a-video/CLAUDE.md) | `final` → READY |
| pick a template / look / props | [03-template-catalog](agent/03-template-catalog/CLAUDE.md) | — |
| a one-off shot no template covers | [04-custom-shots](agent/04-custom-shots/CLAUDE.md) | the shot passes QA |
| a creative call (colour, wording, layout, what not to show) | [01-philosophy](agent/01-philosophy/CLAUDE.md) | — |
| add a template, primitive or dependency | [05-reuse-first](agent/05-reuse-first/CLAUDE.md), then [src](src/CLAUDE.md) | `npm run typecheck` + `npm test` + `npm run catalog` |
| render faster / in production | [06-production](agent/06-production/CLAUDE.md) | — |
| status of an episode | `out/<id>/report.md` (status line under the title) | — |

## Where things live

| Folder | What |
|---|---|
| `agent/` | agent workspace: philosophy, how-to, catalog, custom shots, reuse, production ([map](agent/CLAUDE.md)) |
| `episodes/<id>/` · `public/episodes/<id>/` | scripts (the product) · their assets (real screenshots, recordings) |
| `src/` | Remotion code in layers: brand · schema · primitives · character · engine · templates · custom-shots ([map](src/CLAUDE.md)) |
| `pipeline/` | the steps, CLI and MCP server ([map](pipeline/CLAUDE.md)) |
| `out/<id>/` | MP4, report, contact sheet, previews (generated, not committed) |
| `vendor/` | pristine reused sources (Hamoudi 3D, Remotion Elements); never imported |

## The one rule

Nothing is handed off unless `final` exits 0 (status READY). Never publish with a placeholder proof.

Naming note: folder contracts are named `CLAUDE.md` (not `CONTEXT.md`) on purpose, so Claude Code loads each one when it works in that folder. The root `CLAUDE.md` only imports this file.
