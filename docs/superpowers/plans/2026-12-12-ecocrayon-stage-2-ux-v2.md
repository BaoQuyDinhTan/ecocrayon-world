# Stage 2 UX v2 Implementation Plan

> Use subagent-driven development, TDD, independent spec/code reviews, and verification before completion.

**Goal:** Make unfinished interactions safe, preserve avatar identity across restart, and add optional free mouse-look.

**Architecture:** App owns panel rendering and explicit capture UI; engine owns browser-input bindings and the existing orbit; game owns durable settings and restart.

**Tech stack:** Existing React, TypeScript, R3F, Zustand, Vitest, and Playwright; native Pointer Lock API.

**Spec:** [Stage 2 UX v2 approved amendment](../specs/2026-12-12-ecocrayon-stage-2-ux-v2-design.md).

## Constraints and review focus

Keep existing tests and tags. No lessons, rewards, camera engine, dependency additions, or save schema changes beyond the approved settings extension. Review late successful lock acquisition, Escape as a release gesture, freeze→resume without held inputs, malformed vs. older saves, and valid seeded access to unfinished scenes.

## Task 1 — Safe return from unfinished destinations

- [x] Add failing shell and trigger tests in `tests/unit/app/shell.test.tsx` and `tests/unit/engine/village/ZoneTrigger.test.tsx`: from the real school dispatch, render a labelled dialog, close by button or Escape, restore `frameloop: 'always'`, and accept a fresh interaction while leaving durable bytes unchanged. Cover unregistered panel IDs and seeded unlocked factory, studio and gallery.
- [x] Use `src/app/PanelHost.tsx`, the existing `PanelShell`, `src/game/data/copy.vi.ts`, and the Stage 2 dispatch in `ZoneTrigger.tsx`. Make school visible, provide a safe fallback, and keep unfinished factory entry out of the durable scene transition.
- [x] Run focused shell/trigger and store suites, obtain independent review, and commit.

## Task 2 — Preserve profile on adventure restart

- [x] Add failing settings/store tests for cancel, fresh initial adventure with preserved name, exact preset and settings for all three variants, clearing painting metadata/images, and rehydrating the restarted profile without reseeding.
- [x] Add a named `restartAdventure()` action in `src/game/store.ts`; keep `reset()` separate. Wire Settings to the action and the existing session world remount. Update only those old Settings assertions intentionally superseded by this amendment; retain full reset coverage.
- [x] Run focused persistence/store, settings and shell tests, obtain independent review, and commit.

## Task 3 — Persist and expose camera preferences

- [x] Add failing tests for exact legacy v1 hydration, persisted preference reload, boundary sensitivities, unknown/partial camera records, and both Settings controls. Include identity/preferences retention through Task 2's action.
- [x] Add the optional camera preference shape in `src/game/types.ts` and `persist.ts`, with shared defaults and bounds. Add labelled v1-compatible controls and copy in `src/ui/screens/Settings.tsx` and `src/game/data/copy.vi.ts`. No capture from Settings.
- [x] Run focused settings/persistence/store tests, obtain independent review, and commit.

## Task 4 — Bind explicit free look to the existing camera

- [x] Add failing engine/shell tests for both modes and switching, explicit acquisition, sensitivity applied to shared orbit, pointerlockchange/error and rejection, blur, Escape ownership, panel release, no auto-recapture, remount/unmount and late success after cancellation. Assert no camera deltas or interaction edges reach the world while a UI panel owns input.
- [x] Keep ownership and lifecycle next to camera input in `src/engine/camera/`; connect the existing world/HUD composition to a labelled capture control. Reuse existing input guards and clear edges on release. Keep browser status ephemeral. Leave camera physics and distance/obstruction logic in place.
- [x] Run focused engine, input and shell tests, obtain independent review, and commit.

## Task 5 — Integration and manual-playtest checkpoint

- [x] Run trusted keyboard/mouse WebGL probes at 1280×720 and 1920×1080. Cover school, safe unfinished locations, all avatar presets after restart and after real reload, old saves, new settings, both mode behaviors, pointer acquisition/release on Escape and menus, explicit recapture, input recovery, obstruction and camera-relative movement. Verify lock by reading the actual browser-owned capture state; a mocked event does not establish browser acceptance.
- [x] Run `npm run verify`, `npm run audit:assets`, diff checks, and independent final integration review. Record exit codes, screenshot evidence and any browser limitation.
- [x] Update `docs/PROGRESS.md`, this plan and the SDD ledger. If every gate passed, commit the checkpoint and verify `stage-2-ux-v2` points to it while both existing tags stay put. Stop for manual playtest.
