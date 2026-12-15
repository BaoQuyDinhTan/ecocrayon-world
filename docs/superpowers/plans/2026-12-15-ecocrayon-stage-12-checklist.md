# ECOCRAYON WORLD — Stage 12 implementation checklist

Baseline: `b41e667` on `ecocrayon-stage-11`; design:
`docs/superpowers/specs/2026-12-15-ecocrayon-stage-12-design.md`.
Update this file after every WP; narrative recovery notes go in
`docs/PROGRESS.md`.

## WP0 — Baseline recovery and evidence

- [ ] Confirm worktree/branch/HEAD, preserve existing tags and unrelated files.
- [ ] Copy all eight human playtest screenshots into `docs/design/evidence/stage12/before/human/`.
- [ ] Save approved design + checklist before production edits.
- [ ] Capture reproducible baseline renders, bundle, perf and test baseline.
- [ ] Create/extend Stage 12 evidence script and write baseline index.

## WP1 — Geometry and Factory corner correction

- [ ] Regression test covers pilaster vs base-band coplanar overlap (RED→GREEN).
- [ ] Rebuild factory corner trim as non-overlapping stack with real relief.
- [ ] Audit opposite corner, doors/windows/barrels/frames/roof; tests pass.
- [ ] Capture corner close-up, opposite corner and 6-angle orbit both sizes.
- [ ] Confirm School roof/step/collision tests unchanged.

## WP2 — Rendering, lighting, sky and atmosphere

- [ ] Add scene-specific village/factory environment and calibrated tone mapping.
- [ ] Add lightweight gradient sky dome, sun motif and instanced clouds.
- [ ] Rework fog/horizon/distant colors; no gray haze; preserve depth.
- [ ] Calibrate exterior sun/fill/bounce and Factory lighting separately.
- [ ] Capture matched plaza/five-zone before/after; inspect highlights/shadows.

## WP3 — Character overhaul and animation

- [ ] Build sculpted BufferGeometry helpers and Mầm Xanh prototype.
- [ ] Render prototype under Stage 12 light: all angles, close-ups, gameplay
      distance, idle/walk/run/turn, joints, hat/hair; refine until convincing.
- [ ] Only after prototype gate, build Mây Xanh and Mặt Trời with distinct
      hair/silhouette/outfit.
- [ ] Refine motion, turning, reduced motion; preserve anchors/collision.
- [ ] Redraw AvatarBadge portraits to match; update generated.player descriptor.
- [ ] Capture three-avatar contact sheets and movement sequences both sizes.

## WP4 — Signboards and Vietnamese typography

- [ ] Acquire/vendor official OFL Nunito Vietnamese WOFF2 + license + registry.
- [ ] Pure ink-bounds sign layout/fitting with test coverage (RED→GREEN).
- [ ] Font readiness/redraw, aspect/resolution, cached textures, clean mounts.
- [ ] Audit all landmark signs; capture close-up/normal cold/reload/production.
- [ ] Run credits, asset audit, bundle check.

## WP5 — Studio confirmation dialog

- [ ] Tests define alertdialog, safe default focus, trap, Escape, restore,
      inert/disabled background, cancel/confirm semantics (RED→GREEN).
- [ ] Implement centered overlay with child-friendly copy/actions; no layout shift.
- [ ] E2E both sizes/intermediate/zoom, no scroll, drawing blocked, state preserved.
- [ ] Capture before/open/cancel/confirm evidence.

## WP6 — Mouse-look and pointer-lock lifecycle

- [ ] Tests cover free-look default, missing/stored preference migration.
- [ ] Tests cover capture state machine, entry intent, invalidation/restore,
      unsupported/failure, Escape-no-recapture, drag fallback (RED→GREEN).
- [ ] Implement default, ephemeral entry intent, prompt/copy, tutorial/panel
      lifecycle and blur/visibility releases without camera rewrite.
- [ ] Real-browser E2E lifecycle; headed manual check/limitations recorded.
- [ ] Capture Settings/controls evidence; Factory camera tests pass.

## WP7 — Storybook environment and HUD cohesion

- [ ] Vertex-colored meadow, richer path edges/flowers, rounded instanced canopies.
- [ ] Landmark identity accents through palette/trim without footprint changes.
- [ ] Factory interior warmth/readability calibrated with new palette.
- [ ] HUD hierarchy/chrome cohesion; keep Notebook tokens, flows, accessibility.
- [ ] Compare ordinary gameplay; refine weak areas; no new gameplay/decor clutter.

## WP8 — Final integrated review, verification and handoff

- [ ] One independent integrated review; resolve Critical/Important findings.
- [ ] Final source verification: `npm run verify`, full Playwright, asset audit,
      bundle check, benchmark, diff check, console/runtime warning review.
- [ ] Evidence index/contact sheets + performance comparison (renderer limits).
- [ ] `STAGE-12-REPORT.md`, PROGRESS, MANUAL-ACCEPTANCE, VISUAL-DEBT,
      ART-DIRECTION/DESIGN-SYSTEM/perf/assets docs updated.
- [ ] Human aesthetic acceptance + real-GPU performance explicitly pending.
- [ ] Verified local commits; preserve `stage-11`; `stage-12-rc1` after gates.
- [ ] Read-only check of GitHub Actions before any push; no Actions triggered.

## Rulings log

- WP0 Ruling: Work remains in the existing `ecocrayon-stage-11` worktree on
  branch `ecocrayon-stage-11` at baseline `b41e667`; no new worktree/branch —
  the approved brief and plan explicitly target this worktree. Cost if wrong:
  commits continue the existing Draft PR branch instead of a separate Stage 12
  branch.
