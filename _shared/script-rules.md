# Script rules (factory)

How a script in `03_scripts/` must read so the motion agent can build it (format: `agent/02-make-a-video/script-format.md` on `claude/kunuz-integration`).

## Structure (40–55 s, hard 59 s)
| Time | Part | Template |
|---|---|---|
| 0–1.5 s | hook: pain / result first / flip / famous mistake / a comment. 2–3 spoken words | `hook` |
| 1.5–6 s | problem + «أبشر» | `request` |
| 6–35 s | tool, then imperative steps, one screen each | `tool-showcase`, `walkthrough` ×N |
| 35–45 s | proof: the real screenshot ~1 s, before/after | `proof` / `before-after` |
| last 5 s | «Skill جديد انفتح ✓ N/100» + CTA («اكتب مهمتي الجاية», the WhatsApp gift) | `outro` |

## Each shot carries
- `يظهر`: what is shown (template + look, what the motion UI shows)
- `يقول`: voice-over in Mohammed's dialect (short sentences, 2–6 words, no فصحى; «إيش»، «مو»، «طيب»، «كذا»، «بس»، «وكمان»)
- `الشاشة`: kicker / headline (2–4 words) / accent (ONE teal word) / sub. The accent must be one of the headline's own words, written exactly as in the headline («وأرسل» is not «أرسل»); the engine refuses anything else. `python -I _tools/check_scripts.py` checks it
- `الوجه`: neutral, cocky, think, oops, happy, smug (+ action: enter, abshir, point, think, celebrate, levelUp)
- `ملفات`: what Mohammed must supply (proof screenshot, real output). Mark each `[نتيجة حقيقية مطلوبة: …]`

## Hook rotation
The hook template has looks `card`, `slam`, `split` and variants `pain`, `result`, `flip`, `mistake`, `comment`. Two days in a row never share a hook look, and no look is used more than 3 times in any 7 days. Write the look and the variant in the hook's «يظهر» line.

## Device
Steps are written for the viewer, not for Mohammed's phone. Use Android menu names by default (most of the audience in Yemen and the Gulf uses Android). Add one short iPhone line only where the menus really differ. Never make a script wait on which phone Mohammed has.

## Language
Numbers exact («10 ثواني»), never «شوية». English only for tool names. «…» before a twist. Fixed phrases: «أبشر»، «مهمة جديدة وصلت»، «Skill جديد انفتح»، «اكتب مهمتي الجاية». The name «حمّودي» is never on-screen live text.

## The gift block
End every script with `## الهدية (واتساب)`: the exact prompt (copy-ready, Arabic, works in any chat AI) + 3–5 short steps.
