# OpenMontage components (AGPL-3.0) — kept apart on purpose

These files are copied from OpenMontage (https://github.com/OpenMontageInc/OpenMontage),
`remotion-composer/src/components/` and `remotion-composer/src/lib/resolveAsset.ts`, at the commit in `UPSTREAM`.
Licence: GNU Affero General Public License v3.0 (full text in `LICENSE` here).

Changes made here (AGPL §5a):
- `ScreenshotScene.tsx`: import path of `resolveAsset` changed from `../lib/resolveAsset` to `./lib/resolveAsset`.
- `ParticleOverlay.tsx` line 286: an unused `durationInFrames` removed from a destructuring (the TypeScript settings here reject unused variables).
- Nothing else is changed. The Hamoudi wrappers that adapt them to the brand live next door in `src/library/agpl/<id>/`
  and are under the same AGPL-3.0 terms.

What this means for Mohammed's use (non-commercial, private repo): using and modifying them is allowed. If the
system itself (its source) is ever given to others or offered as a network service, the AGPL asks that the source of
the whole combined program is offered too. To drop the AGPL part entirely, delete `src/library/agpl/` and run
`npm run gen`: no other code imports it (see THIRD_PARTY.md).
