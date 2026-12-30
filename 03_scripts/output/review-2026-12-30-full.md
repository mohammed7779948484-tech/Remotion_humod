# Review — all 31 scripts

All 31 scripts (2026-12-31 → 2027-01-30) read as one series against `_shared/channel.md`, `_shared/script-rules.md`, `_shared/sources.md`, `03_scripts/CONTEXT.md`, the calendar, the linked research notes in `01_research/output/`, the template catalog on the engine branch (`agent/03-template-catalog/catalog.md`), and the first review (`review-2026-12-30.md`). Read 2026-12-30.

## Checked and fine

- **Skill counter:** 1/100 on 12-31, +1 per success, up to 23/100 on 01-29. The failure days (01-06 6, 01-10 9, 01-18 15, 01-22 18, 01-26 21, 01-28 22) and the diary days (01-14 12, 01-30 23) keep the count and say so in the outro. In all 31 files the frontmatter `skill_counter`, the outro kicker and the spoken number agree. Failure outros use coral and `oops`.
- **Hook rotation:** no two days in a row share a hook look, and no look is used more than 3 times in any 7-day window (checked by script). Variants: result 10, pain 9, flip 6, mistake 6.
- **Honesty:** every proof, before-after and result stat carries `[نتيجة حقيقية مطلوبة: …]`. Comparison winners (01-04, 01-17, 01-21, 01-29) are slots that get written after the test. Each conditional episode says in its header what changes if the test flips.
- **Tool facts vs notes:** these match their notes:
  - Notebook: 50 sources, Brief under 2 min, MSA/Egyptian voices, renamed 16 Jul 2026
  - Gemini: 10 files, 100 MB, video 5 min, audio 10 min, image editing 18+ with 1K download, a Sources button but «مو كل جواب»
  - Gemini agent: 4 countries
  - ChatGPT: free text uncapped since Aug 2026; Yemen on the help page (web + mobile); locked chats with a 4-digit PIN, where resetting the PIN deletes them; account switching
  - Meta AI: Arabic in Yemen since Feb 2025
  - Canva: menu free with sign-up, premium images $1, background removal is Pro
  - iLovePDF: 1 free translation a day, 15 MB
  - Photoroom: a daily limit, no number given
  - CapCut: captions are Pro (its own help page)
  - ElevenLabs: 10,000 credits ≈ 10 min
  - Translate Practice: 11 languages, no Arabic
  - HUMAIN Chat: Saudi Arabia only
  - Every claim a note marks غير مؤكد is written as a condition, not as a fact. The one exception was 01-14 shot 8, now fixed (see fixed item 5).
- **Language:** no فصحى in the voice-over (checked by grep for اختر/هذه/الذي/سوف/لقد…). Steps are imperative, numbers are exact, menus use Android names, and iPhone gets one short line where the menus differ. No script asks Mohammed which phone he has.
- **Gifts:** no prompt is repeated word for word (see open item 4 for close pairs).

## Fixed (10)

| # | File | Shot | What |
|---|---|---|---|
| 1 | 2027-01-05-notebook-arabic-podcast.md | 10 | The caveat «فصحى أو مصري» used the coral `failure` template inside a success episode. It is now `list-ranking` · `stack` with 2 rows, and the face changed `oops · think` → `think · think` |
| 2 | 2027-01-08-job-ad-to-email.md | 10 | Same fix: `failure` · `calm` → `list-ranking` · `stack` («لا تكتب خبرة ما عندك» · «اقرأه كلمة كلمة قبل ترسل») |
| 3 | 2027-01-09-board-photo-to-text.md | 10 | Same fix: `failure` → `list-ranking` · `stack` («Google: الحروف اللاتينية أدق» · «المطبوع أضمن، والنور القوي يفرق»), and the face changed `oops` → `think` |
| 4 | 2027-01-02-voice-note-to-text.md | 1 | The hook said «فويس 3 دقايق؟» but the proof says «فويس دقيقتين». The hook is now «فويس دقيقتين؟» (accent «دقيقتين», timer 2:00) and is tied to shot 9 as one slot: if the real voice length differs, shots 1 and 9 change together |
| 5 | 2027-01-14-diary-gemini-agent-not-here.md | 8 | The diary claimed «اشتغلت عندنا… وخلّصت الطلبين» before the test, though the note marks Arabic for Live غير مؤكد. Voice, headline («[اشتغلت / ما وصلت] عندنا») and face are now slots filled from the real result |
| 6 | 2027-01-21-background-removers-compared.md | 4 | The note confirms the Android built-in cut-out only for Samsung (secondary source). Sub changed to «مو كل أندرويد فيه · آيفون: تطبيق الصور» |
| 7 | 2027-01-26-failure-free-arabic-voice-from-yemen.md | 3 | The chip «العربي في اللغات» rested on the App Store language list, which is the app's own interface. The pricing page names no languages. Chip changed to «واجهة التطبيق فيها عربي» |
| 8 | 2027-01-18-failure-capcut-captions-paid.md | 11 | Spoken «خمستعش» changed to «خمسطعش», the same word 01-17 uses for the same number (for consistent TTS) |
| 9 | 2027-01-30-diary-month-one.md | 2 | «قبل شهر بالضبط» changed to «قبل 30 يوم بالضبط»: 12-31 → 01-30 is 30 days, and the rule says exact numbers |
| 10 | 2027-01-04-dialect-test-three-ais.md | header | First-review open item 3 said there was no counter rule for «ولا واحد فهم». Added: it becomes «المهمة فشلت», with no Skill, the counter stays 4/100 and is said, and later counters go −1. If only one tool understood, that tool wins and the episode stays a success |

`04_schedule/output/needs-mohammed.md`: the «## By day» lines were already in date order (12-31 → 01-30), so nothing was moved.

### First-review open items, status
1. All hooks `slam`: **closed**. The rotation now passes both rules.
2. ChatGPT-in-Yemen source conflict: **closed**. `chatgpt-free-unlimited-text` now confirms the help page (web + mobile). 12-31 and 01-08 state it; 01-06 keeps only the App Store caveat the note still marks.
3. Counter chain is conditional: **partly fixed** (01-04 rule, fixed item 10). The rest stays open (open item 3).
4. Coral `failure` used for caveats: **closed** (fixed items 1–3).
5. 12-31 accent «لا» vs «محظور»: **closed**. Accent is «محظور» and `يظهر` says the teal is on «محظور» only.
6. 01-02 hook 3 min vs proof 2 min: **closed** (fixed item 4).
7. 01-06 / 01-07 gifts are close: **open** (open item 4).
8. 01-10 failure written before the test: **open** (open item 5).

## Still open (8)

| # | Files | Why it is still open (bigger than a small fix) |
|---|---|---|
| 1 | 01-10→01-11, 01-17→01-18, 01-19→01-20, 01-22→01-23 (calendar) | **Same tool on screen on back-to-back days, with no calendar note explaining it.** A fallback or second tool becomes the next day's main tool: Canva (01-10 fix → 01-11 main), and Gemini (01-17 compared → 01-18 fallback; 01-19 «وكمان» step → 01-20 main; 01-22 fallback → 01-23 main). Gemini has a walkthrough on 6 of the 7 days from 01-17 to 01-23. Suggested fix: swap 01-23 ↔ 01-24. Hook looks still pass (01-22 slam, 01-23 split, 01-24 card, 01-25 slam); counters become 01-23 = 19 (Meta AI), 01-24 = 20 (Gemini). Or add a calendar note. Either way calendar.md changes, which is outside this review's scope |
| 2 | 01-05 · 01-26 · 01-27 | **Same proof three times:** an Arabic Gemini Notebook Audio Overview from a PDF/text (01-05 main, 01-26 fallback, 01-27 item 2). needs-mohammed even lets 01-27 reuse the 01-05 or 01-26 file. This clashes with «every video carries something new». Suggest replacing 01-27 item 2 with another confirmed free feature from the notes |
| 3 | 01-01 … 01-29 (conditional episodes) | **The counter chain assumes every test goes the planned way.** That covers 15+ conditional successes, 6 failure episodes that turn into successes if the test works, and 2 comparisons (01-21, 01-29) that can become failures. Each flip shifts every later `skill_counter`, outro kicker and spoken number ±1, and also 01-30 shots 3/10. Re-number after each real test; a small script that recounts from the calendar status would help |
| 4 | 01-02 · 01-06 · 01-07 | **Gift prompts are close.** 01-02 asks «رتّبه في نقاط: إيش المطلوب مني، وأي مواعيد»; 01-06 asks «لخّص في 3 نقاط… وقل لي إذا فيها شي مطلوب مني… أو موعد» (nearly the same logic 4 days later); 01-07 asks «لخّص الملف في 7 نقاط» the next day. Suggest giving 01-06 a different job, e.g. «اكتب لي رد قصير ومحترم على هذي الرسالة». Shot 9 of 01-06 («طويلة ← 3 نقاط») would then change, so this is a creative call |
| 5 | 2027-01-10 | (carried over) The failure is written before the test («المهمة فشلت», «حروف مكسرة» in shots 1, 7, 11). This is allowed by the conditional header, but those shots must be rewritten from the real images if any tool gets the Arabic right |
| 6 | 2027-01-28 | The Gemini Live help page says Android only (the steps and gift say «تطبيق Gemini على أندرويد»), while the Live-tasks note says Android and iOS. No iPhone line. Settle on the filming-day re-check and add one iPhone line if Live is on iOS |
| 7 | 2027-01-25 | Skill category `code` for a privacy feature (locked chats). Allowed values are study/work/design/media/business/code; `work` fits better. This sets Hamoudi's colour, so it is a creative call |
| 8 | needs-mohammed.md · all | The heading says «(week 1)» but the file covers the whole month; it was not changed because only line order is in scope. All facts were read 2026-12-30 and 29 of 31 scripts film after 01-06, so every «تُراجع قبل التصوير» re-check is real work that has to happen before each shoot |

## Checks
- `python3 -I _tools/check_scripts.py`: pass
- `python3 -I _tools/links.py`: 115 files, 310 links and inputs checked, 0 broken
- `python3 -I _tools/check_calendar.py`: pass

## Verdict
The series is honest and counts correctly from 1/100 to 23/100. The hooks rotate, the caveats no longer borrow the failure signal, and the one claim of a result before its test (01-14) is now a slot. Two things should be settled before week 3 is filmed:
- the run of Gemini on screen from 01-17 to 01-23 (open item 1);
- the Notebook-audio proof repeated three times (open item 2).

After every real test, re-number the counters (open item 3).
