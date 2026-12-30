#!/usr/bin/env python3
"""Recount the Skill counter across the month. Stdlib only.
    python -I _tools/recount.py          # report only
    python -I _tools/recount.py --fix    # also rewrite each script's skill_counter frontmatter
Rule: the counter starts at 1/100 on the first day; every success adds one; failure («فشل») and
diary («يوميات») days keep it. A real outcome in 04_schedule/output/outcomes.md wins over the plan:
one line per filmed day, `- 2027-01-04: failure` or `- 2027-01-22: success`.
Spoken numbers and outro kickers are words, so they are listed for a person to edit, never rewritten.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAL = ROOT / "04_schedule/output/calendar.md"
OUTCOMES = ROOT / "04_schedule/output/outcomes.md"
SCRIPTS = ROOT / "03_scripts/output"
ROW = re.compile(r"^\|\s*(\d{4}-\d{2}-\d{2})\s*\|[^|]*\|\s*([^|]+?)\s*\|")


def main(fix):
    kinds = {m.group(1): m.group(2) for m in map(ROW.match, CAL.read_text(encoding="utf-8").splitlines()) if m}
    real = {}
    if OUTCOMES.exists():
        for m in re.finditer(r"^- (\d{4}-\d{2}-\d{2}):\s*(success|failure)\b", OUTCOMES.read_text(encoding="utf-8"), re.M):
            real[m.group(1)] = m.group(2)
    count, rows = 0, []
    for date in sorted(kinds):
        planned = "keep" if kinds[date] in ("فشل", "يوميات") else "add"
        outcome = real.get(date)
        step = {"success": "add", "failure": "keep"}.get(outcome, planned) if kinds[date] != "يوميات" else "keep"
        if step == "add":
            count += 1
        files = sorted(SCRIPTS.glob(f"{date}-*.md"))
        have = None
        if files:
            m = re.search(r'^skill_counter:\s*"?(\d+)\s*/\s*100', files[0].read_text(encoding="utf-8"), re.M)
            have = int(m.group(1)) if m else None
        rows.append((date, kinds[date], outcome or "planned", count, have, files[0] if files else None))
    bad = [r for r in rows if r[4] is not None and r[4] != r[3]]
    for date, kind, outcome, want, have, f in rows:
        flag = "" if have in (None, want) else f"  <- script says {have}"
        print(f"{date}  {kind:8} {outcome:8} {want:>3}/100{flag}")
    if fix:
        for date, _, _, want, have, f in bad:
            t = f.read_text(encoding="utf-8")
            f.write_text(re.sub(r'^skill_counter:.*$', f'skill_counter: "{want}/100"', t, count=1, flags=re.M), encoding="utf-8")
        if bad:
            print(f"\nrewrote skill_counter in {len(bad)} scripts; now edit their spoken numbers and outro kickers by hand:")
            for r in bad:
                print(f"  {r[5].name}: {r[4]} -> {r[3]}")
    return 1 if bad and not fix else 0


if __name__ == "__main__":
    sys.exit(main("--fix" in sys.argv[1:]))
