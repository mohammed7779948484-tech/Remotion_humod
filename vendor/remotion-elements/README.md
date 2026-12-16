# Remotion Elements (originals)

Installed with `npx remotion elements use https://www.remotion.dev/elements/<path>/ -y` on 2026-12-16
from the official Remotion Elements library (Remotion licence, same as the `remotion` package).
Kept here unchanged for provenance; they are NOT imported by the app. The adapted, on-brand versions live in:

| Original | Adapted into | Changes |
|---|---|---|
| overlays/name-lower-third | src/primitives/overlays/LowerThird.tsx | RTL (crop from the right edge), Cairo, navy/teal tokens |
| storytelling/on-screen-messages | src/primitives/ui/UiBlocks.tsx (chat bubbles) | bubble-tail CSS reused, RTL sides, phone palette |
| youtube/youtube-comment-highlight | src/primitives/overlays/CommentCard.tsx | spring-in motion + layout reused, Arabic, initial avatar (no photos), platform tag |
| data/number-counter | src/primitives/overlays/SkillCounter.tsx | eased count-up reused, Arabic-friendly tabular digits |
| captions/word-highlight-captions | src/primitives/text/Captions.tsx | page logic + fitText reused, Cairo, RTL, teal highlight, platform Y |
| overlays/social-safe-zones | src/qa/SafeZonesOverlay.tsx | platform UI PNGs downloaded to public/qa/ (offline), used for QA contact sheets |
