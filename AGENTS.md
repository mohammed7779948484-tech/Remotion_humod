# حمّودي ideas workspace — start here

Content only (no engine code): research, ideas, full scripts and the posting calendar for the faceless AI-tools channel «حمّودي». What leaves it: a script per day that the motion agent turns into a Reel on branch `claude/kunuz-integration`.

## Where things live

| Folder | What it holds |
|---|---|
| `_shared/` | factory: channel rules, script rules, source rules (stable) |
| `01_research/` | dated research notes with sources (shelf) |
| `02_ideas/` | one file per video idea, with a status line (shelf) |
| `03_scripts/` | full Hamoudi scripts, one per calendar day (shelf) |
| `04_schedule/` | the calendar 2026-12-31 → 2027-01-30, one row per day |
| `_templates/` | blank starters: copy, never start from blank |
| `_tools/` | `links.py` (links resolve), `index.py` (rebuilds `_index.md`), `check_calendar.py` |

## Route by task

| If you need to | Go to | Stop at |
|---|---|---|
| find new tools / news | [01_research](01_research/CONTEXT.md) | note has dated sources |
| turn research into ideas | [02_ideas](02_ideas/CONTEXT.md) | idea passes its check |
| write the next scripts | [03_scripts](03_scripts/CONTEXT.md) | script passes its check |
| place or move a video in the month | [04_schedule](04_schedule/CONTEXT.md) | `check_calendar.py` passes |
| status / after a real test | `04_schedule/output/calendar.md` (status column), [outcomes](04_schedule/output/outcomes.md) + `python -I _tools/recount.py`, [needs-mohammed](04_schedule/output/needs-mohammed.md), [readiness](04_schedule/output/readiness.md) (made by `npx hamoudi readiness` on the engine branch) | — |
| an hourly run | [CONTEXT.md](CONTEXT.md) → "Hourly run" | log line written |

## The one rule

Nothing is filmed from a script whose proof is not real. A script marks every result it still needs from Mohammed as `[نتيجة حقيقية مطلوبة: …]`.
