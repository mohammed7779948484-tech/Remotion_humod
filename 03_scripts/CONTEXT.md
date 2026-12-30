# 03_scripts — the full script for a day

One job: write Hamoudi's full shot-by-shot script for a picked idea.

## Inputs
- Working (this run): `../02_ideas/output/` (the picked idea) and the research notes it links
- Reference (every run): `../_shared/script-rules.md`
- Reference (every run): `../_shared/channel.md`
- Reference (every run): `../_templates/script.md`

Do NOT load: other scripts beyond the previous day's (for the series hook and the Skill counter).

## Process
1. Copy `../_templates/script.md` to `output/YYYY-MM-DD-<slug>.md` (the calendar date).
2. Write 8–12 shots in the format of `../_shared/script-rules.md`. Estimate seconds per shot; total 40–55.
3. Write the WhatsApp gift (prompt + steps). Try the prompt's logic yourself; never claim its output.
4. Set the idea's `status: scripted`; set the calendar row's status to `scripted`.

## Outputs
- `output/YYYY-MM-DD-<slug>.md`

## Check
Run `python -I _tools/check_scripts.py` (accent is a headline word, hook ≤ 1.5 s, total 40–55 s); it writes `output/check.md`. Then a person reads it: A reader can answer from the script alone: the hook (≤1.5 s), the one benefit, every step as one imperative, which results are `[نتيجة حقيقية مطلوبة]`, total time ≤ 55 s, and every tool fact links a research note.
