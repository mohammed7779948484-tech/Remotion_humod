# 04_schedule — the month's calendar

One job: keep one row per day, 2026-12-31 → 2027-01-30, pointing at its idea and script.

## Inputs
- Working (this run): `../02_ideas/output/_index.md`, `../03_scripts/output/`
- Reference (every run): `../_shared/channel.md`

## Process
1. Edit `output/calendar.md` in place. One row per day: date, day, theme, idea link, script link, status.
2. Balance the week: no two days in a row on the same tool or the same kind (mission, comparison, list, failure). One honest failure or diary episode a week is welcome.
3. Status per row: `empty | idea | scripted | filmed | published`.

## Outputs
- `output/calendar.md`

## Check
Run `python -I _tools/check_calendar.py`: 31 rows, every date once, every link resolves. It writes `output/check.md`.
