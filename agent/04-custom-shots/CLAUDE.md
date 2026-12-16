# 04-custom-shots — a one-off, fully coded shot (extension point)

One job: add ONE shot no template covers, without touching anything else. A custom shot is a folder that registers itself; the script uses its id as the template (`template: 'x-…'`). Validation, voice, timing, transitions, sound, QA and render stay the same.

## Inputs
- Working: the scene from Hamoudi's script that needs it.
- Reference: `src/custom-shots/x-price-counter/` (a working shot), `agent/_templates/x-shot/` (starter), [../01-philosophy/philosophy.md](../01-philosophy/philosophy.md), [../05-reuse-first/CLAUDE.md](../05-reuse-first/CLAUDE.md).

Do NOT edit: `src/templates/`, `src/hamoudi/`, `src/engine/`, `src/brand/`, `pipeline/`. A shot that needs them is a new template (a reviewed change).

## Process
1. **Reuse first.** Can a template + look do it? Can primitives (`src/primitives`: ScreenText, KineticText, PhoneFrame, UiBlocks, CommentCard, LowerThird, SkillCounter, SkillUnlockedBadge, Tag, SpeechBubble, Camera/Depth, LightSweep, Glow) or an official Remotion Element (`npx remotion elements use <url> --dry-run`, https://www.remotion.dev/elements) do most of it?
2. `npx hamoudi new-shot x-<name>` (copies the starter to `src/custom-shots/x-<name>/`).
3. `schema.ts`: `defineTemplateSchema({id: 'x-<name>', kind: 'custom', title, summary, when, props: z.object({...}), example, sfx?})` — import from `../../schema/define`.
4. `index.tsx`: `export default defineTemplate(schema, Component, {camera})` — import from `../../brand`, `../../primitives`, `../../engine/kit` only.
5. In the script: `{id: '…', template: 'x-<name>', voiceover, screen, hamoudi, props: {...}}`. The registry regenerates automatically (`npm run gen`, run before studio/make/test).
6. `npx hamoudi preview-scene <script> <sceneId> --clip`, then `npx hamoudi qa <script>`.

## Rules for the component
- Animate ONLY from `useCurrentFrame()` (helpers in brand: `ease`, `springAt`, `mix`, `EASE`, `SPRING`, `BEAT`). No CSS animations/transitions, no `useFrame()` in 3D, no `Math.random()` (use `random('seed')`).
- Timing: `useScene()` gives `durationInFrames`, `voice` (word timings in ms) and `voiceStartFrame` to sync to speech.
- Colours, type, spacing from brand tokens. Teal rare; coral only for failure.
- Text through `ScreenText` / `KineticText` (word by word, RTL, Cairo). `data-qa-text="<name>"` on text containers, `data-qa-box="<name>"` on big visuals. Text inside `SAFE.text`, out of the bottom 360 px and the right icon rail.
- Hamoudi only through `CuedHamoudi` (it lip-syncs to the scene voice).
- Sound cues via `sfx: (props) => [{at: seconds, sfx: 'pop' | 'tap' | 'ding' | 'whoosh' | 'whip' | 'swish' | 'fail'}]` in schema.ts.

## Outputs
`src/custom-shots/x-<name>/{schema.ts,index.tsx}`.

## Check
`npm run typecheck` and `npm test` pass (the registry test validates the example), QA passes, the shot reads clearly in the contact sheet. Reused in 3+ videos → propose promoting it to a template.
