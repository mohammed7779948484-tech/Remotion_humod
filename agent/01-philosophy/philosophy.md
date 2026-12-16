# Hamoudi philosophy — summary for the motion agent

Summary of «فلسفة حمّودي (النسخة 2)» (including the 16 December 2026 decisions), limited to what affects the video. The full doc wins on any conflict.

## Who
- «حمّودي» is an Arabic AI agent, openly an agent: the smart version of Mohammed. He takes real problems from followers and solves them on screen, logs his failures, and turns each success into a free Skill.
- **The audience is the hero**, not Hamoudi. «نوري، ما نقول»: every claim ends in a real result. Honesty before spectacle. **One benefit per video.** Every video is a step in a journey (counter, growth, story).
- Audience: Yemen first, then the Gulf. Mohammed's own dialect, understandable to other Arabs. **No Yemeni national symbols or landmarks**, ever.

## Look
| Token | Value | Use |
|---|---|---|
| navy | `#0E1B2C` | background (plain, light film grain, ONE soft teal spot; no grid, no global glow) |
| teal | `#2DD4BF` | the hook word, «أبشر», the counter, card frame, Hamoudi's face. **Rare**: one teal word per headline, 1–2 teal elements per screen |
| white | `#FFFFFF` | headlines |
| blue-grey | `#9FB0C6` | secondary text, people's comments |
| coral | `#F87171` | failure moments only |
- No black, no red, nothing borrowed from other channels (no red word, red ball, grey wave).
- Text sits in **cards or bubbles**, animates **word by word, never letter by letter** (Cairo font).
- Hamoudi: cream cube with a screen face; **centre or left, under 15 % of the frame, never in the bottom 20 %**. The name «حمّودي» is only ever the fixed logo, **never live text** (small text reads «حقودي»).
- All motion graphics: no screen recordings. UIs are drawn as motion, but the text and results inside them are the REAL ones Hamoudi produced.
- Proof: the real screenshot of the final result from Mohammed's phone, **about one second**, inside a motion frame (animated phone or Hamoudi's screen face).
- Light music or none.

## The screen rule: one idea, three layers (every 2–3 s)
1. small **kicker** above that links to the previous screen: «أول خطوة»، «بعدين»، «وكمان…»، «وآخر شي…»
2. the big **headline**: 2–4 words, one teal word (the word that carries the meaning)
3. optional small **sub** below: a number, tool name or detail. Under every result: a small label, e.g. «الصفحة الأولى · PDF».

## Structure (40–55 s, hard limit 59 s)
| Time | Part | Template |
|---|---|---|
| 0–1.5 s | Hook: a person's pain, the result first, a flip, the famous mistake, or a real comment | `hook` |
| 1.5–6 s | Problem: show the mistake, people's comments, «أبشر» | `request` |
| 6–35 s | Solution: imperative steps, one screen each, counter if > 2 steps | `walkthrough` ×N |
| 35–45 s | Proof: before/after, the real screenshot, the line that sums up the difference | `proof` |
| last 5 s | Ending: back to the hook, keyword, next video, challenge, «اكتب مهمتي الجاية» | `outro` |
Mission order: hook → request → «أبشر» → steps → result → proof → «Skill جديد انفتح ✓ N/100» → call to action.

## Language
- Short sentences, 2–6 words, one idea. Steps are imperatives: ارفع، اكتب، افتح، شوف.
- Mohammed's dialect, no فصحى: «إيش»، «أبغى/أريد»، «مو»، «طيب»، «كذا»، «بس»، «وكمان». English only for tool or Skill names.
- «…» before a twist, «!» for surprise. Numbers always exact («10 ثواني»، «22 دولار»), never «شوية».
- Fixed phrases: «أبشر»، «مهمة جديدة وصلت»، «Skill جديد انفتح»، «اكتب مهمتي الجاية». «أبشر» is never a handle or slogan.
- Never mock the name; say «المهمة فشلت», not «حمّودي الفاشل».

## Hamoudi
- Six expressions: عادي `neutral`, واثق «أبشر» `cocky`, يفكر `think`, أوبس `oops`, فرحان `happy`, فخور/يمزح `smug`.
- Growth stages 0–5 (0 pixel screen no mouth, 1 mouth «أبشر», 2 hands, 3 backpack with requester-named slots, 4 works alone, 5 flies with a helper). Body and face never change; stages only add items. The next stage is a secret until its reveal episode.
- Skill colours appear on Hamoudi only: study `#60A5FA`, work `#4ADE80`, design `#A78BFA`, media `#FB923C`, business `#FACC15`, code `#2DD4BF`.
- Voice: Mohammed's cloned voice, unfiltered, the only voice on the channel (today a placeholder TTS; see `pipeline/voice/`).

## People, consent, red lines
- Show someone's account, name or comment **only with their consent** (schema: `consentGiven: true`); blur anything not theirs; **never show women's names or photos** from requests. Without consent: «مهام من الناس على الإنترنت», no name.
- Never fake a result or dress a failure as success. A failed mission becomes an honest failure episode (coral, `oops`).
- Not a medical, financial or legal expert; no politics, religion or disputes.
- No repeated template where only the words change: every video needs something genuinely new (a custom shot is the tool for that).
- Nothing is published that Mohammed has not reviewed.

## The free gift (16 Dec decision)
The viewer's gift is «الطريقة»: a ready prompt + short steps, sent on WhatsApp, usable in any tool. The Skill file is a bonus for Claude users. «Skill جديد انفتح» on screen stays the mark of Hamoudi's own growth.
