# 04-custom-shots — a one-off, fully coded shot (extension point)

One job: add ONE new shot that no template covers, without touching anything else in the pipeline. The script references it by id; schema validation, voice, timing, transitions, QA and render stay the same.

## Inputs
- Working: the scene from Hamoudi's script that needs it.
- Reference: `src/custom-shots/_template/` (starter), `src/custom-shots/example-counter/` (a working shot), [../01-philosophy/philosophy.md](../01-philosophy/philosophy.md), [../05-reuse-first/CLAUDE.md](../05-reuse-first/CLAUDE.md).

Do NOT edit: `src/templates/`, `src/hamoudi/`, `src/video/`, `pipeline/`. A shot that needs one of them is a new template (a separate, reviewed change), not a custom shot.

## Process
1. **Reuse first.** Can an existing template do it with different props? Can a primitive (`src/primitives/`: ScreenText, ArabicWordReveal, PhoneFrame + UiBlocks, CommentCard, LowerThird, SkillCounter, SkillUnlockedBadge, Tag, SpeechBubble) or an official Remotion Element (`npx remotion elements use <url> --dry-run`, list at https://www.remotion.dev/elements) do most of it? Use those inside your shot.
2. Copy `src/custom-shots/_template/` to `src/custom-shots/<shot-id>/` (lowercase slug).
3. `schema.ts`: a Zod schema for the shot's props. `index.tsx`: the component, `React.FC<CustomShotProps>`; parse props with your schema at the top.
4. Register: one line in `src/custom-shots/schemas.ts` (schema) and one in `src/custom-shots/registry.ts` (component).
5. In the script: `{id: '…', template: 'custom', voiceover, screen, hamoudi, props: {shotId: '<shot-id>', props: {…}}}`.
6. Run `npm run make -- <script> --qa-only`, look at the contact sheet, then the full `npm run make`.

## Rules for the component
- Animate ONLY from `useCurrentFrame()` with `interpolate()` / `spring()`. No CSS animations or transitions, no `useFrame()` in 3D, no `Math.random()` (use `random('seed')` from remotion).
- Timing: `useScene()` gives `durationInFrames`, `voice` (words with ms timings) and `voiceStartFrame`, so you can sync to speech.
- Colours, type, spacing, motion: import from `src/tokens`. Teal stays rare; coral only for failure.
- Text: through `ScreenText` / `ArabicWordReveal` (word by word, RTL, Cairo). Put `data-qa-text="<name>"` on every text container and `data-qa-box="<name>"` on large visuals so QA checks safe areas and overlaps. Keep text inside `SAFE.text` and out of the bottom 360 px.
- Hamoudi: only through `HamoudiActor` (badge size, left or centre).
- Assets: files under `public/episodes/<id>/`, loaded with `staticFile()` / `resolveAsset()`.

## Outputs
- `src/custom-shots/<shot-id>/{schema.ts,index.tsx}` + the two registry lines.

## Check
`npm run typecheck` passes, `npm run make` passes QA, and the shot reads clearly in the contact sheet. If a shot gets reused in 3+ videos, propose promoting it to a template.
