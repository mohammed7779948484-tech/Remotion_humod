# Changes from the original Hamoudi source

The pristine original is in `vendor/hamoudi-r3f/`. This folder is a copy of `vendor/hamoudi-r3f/src/hamoudi/`
with the smallest possible changes, so the character stays the single source of truth for its look.

| File | Change | Why |
|---|---|---|
| `types.ts` | added optional `screenSlot?: React.ReactNode` to `HamoudiProps` | proof template shows the real screenshot inside the screen face |
| `Hamoudi.tsx` | renders `screenSlot` in a group just in front of the screen (z = BODY.d/2 + 0.022) | same |

Nothing else changed: tokens, presets, face shader, parts, Studio, FrameSync and CameraRig are verbatim.
Do not edit this folder for a single video. Wrap it (src/character/HamoudiActor.tsx) or write a custom shot.
