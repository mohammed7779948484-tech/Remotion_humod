# 06-production — render speed and the production fast path (factory)

One job: get videos rendered fast enough for 5 Reels a week.

## What is already in place
| Lever | How | Effect |
|---|---|---|
| Draft mode | `npx hamoudi draft <script>` | half resolution (540×960); Hamoudi rendered without the post-processing composer (no bloom / tone-mapping pass, same lights), no background dust, `veryfast` x264. The composer is ~80 % of a final frame's cost in software WebGL |
| Per-scene chunk cache | automatic in `draft`/`final` | the video is rendered as one chunk per scene (cut where its entry transition starts); a chunk's key hashes the code, assets, global look and the scenes it shows. Editing one scene re-renders 1–2 chunks; everything else is reused from `.cache/chunks/`. Chunks are joined losslessly (`ffmpeg concat -c copy`) and the audio is rendered once and muxed |
| Parallel browsers | chunks render in parallel across `HAMOUDI_WORKERS` browser instances (default cores − 1, max 4), `HAMOUDI_CONCURRENCY` tabs each (default 2) | each browser has its own GPU process; one browser with many tabs is capped by a single software GPU process |
| Audio pass | the audio (voices + music + SFX) renders once from an audio-only tree (no visuals) and is muxed in | seconds instead of a full frame pass |
| Fast iteration | `preview-scene` (still or clip of one scene), `qa` (no render) | seconds instead of minutes |

### Measured (cloud dev container: 4 vCPU, no GPU, software WebGL; sample episode, 48.6 s, 1 457 frames)

| Run | Render step | Whole command |
|---|---|---|
| v1 (single browser, no cache), 40 s video | ~23 min | ~23 min |
| v2 `final`, nothing cached | 686 s (11.4 min) | 12 min |
| v2 `final` after editing ONE scene | 236 s (2 of 10 chunks) | 4.6 min |
| v2 `final`, unchanged | 11 s (all cached) | 53 s (QA only) |
| v2 `draft`, nothing cached | 178 s | 3.6 min |

Per frame, one tab: final 1.32 s (the character's post-processing is 1.1 s of it), draft 0.24 s, frame without the character 0.27 s.
Note: the cache key includes the code, so any change under `src/` or `public/` re-renders everything once.

## Fast path for real production
1. **A machine with a GPU** (any recent NVIDIA, or Apple Silicon): Chrome's ANGLE uses the GPU, so Hamoudi's WebGL frames cost a fraction. Set `REMOTION_BROWSER` only if you need a specific Chrome; set `HAMOUDI_CONCURRENCY` to about half the CPU threads. Expect several times faster than this container.
2. **Remotion Lambda** (AWS): renders chunks in parallel across many Lambdas; 1 minute of video typically renders in well under a minute. Steps: `npm i @remotion/lambda`, deploy a function and a site (`npx remotion lambda functions deploy`, `npx remotion lambda sites create src/index.ts`), then call `renderMediaOnLambda` with the composition `HamoudiVideo` and the `out/<id>/props.json` the pipeline writes. Keep the pipeline's QA: run `npx hamoudi qa` locally, render on Lambda, then run post-QA on the downloaded MP4. Docs: https://www.remotion.dev/docs/lambda. Licence: automated rendering at company scale needs a Remotion company licence.
3. **Cheaper character frames** (if needed later): pre-render Hamoudi's actions as transparent ProRes 4444 / WebM loops per (expression, action, stage) and overlay them as video instead of live WebGL. Not done yet: live WebGL keeps lip sync exact.

## Check
`report.md` shows chunks reused on a re-render after a one-scene edit.
