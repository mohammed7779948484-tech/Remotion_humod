# Pipeline — research → ideas → scripts → calendar

Four steps, each one's output is the next one's input. Unit of work: one Reel (40–55 s, one benefit).

1. [01_research](01_research/CONTEXT.md): new AI tools / updates / audience problems, each fact with a dated source.
2. [02_ideas](02_ideas/CONTEXT.md): one idea file per video (`status: idea | picked | scripted | filmed | published | dropped`).
3. [03_scripts](03_scripts/CONTEXT.md): a full script for a picked idea, in the shot format the motion agent expects.
4. [04_schedule](04_schedule/CONTEXT.md): the calendar row points at the idea and the script.

## Hourly run (the scheduled routine)
1. Read the last 10 lines of `/mnt/project-files/hamoudi/routine-log.md` (outside this repo) and `04_schedule/output/calendar.md`.
2. Pick the smallest useful next step: research gaps first if fewer than 10 unpicked ideas, else script the next unscripted day, else re-check research older than 7 days for the next 7 days' tools (free tier, price, availability can change).
3. Run every check the touched stage names, then `python -I _tools/links.py` and `python -I _tools/check_calendar.py`.
4. Rebuild indexes: `python -I _tools/index.py 01_research/output 02_ideas/output 03_scripts/output`.
5. Commit to `content/hamoudi-ideas` only, push, append one dated line to the log.

## Limits
Never publish, post, sign up, spend, or push to `main`. Engine changes belong on `claude/kunuz-integration`, not here.
