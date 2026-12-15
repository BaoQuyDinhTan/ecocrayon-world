# ECOCRAYON WORLD — Stage 12 implementation checklist

Baseline: `b41e667` on `ecocrayon-stage-11`; design:
`docs/superpowers/specs/2026-12-15-ecocrayon-stage-12-design.md`.
Update this file after every WP; narrative recovery notes go in
`docs/PROGRESS.md`.

## WP0 — Baseline recovery and evidence

- [x] Confirm worktree/branch/HEAD, preserve existing tags and unrelated files.
- [x] Copy all eight human playtest screenshots into `docs/design/evidence/stage12/before/human/`.
- [x] Save approved design + checklist before production edits.
- [x] Capture reproducible baseline renders, bundle, perf and test baseline (baseline stills copied from the b41e667 production evidence set; counts recorded in PROGRESS).
- [x] Create/extend Stage 12 evidence script and write baseline index (`scripts/stage12-evidence.mjs`, controls/corner/motion/final scripts, `docs/design/evidence/stage12/README.md`).

## WP1 — Geometry and Factory corner correction

- [x] Regression test covers pilaster vs base-band coplanar overlap (RED→GREEN).
- [x] Rebuild factory corner trim as non-overlapping stack with real relief.
- [x] Audit opposite corner, doors/windows/barrels/frames/roof; tests pass.
- [x] Capture corner close-up, opposite corner and 6-angle orbit both sizes (pre-LOD orbit plus final-build unobstructed reported-corner views).
- [x] Confirm School roof/step/collision tests unchanged.

## WP2 — Rendering, lighting, sky and atmosphere

- [x] Add scene-specific village/factory environment and calibrated tone mapping.
- [x] Add lightweight gradient sky dome, sun motif and instanced clouds.
- [x] Rework fog/horizon/distant colors; no gray haze; preserve depth.
- [x] Calibrate exterior sun/fill/bounce and Factory lighting separately.
- [x] Capture matched plaza/five-zone before/after; inspect highlights/shadows (historical after set plus final-build refresh in `after/final/`).

## WP3 — Character overhaul and animation

- [x] Build sculpted BufferGeometry helpers and Mầm Xanh prototype.
- [x] Render prototype under Stage 12 light: all angles, close-ups, gameplay
      distance, idle/walk/run/turn, joints, hat/hair; refine until convincing.
- [x] Only after prototype gate, build Mây Xanh and Mặt Trời with distinct
      hair/silhouette/outfit.
- [x] Refine motion, turning, reduced motion; preserve anchors/collision; final-build motion strips refreshed (`stage12-motion-evidence.mjs`).
- [x] Redraw AvatarBadge portraits to match; update generated.player descriptor.
- [x] Capture three-avatar contact sheets and movement sequences; final-build gameplay/close stills at both sizes and refreshed 1280 motion strips (LOD/shadow optimization after first evidence capture is documented).

## WP4 — Signboards and Vietnamese typography

- [x] Acquire/vendor official OFL Nunito Vietnamese WOFF2 + license + registry.
- [x] Pure ink-bounds sign layout/fitting with test coverage (RED→GREEN).
- [x] Font readiness/redraw, aspect/resolution, cached textures, clean mounts.
- [x] Audit all landmark signs; capture close-up/normal cold/reload/production (all five close 1280, representative 1920 and normal views; final-build refresh for all five close-ups).
- [x] Run credits, asset audit, bundle check.

## WP5 — Studio confirmation dialog

- [x] Tests define alertdialog, safe default focus, trap, Escape, restore,
      inert/disabled background, cancel/confirm semantics (RED→GREEN).
- [x] Implement centered overlay with child-friendly copy/actions; no layout shift.
- [x] E2E both sizes/intermediate/zoom, no scroll, drawing blocked, state preserved.
- [x] Capture before/open/cancel/confirm evidence plus final-build confirmation dialog at both sizes.

## WP6 — Mouse-look and pointer-lock lifecycle

- [x] Tests cover free-look default, missing/stored preference migration.
- [x] Tests cover capture state machine, entry intent, invalidation/restore,
      unsupported/failure, Escape-no-recapture, drag fallback (RED→GREEN).
- [x] Implement default, ephemeral entry intent, prompt/copy, tutorial/panel
      lifecycle and blur/visibility releases without camera rewrite.
- [x] Real-browser E2E lifecycle (4/4 `look-controls.spec.ts`, production log real pointer lock on Continue/Escape/Settings); headed-browser hardware validation remains in the human checklist and is documented as a limitation.
- [x] Capture final-build Settings/controls evidence; Factory camera tests pass (2/2).

## WP7 — Storybook environment and HUD cohesion

- [x] Vertex-colored meadow, richer path edges/flowers, rounded instanced canopies.
- [x] Landmark identity accents through palette/trim without footprint changes.
- [x] Factory interior warmth/readability calibrated with new palette.
- [x] HUD hierarchy/chrome cohesion; keep Notebook tokens, flows, accessibility.
- [x] Compare ordinary gameplay; refine weak areas; no new gameplay/decor clutter.

## WP8 — Final integrated review, verification and handoff

- [x] One independent integrated review; resolve Critical/Important findings.
- [x] Final source verification: `npm run verify` 82 files/891 tests, coverage 99.1/96.85/100/99.86; full Playwright 53/53 in 9.5 min; asset audit 0 errors; bundle 489.1 kB gzip; benchmark village 97/58,772 & Factory 98/7,474; `git diff --check` clean; evidence/runtime console clean.
- [x] Evidence index/contact sheets + performance comparison; historical pre-LOD vs final-build evidence clearly split.
- [x] `STAGE-12-REPORT.md`, PROGRESS, MANUAL-ACCEPTANCE, VISUAL-DEBT, ART-DIRECTION/DESIGN-SYSTEM, perf report and asset registry/credits updated.
- [x] Human aesthetic acceptance + real-GPU performance explicitly pending.
- [x] Verified local commits; preserve `stage-11`; `stage-12-rc1` created on final tree after gates. Implementation checkpoint `0aed4be` + review-fix/evidence/docs commit.
- [x] Read-only GitHub Actions check confirmed `enabled:false`; push/PR update permitted without triggering CI; no workflows triggered or settings changed.

## Rulings log

- WP0 Ruling: Work remains in the existing `ecocrayon-stage-11` worktree on
  branch `ecocrayon-stage-11` at baseline `b41e667`; no new worktree/branch —
  the approved brief and plan explicitly target this worktree. Cost if wrong:
  commits continue the existing Draft PR branch instead of a separate Stage 12
  branch.
- WP6 Ruling: Entry capture must wait until R3F binds canvas input because
  `<Canvas>` children mount in a separate reconciler root after the DOM
  `WorldScreen` effect. Added a one-shot `onCameraReady` callback; verified in
  production browser build that Continue now acquires pointer lock.
- WP7 Ruling: E2E segment helpers explicitly seed drag camera preference by
  default so legacy mouse-navigation helpers do not silently test free-look;
  new `look-controls.spec.ts` seeds `preserve` to exercise real default and
  pointer-lock behavior.
- Final E2E ruling: the intermittent factory-door step failure was a
  test-harness synchronization bug, not gameplay. `driveToward` read the
  pre-first-frame SPAWN pose before the hydrated saved pose was published and
  treated the later teleport-to-start as movement followed by a stall; fixed by
  waiting for the first published `cameraPosition().y > 0` (cameraDistance is
  legitimately 0 at obstructed doors). A manual preview server on 4173 had also
  been reused by Playwright and was killed before the final full run. Steps
  group passed 8/8 repeats, factory step test 5/5 repeats, final full suite 53/53.
- Review gate: one independent integrated review found no Critical and five
  Important + two Minor findings; all were resolved (budget LOD, StrictMode
  entry capture, saved reduced-motion dialog animation, Studio intermediate/zoom
  coverage plus Escape/scrim focus fixes, truthful handoff/evidence, avatar
  1.7 m envelope/baked tests, sign ink centering).

## Post-RC human-acceptance fix pass (RC2, 2026-12-15)

Scope: resolve human-reported visual blockers after `stage-12-rc1` without
reopening gameplay, save, camera/pointer-lock, signboard, Factory-corner or
Studio-dialog systems; preserve `stage-12-rc1` and `stage-11`.

- [x] Preserve all four newly supplied human reference screenshots under
      `docs/design/evidence/stage12/before/rc2/human/`.
- [x] Capture matched pre-RC2 build evidence under `before/rc2/build/` from the
      preserved `c871110` production dist before RC2 source edits.
- [x] Root-cause visible limb seams/see-through: descending-ring `loftGeometry`
      calls produced inward-facing shells; add signed-volume outward winding
      and regression test for every limb/joint volume.
- [x] Character polish: rounded sleeve/cuff/elbow-to-mitten shapes, tucked shorts
      hems, cleaner rolled sock cuffs, re-centred/tapered boots with palette toe
      caps, shorter leaf temple locks/no behind-ear pods, fewer/larger fused
      cloud curls, continuous sun bob shell; keep rig anchors, envelope,
      collision, motion, outfit identities and triangle budget.
- [x] Live 3D studio-lit avatar setup preview cards via app-composed engine
      slot; keep native radios/focus/check and HUD flat badge; update shell test.
- [x] Tree/architecture uplift: smooth vertex-coloured canopy geometry
      (`canopyGeometry.ts`) for broadleaf/fir/poplar/bush with tests; school/
      studio green shutters, factory blue shutters + sun medallion, garden arch
      plinths/collars/lintel; keep colliders/footprints/signs unchanged.
- [x] HUD cohesion: unified top-right paper panel, quiet chips, lighter
      objective ribbon, compact readable controls, restyled Factory rail;
      preserve all labels/live regions and 56 px interactive HUD targets plus
      unclipped focus outlines.
- [x] Re-capture final RC2 production evidence under `after/rc2/` (32 images/
      14 sessions, 0 console warnings/errors), final motion strips (18 frames,
      0 warnings) and composed before/after contact sheets.
- [x] Budget check after canopy optimization: village 97 calls / 58,680
      triangles, Factory 98 / 7,474; production transfer 492.4 kB gzip; asset
      audit 0 errors; `docs/perf-report.md` regenerated.
- [x] Final RC2 verification gate: `npm run verify` exit 0 — 83 files/894
      tests, coverage 99.1/96.85/100/99.86, build JS 400.67 kB/CSS 13.41 kB
      gzip; targeted Playwright 10/10 chromium-hooks (2.1 min) + 2/2
      production; bundle 492.4 kB gzip; audit 0 errors; diff clean; evidence
      and motion logs 0 warnings/errors.
- [x] Commit RC2 changes, create successor tag `stage-12-rc2` preserving
      `stage-12-rc1` and `stage-11`; read-only Actions check (`enabled:false`)
      before push; branch/tag synced and Draft PR #1 updated without triggering
      workflows.

### RC2 rulings log

- **Loft-winding ruling:** any closed loft must be outward-facing regardless of
  whether authored rings run bottom-to-top (torsos/heads) or top-to-bottom
  (limbs). `loftGeometry` now flips triangle winding from signed volume; the
  prior inward-facing limb shells were the real "see-through/seam" defect, not
  a transparency/material trick. Fix applies centrally so future lofts cannot
  regress; test covers baked limb/elbow/leg/knee positive volume.
- **Preview-composition ruling:** live 3D previews live in `engine/` and are
  injected into `AvatarSetup` via a `renderPreview` slot from `app/screens.tsx`,
  preserving the UI→engine boundary. Canvases are decorative, render only on
  demand, and reuse the same avatar geometry/material; the flat `AvatarBadge`
  stays the HUD portrait and standalone UI fallback.
- **HUD accessibility ruling:** compactness must not reduce approved 56 px
  interactive targets or clip focus rings; the unified top-right panel uses
  56 px action/capture/guide targets and its container does not hide overflow.
- **Budget ruling:** visual liquidity is not allowed to break village ≤60k
  triangles; optimized canopy sphere/lathe profiles (broadleaf 244, pine 192,
  poplar 160, bush 96 triangles) brought the benchmark down from 60,640 to
  58,680 while preserving the final RC2 build evidence.
- **Evidence provenance ruling:** RC1 `after/`, `after/final/` and old motion
  strips remain historical; RC2 final visual acceptance uses `after/rc2/` and
  the live RC2 build. `stage-12-rc2` remains a release candidate, not human
  aesthetic or real-GPU sign-off.
