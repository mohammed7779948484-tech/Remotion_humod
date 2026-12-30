# 01_research — find what's worth a video

One job: collect new AI tools, updates and audience problems, each fact with a dated source.

## Inputs
- Reference (every run): `../_shared/sources.md`
- Reference (every run): `../_shared/channel.md`
- Reference (every run): `../_templates/research-note.md`

Do NOT load: scripts, the calendar, other branches.

## Process
1. Copy `../_templates/research-note.md` to `output/YYYY-MM-DD-<topic>.md`.
2. One note per topic (a tool, a news item, or an audience problem). Fill every field; fact lines carry their source and read date.
3. Score fit 1–5 for this channel: free, phone, Arabic, real everyday problem, provable in one result.

## Outputs
- `output/YYYY-MM-DD-<topic>.md`, then `python -I _tools/index.py 01_research/output`

## Check
Every fact line has a URL and a read date, or is marked `غير مؤكد`. A note with no source is not used by 02_ideas.
