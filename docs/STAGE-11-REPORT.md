# ECOCRAYON WORLD — Stage 11 report

**Status:** release candidate; automated verification pending final run (see §5).
**Branch/worktree:** `ecocrayon-stage-11` at
`/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`.
**Baseline:** `stage-10` (`983cc56`), published to private GitHub `main` and
checkpoint tags before Stage 11 work began.
**Final human acceptance and real-GPU performance certification remain pending.**

## 1. Completed work

### 11A — Collision and movement

- Engine-owned `WorldModel` (`solid` / `walkable` / `camera` / clearance /
  keep-inside volumes) in `src/engine/collision/`.
- Substepped, iterative `resolveMove` (0.4 radius, 0.10 m substeps, residual
  push-out); derived player Y with 0.30 step-up / 0.50 step-down; no save-schema
  change and durable `positions.*.y` stays 0.
- Descriptor-driven exterior/interior props, five two-riser door stacks, garden
  bed/approach separation, inspector-visible static audit, route BFS and
  interaction clearances; legacy hand-maintained collider lists removed.
- Dev/test-only collision overlay with solids, walkables, camera volumes,
  clearance rings, route waypoints and legend; production bundle assertion.
- Real-keyboard browser contact tests for gate, garden props, factory exterior
  interior, studio/gallery props, wall sliding, routes and step traversal.

### 11B — Camera

- Blockers project the model's camera volumes and camera-flagged solids.
- Three-ray finite-radius obstruction, 0.20 m camera radius + 0.10 m clearance,
  factory keep-inside volume/ceiling, avatar hide under 1.8 m, read-only camera
  position/distance/mode hooks.
- Unit enclosure grid and 360° browser orbit/pitch tests.

### 11C — Geometry

- Closed school gable ends + soffit, aligned roof/attic.
- Opaque factory ceiling with beams/frosted panels; raised exterior wall/roof
  deck to match the 4 m interior; camera ceiling matches visible shell.
- Authored attachment/sign/awning/frame/pipes manifests and exact solids from
  render parts; prop render extents geometry-aware.

### 11D — School

- Sequential single-lesson UI with `Bài 1/3`–`3/3`, progress dots, large carrot
  illustration, audio pronunciation, direct colour-click filling, unlabelled
  silhouettes with accessible names, encouraging feedback and completion stamp.
- Rewards, practice isolation and save semantics preserved.

### 11E — Factory

- Persistent Drei station labels removed; compact 3D active/completed state.
- Left eight-row contextual process rail with current education line, states,
  `aria-current`, and one polite live region; all eight steps preserved.

### 11F — Studio

- Large responsive workspace canvas, 18 rem grouped tool rail, labelled 4×2
  colours with selected check, brush dots/labels, eraser/undo/clear, pinned save
  and close footer, save status and clear confirmation.
- Logical 900×600 sketch model, undo, WebP, duplicate/blank protection and
  practice isolation unchanged.

### 11G — Gallery

- Warm exhibition wall with prominent player frame/ribbon/plaque and smaller
  sample frames; compact form/actions; completion state.
- Completed revisit opens `Tham quan phòng tranh` directly (read-only); no
  gallery practice clone/hang form; other zones keep practice.

### 11H — Visual refinement

Targeted refinements were delivered across the panels, HUD, school/factory
geometry, prop alignment, signs/awnings, materials and contact/lighting
consistency. Remaining aesthetic debt is recorded in `docs/design/VISUAL-DEBT.md`;
subjective character/animation polish and real-GPU performance certification
remain human acceptance items.

## 2. E01–E14 defect matrix

| ID | Defect | Resolution | Evidence |
|---|---|---|---|
| E01 | School open gable/roof holes | Closed gable ends + soffit | `before/E01-school-roof-gable.png`; geometry test/build |
| E02 | School entrance step clipping | Walkable two-riser stacks + traversal | `before/E02-*`, `after/E02-*-1280x720/1920x1080` |
| E03 | Three-column school UI | Sequential illustrated lessons | `before/E03-school-three-columns.png`; `journey-school` E2E |
| E04 | Garden container clipping | Solid bed/can/bench + approach/audit | `before/E04-*`, `after/E04-*` |
| E05 | Factory exterior crate clipping | Descriptor solid + exact render | `before/E05-*`, `after/E05-*` |
| E06 | Factory open roof/sky | Opaque ceiling + exterior roof deck | `before/E06-factory-open-roof.png`; camera/geometry tests |
| E07 | Camera outside factory/void | Blockers, ceiling, keep-inside volume, 3-ray clearance | `before/E07-factory-camera-outside.png`; `camera.spec.ts` 2/2 |
| E08 | Eight persistent labels | Removed; 3D beacons + process rail | `before/E08-factory-labels.png`; factory unit/E2E |
| E09 | Factory wall penetration | Wall solids, interior clamp, door stop | `before/E09-*`, `after/E09-*` |
| E10 | Studio bench clipping | Solid descriptor props | `before/E10-*`, `after/E10-*` |
| E11 | Small studio canvas/flat tools | Large workspace + grouped labelled rail | `before/E11-studio-canvas.png`; studio unit/E2E |
| E12 | Gallery bench clipping | Solid bench/planter/columns | `before/E12-*`, `after/E12-*` |
| E13 | Generic gallery modal | Exhibition wall with prominent player frame | `before/E13-gallery-modal.png`; gallery unit/E2E |
| E14 | Gallery practice contradiction | Visitor mode `Tham quan phòng tranh` | `before/E14-gallery-practice.png`; gallery/revisit tests |

Before images are the supplied human screenshots (plus review-scaled crops where
present); after images for E02/E04/E05/E09/E10/E12 are committed at 1280×720 and
1920×1080. The same-pose recapture waiver is recorded in
`docs/design/evidence/stage11/README.md`.

## 3. Root causes and architectural decisions

- Root causes and confirmed/hypothesis split: `docs/superpowers/plans/2026-12-14-ecocrayon-stage-11-root-cause-analysis.md`.
- Design and approved amendments: `docs/superpowers/specs/2026-12-14-ecocrayon-stage-11-design.md`.
- Key decisions: model-derived collision/camera, derived Y with no save changes,
  direct colour click, gallery visitor mode, no new dependencies/assets/fonts.

## 4. Git checkpoints

- Stage 10 backup: remote `main` / `ecocrayon-stage-10` / `stage-10` = `983cc56`.
- Stage 11 docs: `06e8b05`.
- 11A foundation + fixes: `9db8e51`..`7c5fa00`; 11A.4/5 `1e46aa0`..`58b9429`;
  11A.6 `5f26596`/`7690fc3`/`452cf82`/`4950136`.
- 11B: `02c403a`.
- 11C: `175067f`.
- 11D: `15025d0`.
- 11E: `d6c1aac`.
- 11F: `3eaccf1`.
- 11G: `8666903`.

## 5. Verification

- Unit/component: 74 files / 847 tests passed
  (`NODE_OPTIONS=--no-experimental-webstorage npm test`).
- `npm run verify` (typecheck, lint, coverage, production build): passed;
  coverage 99.09% statements, 96.82% branches, 100% functions, 99.86% lines;
  build JS 381.83 kB gzip, CSS 9.40 kB gzip.
- Collision/steps E2E: 14/14 passed (6.2 min).
- Full journey/garden/factory E2E: 7/7 passed (12.9 min) before UI-only stages.
- Camera E2E: 2/2 passed (1.9 min).
- School journey E2E: 1/1 passed (21.9 s).
- Asset audit: 0 errors (before UI/geometry-only changes; rerun at final gate).
- Full 44-test browser project and production project are run at the final gate
  (see the final gate section below when complete).
- Software-rendered FPS/draw-call figures are **not** real-GPU certification.

## 6. Known limitations / remaining debt

- Node 26 on this host requires `NODE_OPTIONS=--no-experimental-webstorage` for
  jsdom/localStorage tests; Node 22 CI behaviour is unchanged.
- Software-GL hosts need longer wall-clock ceilings for E2E (collision 300 s,
  factory 420 s, full journey 1200 s); assertions are unchanged.
- Trace capture is disabled for collision/steps/camera specs because artifact
  teardown races software-GL context close; screenshots and frame-recorder
  evidence are retained.
- Reference-machine frame-time/FPS/heap certification is not performed; draw
  calls/triangles remain recorded by the benchmark script.
- Real screen-reader speech, subjective child feel and final human aesthetic
  approval are explicitly pending.
- Character/animation polish and deeper material/lighting art refinement remain
  the main visual debt after Stage 11H targeted fixes.
- Factory interior/storage visual intersections were reduced; residual cosmetic
  items are recorded in `VISUAL-DEBT.md`.

## 7. How to run

```bash
npm ci
npm run dev
npm run build
npm run preview
NODE_OPTIONS=--no-experimental-webstorage npm run verify
npx playwright test
npm run audit:assets
npm run check:bundle
```

GitHub: https://github.com/BaoQuyDinhTan/ecocrayon-world (private). Stage 11 is
published on `ecocrayon-stage-11`; final tag/PR are created only after the
complete gate is green. Do not merge into `main`.
