#!/usr/bin/env python3
"""Check 03_scripts/output/*.md against the rules the engine enforces. Exit 1 on any problem. Stdlib only.
    python -I _tools/check_scripts.py [file ...]
- accent is ONE word that appears in the headline (the engine's validate refuses anything else)
- the face is one of the engine's expressions and actions
- shot 1 is a hook of at most 1.5 s; total estimated seconds 40-55
Writes 03_scripts/output/check.md (first line pass or fail: why).
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "03_scripts/output"
FACES = {"neutral", "cocky", "think", "oops", "happy", "smug"}
ACTIONS = {"idle", "enter", "abshir", "think", "oops", "celebrate", "point", "levelUp"}


def check(p):
    t = p.read_text(encoding="utf-8")
    probs = []
    shots = re.split(r"^### ", t.split("## اللقطات", 1)[-1].split("\n## ", 1)[0], flags=re.M)[1:]
    total = 0.0
    for i, b in enumerate(shots, 1):
        head = b.split("\n", 1)[0]
        m = re.search(r"\(([\d.]+)\s*ث\)", head)
        sec = float(m.group(1)) if m else 0
        total += sec
        if i == 1 and ("hook" not in head or sec > 1.5):
            probs.append(f"shot 1 must be a hook of at most 1.5 s ({head.strip()})")
        face = next((l for l in b.splitlines() if l.startswith("- الوجه:")), "")
        parts = [x.strip().split(" ")[0] for x in face.split(":", 1)[-1].split("·")] if face else []
        if parts and parts[0] not in FACES and not parts[0].startswith("["):
            probs.append(f"shot {i}: face «{parts[0]}» is not one of {sorted(FACES)}")
        if len(parts) > 1 and parts[1] not in ACTIONS and not parts[1].startswith("["):
            probs.append(f"shot {i}: action «{parts[1]}» is not one of {sorted(ACTIONS)}")
        line = next((l for l in b.splitlines() if l.startswith("- الشاشة:")), "")
        h = re.search(r"headline\s*«([^»]*)»", line)
        a = re.search(r"accent\s*«([^»]*)»", line)
        if h and a:
            words = re.findall(r"[^\s،,.!؟?…«»:]+", h.group(1))
            acc = a.group(1).strip()
            if " " in acc or acc not in words:
                probs.append(f"shot {i}: accent «{acc}» is not one word of the headline «{h.group(1)}»")
    if not 40 <= total <= 55:
        probs.append(f"total {total:g} s is outside 40-55 s")
    return probs


def main(args):
    files = [Path(a) for a in args] or sorted(OUT.glob("20*.md"))
    lines = []
    for f in files:
        for pr in check(f):
            lines.append(f"{f.name}: {pr}")
    verdict = "pass" if not lines else f"fail: {len(lines)} problems"
    if not args:
        (OUT / "check.md").write_text(verdict + "\n" + "\n".join(lines) + "\n", encoding="utf-8")
    print(verdict)
    print("\n".join(lines))
    return 0 if not lines else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
