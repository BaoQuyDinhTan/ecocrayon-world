# ECOCRAYON WORLD Stage 2 UX Implementation Plan

> For agentic workers: use `subagent-driven-development` and TDD. Each implementation task needs an independent spec and code-quality review before its checkpoint.

**Goal:** Refine third-person controls and village HUD for the next manual playtest.

**Architecture:** Engine owns camera heading and player pose; app composition supplies lightweight layout and pose data to the DOM map. Game state and persistence keep their existing contracts.

**Tech stack:** Existing TypeScript, React, Three/R3F, Vitest and Playwright.

**Spec:** [Approved Stage 2 UX amendment](../specs/2026-12-12-ecocrayon-stage-2-ux-design.md).

For the follow-up to the `stage-2-ux` playtest, see the [UX v2 implementation plan](2026-12-12-ecocrayon-stage-2-ux-v2.md).

## Constraints and baseline

- Existing `ecocrayon-stage-2` worktree, base `f17ab85`. Preserve the original tag. No Stage 3 or merge.
- No new dependency, broad graphics change, test weakening, save field, per-frame React state write, or `ui/` → `engine/` import.
- Baseline: 46 tests passed across input, player step, camera blockers/distance, HUD formatting and app-shell suites.

## Task 1 — Camera-relative controls and orbit

**Files:** `src/engine/World.tsx`, `src/engine/camera/CameraRig.tsx`, `src/engine/player/Player.tsx`, `src/engine/player/input.ts`, related engine tests. Keep `stepPlayer`'s world-space interface and physics assertions.

- [x] Write failing tests for projecting input at view headings 0°, 90°, 180° and 270°, including W and D at spawn, opposing keys and Shift diagonal magnitude. With view-forward yaw 0 (+Z), W maps to `(0, +1)` and D to `(−1, 0)`; at +90°, W maps to `(+1, 0)` and D to `(0, +1)`.
- [x] Write failing tests for shortest-arc facing across ±π, equivalent turning after equal elapsed time at two frame steps, idle heading retention and reduced-motion snapping. Cover orbit signs, pitch clamp and a held movement input that cannot change the view heading after release of a drag.
- [x] Use one orbit-heading source shared by the camera and movement; derive the basis independently of obstruction distance. Smooth the rendered and published heading; remove movement-driven camera yaw. Preserve distance and blocker code and pointer cancellation.
- [x] Run focused engine suites and existing physics/camera tests; obtain independent review and commit.

## Task 2 — Live village minimap

**Files:** `src/engine/player/pose.ts` if a reset is needed there, `src/app/screens.tsx`, `src/ui/hud/MiniMap.tsx`, `src/styles/hud.css`, HUD/app-shell tests. Keep the existing minimap lock assertions.

- [x] Write failing tests for equal-scale projection (spawn at centre, −Z up, +X right), known landmark positions, marker position and facing changes, camera-only orbit stability, reopening and reset while away from spawn.
- [x] Pass existing world layout through app composition; sample runtime pose at no more than 10 Hz while the map is shown and skip unchanged snapshots. Ensure world epoch reset shows spawn immediately and never reuses the previous marker. Keep the map toggle and non-colour lock cues.
- [x] Run focused HUD/app tests; obtain independent review and commit.

## Task 3 — Proximity prompt and controls reminder

**Files:** `src/ui/hud/InteractPrompt.tsx`, HUD composition and CSS, `src/game/data/copy.vi.ts`, focused UI tests. Only touch prompt routing if needed to distinguish informational walk-in prompts from actionable keyboard claims.

- [x] Write failing tests for the mounted polite status, visible `E` keycap and Vietnamese action on an actionable door, no keycap on locked or walk-in prompts, and reminder still present after tutorial dismissal. Preserve the existing interaction and panel-ownership tests.
- [x] Implement the contrast, spacing and copy using existing HUD styles. Keep the persistent reminder clear of the minimap, proximity prompt, guide and objective at both acceptance sizes.
- [x] Run focused UI, shell and trigger tests; obtain independent review and commit.

## Task 4 — Integration and manual-playtest checkpoint

- [x] In actual WebGL at **1280×720 and 1920×1080**, use real keyboard and mouse input: move at spawn and after quarter/half-turn orbits; check that W follows view-forward and D follows view-right, and held input does not change camera yaw after the previous auto-align window. Verify drag right/down, pitch bounds, walk/run diagonals, normal/reduced zoom, wall sliding, school obstruction/hidden avatar, and garden arch obstruction with both gate states. Verify locked gate stops movement and unlocked gate is traversable.
- [x] Capture both HUD layouts. Check marker location/facing during walking and turning, no rotation during stationary orbit, map reopening and reset; verify prompt contrast, persistent controls reminder, school E/Enter/Escape, stale E rejection, locked-attempt save identity, Pause during a drag and Settings freeze/focus/reset.
- [x] Seed invariant-valid saves showing seeds, carrot and crayon box counts, badge and painting metadata; verify HUD/bag display, reload/Continue, and an actual settings change surviving reload. Confirm reset cancels cleanly then clears progress on confirmation and returns the world and marker to spawn. Require zero browser console errors.
- [x] Run `npm run verify`, `npm run audit:assets`, applicable Playwright acceptance and `git diff --check`; record actual exit codes, screenshots and limitations. Obtain final integration review.
- [x] Update `docs/PROGRESS.md`, plan checkboxes and the SDD ledger, commit the final checkpoint, verify both tags (`stage-2` still `f17ab85`; new `stage-2-ux` at final HEAD), and stop for manual playtest.
