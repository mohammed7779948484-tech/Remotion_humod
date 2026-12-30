#!/usr/bin/env python3
"""Check 04_schedule/output/calendar.md: one row per day 2026-12-31..2027-01-30, links resolve.
Writes 04_schedule/output/check.md (first line pass or fail: why). Exit 1 on fail. Stdlib only.
    python -I _tools/check_calendar.py
"""
import datetime as dt
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAL = ROOT / "04_schedule/output/calendar.md"
START, END = dt.date(2026, 12, 31), dt.date(2027, 1, 30)
ROW = re.compile(r"^\|\s*(\d{4}-\d{2}-\d{2})\s*\|")
LINK = re.compile(r"\]\(([^)\s]+)\)")


def main():
    problems = []
    text = CAL.read_text(encoding="utf-8")
    seen = []
    for line in text.splitlines():
        m = ROW.match(line)
        if not m:
            continue
        seen.append(m.group(1))
        for href in LINK.findall(line):
            if href.startswith("http"):
                continue
            if not (CAL.parent / href).resolve().exists():
                problems.append(f"{m.group(1)}: link does not resolve: {href}")
    want = [(START + dt.timedelta(days=i)).isoformat() for i in range((END - START).days + 1)]
    missing = sorted(set(want) - set(seen))
    dupes = sorted({d for d in seen if seen.count(d) > 1})
    extra = sorted(set(seen) - set(want))
    if missing:
        problems.append("missing days: " + ", ".join(missing))
    if dupes:
        problems.append("duplicate days: " + ", ".join(dupes))
    if extra:
        problems.append("days outside the month: " + ", ".join(extra))
    verdict = "pass" if not problems else "fail: " + problems[0]
    (CAL.parent / "check.md").write_text(verdict + "\n" + "\n".join(problems[1:]) + "\n", encoding="utf-8")
    print(verdict)
    for p in problems[1:]:
        print(p)
    return 0 if not problems else 1


if __name__ == "__main__":
    sys.exit(main())
