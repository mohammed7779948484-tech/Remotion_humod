# 02_ideas — one idea per video

One job: turn research notes into video ideas that fit the channel, one file each.

## Inputs
- Working (this run): `../01_research/output/`
- Reference (every run): `../_shared/channel.md`
- Reference (every run): `../_templates/idea.md`

Do NOT load: `03_scripts/output/` beyond its `_index.md`.

## Process
1. Copy `../_templates/idea.md` to `output/NNN-<slug>.md` (next free number).
2. One benefit, one tool (or one honest comparison), one provable result. Link the research note(s) it rests on.
3. Set `status: idea`. 04_schedule sets `picked` when the idea gets a day.

## Outputs
- `output/NNN-<slug>.md`, then `python -I _tools/index.py 02_ideas/output`

## Check
The idea states the one result Mohammed will produce for real and the hook in 2–3 words. If no real result is possible, it is dropped (`status: dropped`, reason in the file).
