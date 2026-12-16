# 06-production — render speed and the production fast path (factory)

One job: get videos rendered fast enough for 5 Reels a week.

## What is already in place
| Lever | How | Effect |
|---|---|---|
| Draft mode | `npx hamoudi draft <script>` | half resolution (540×960), Hamoudi without bloom, no background dust, `veryfast` x264: ~4× fewer pixels |
| Per-scene chunk cache | automatic in `draft`/`final` | the video is rendered as one chunk per scene (cut where its entry transition starts); a chunk's key hashes the code, assets, global look and the scenes it shows. Editing one scene re-renders 1–2 chunks; everything else is reused from `.cache/chunks/`. Chunks are joined losslessly (`ffmpeg concat -c copy`) and the audio is rendered once and muxed |
| Concurrency | all CPU cores by default; `HAMOUDI_CONCURRENCY=n` to override | |
| Fast iteration | `preview-scene` (still or clip of one scene), `qa` (no render) | seconds instead of minutes |

Measured in the cloud dev container (4 vCPU, software WebGL): see the latest `out/<id>/report.md` (Render line). The 3D character is rendered by software WebGL here; that is the dominant cost.

## Fast path for real production
1. **A machine with a GPU** (any recent NVIDIA, or Apple Silicon): Chrome's ANGLE uses the GPU, so Hamoudi's WebGL frames cost a fraction. Set `REMOTION_BROWSER` only if you need a specific Chrome; set `HAMOUDI_CONCURRENCY` to about half the CPU threads. Expect several times faster than this container.
2. **Remotion Lambda** (AWS): renders chunks in parallel across many Lambdas; 1 minute of video typically renders in well under a minute. Steps: `npm i @remotion/lambda`, deploy a function and a site (`npx remotion lambda functions deploy`, `npx remotion lambda sites create src/index.ts`), then call `renderMediaOnLambda` with the composition `HamoudiVideo` and the `out/<id>/props.json` the pipeline writes. Keep the pipeline's QA: run `npx hamoudi qa` locally, render on Lambda, then run post-QA on the downloaded MP4. Docs: https://www.remotion.dev/docs/lambda. Licence: automated rendering at company scale needs a Remotion company licence.
3. **Cheaper character frames** (if needed later): pre-render Hamoudi's actions as transparent ProRes 4444 / WebM loops per (expression, action, stage) and overlay them as video instead of live WebGL. Not done yet: live WebGL keeps lip sync exact.

## Check
`report.md` shows chunks reused on a re-render after a one-scene edit.
