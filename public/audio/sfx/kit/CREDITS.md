# Sound-effect kit (public/audio/sfx/kit/)

Every `<id>.wav` here is a sound id (`npx hamoudi list-sounds`); `npm run gen` picks up new files.

- **Earshot** (https://github.com/Leonxlnx/earshot, MIT code). 67 files, rendered on 2026-12-19 with
  `earshot make --spec sfx-spec.json --seed 7` (the design id of each file is in `earshot-manifest.json`).
  Earshot's licence: what it renders belongs to whoever rendered it, free for any use, commercial too, without
  credit; its learned sounds come from CC0 / public-domain recordings (BigSoundBank, Kenney, VCSL, VSCO-2 CE,
  Karoryfer, CC0 Freesound uploads), each credited in Earshot's own `earshot/data/*/CREDITS.md`.
- **Mixkit** via video-shotcraft (`template/public/audio/`): `mixkit-click-camera`, `mixkit-transition-soft`,
  `mixkit-transition-snap`, `mixkit-swoosh-quick`, `mixkit-whoosh-fast`, `mixkit-impact-cine`. Mixkit Sound
  Effects Free License (source pages listed in video-shotcraft's `template/public/audio/ATTRIBUTION.md`).
  Shotcraft's other bundled sounds (keyboard, riser, sparkle, whoosh-big, pop) have no verifiable source and were
  NOT copied.

The original seven (`public/audio/sfx/*.wav`) are unchanged.
