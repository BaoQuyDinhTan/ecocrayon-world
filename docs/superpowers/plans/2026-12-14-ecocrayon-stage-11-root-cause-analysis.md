# ECOCRAYON WORLD — Stage 11 root-cause analysis

**Status:** proposal for human approval. No production code has been changed.
**Date:** 2026-12-14
**Baseline:** `stage-10` tag (`983cc56`) in
`/home/asamai/.local/share/opencode/worktree/stage-10/ecocrayon-stage-10`.
**Human evidence:** 14 screenshots supplied from
`/home/asamai/Downloads/ChatGPT Image Dec 14, 2026, *.png`, mapped below.

This document separates **confirmed findings** (reproduced by source inspection
and visible in the supplied evidence) from **hypotheses** that must be measured
before they are fixed. The Stage 11 plan owns the hypotheses.

---

## 1. Method

1. Recovered the Stage 10 checkout, tag, verification report and ignored ledger.
   The Stage 10 worktree is clean; `stage-10` is at `983cc56`. Existing worktrees
   and tags were read, not changed.
2. Read the approved v0.4 design, master plan, correction report, Stage 8–10
   plans, `AGENTS.md`, `PROGRESS.md`, `OVERNIGHT-REPORT.md`,
   `MANUAL-ACCEPTANCE.md`, art direction, design system and visual-debt register.
3. Traced every visible symptom to its rendering, collision, camera or UI path.
4. Compared the current automated coverage with the reported symptoms to explain
   why the suite passed a build that a human rejects.
5. Recorded which fixes are architectural and which are isolated presentation.

The screenshots are treated as acceptance evidence, not as proof of exact
coordinates. Runtime instrumentation in Stage 11A/11B will capture the exact
positions and camera poses for the before/after evidence set.

### 1.1 Baseline recovery

| Item | Recovered state |
|---|---|
| Stage 10 worktree | `/home/asamai/.local/share/opencode/worktree/stage-10/ecocrayon-stage-10`, clean (`git status --short` = 0 lines) |
| Stage 10 commit/tag | `983cc56`; `stage-10` points to the same commit |
| Stage 10 branch | `ecocrayon-stage-10` at `983cc56`; not merged into local `master` (`adc3fb3`, Stage 1 integration) |
| Existing branches/worktrees | All Stage 1–10 worktrees and tags read and preserved; no branch, tag or worktree was changed |
| Stage 10 unit/component gate | 757 tests / 66 files; 99.12% statements / 97.5% branches / 100% functions / 99.82% lines; typecheck, lint, production build pass (`OVERNIGHT-REPORT.md` §3) |
| Stage 10 E2E | 29/29 passed in 22.4 min (28 hooks, 1 production) |
| Asset/bundle | Asset audit 0 errors; 377.0 kB gzip total; no GLB |
| Performance caveat | 96 village / 86 factory draw calls, 8.7/9.9 software-GL FPS; not reference-machine certification |
| Human acceptance | Stage 10 tagged but manual aesthetic sign-off was explicitly still required; the 14 Stage 11 screenshots are that human pass |

The current chat session was opened in an older Stage 3 worktree. This analysis
therefore read the Stage 10 worktree directly and did not modify the Stage 3
checkout or any worktree.

---

## 2. Evidence map

| # | File (Downloads) | Observation | Primary subsystem |
|---|---|---|---|
| E01 | `09_32_48 AM.png` | School front gable is open; roof planes float; sky/attic and bell tower show through the missing gable. | Geometry |
| E02 | `09_33_00 AM.png` | Player stands in the entrance step; step is visual only and the avatar has no vertical traversal. | Collision / geometry |
| E03 | `09_33_05 AM.png` | All three lessons are shown at once in three dense columns; text and controls are small and the progress wording is ambiguous. | School UI |
| E04 | `09_33_09 AM.png` | Player intersects a blue garden container/watering can; nearby beds and bench have no collision. | Collision |
| E05 | `09_33_13 AM.png` | Player's torso/legs pass through a brown crate beside the factory door. | Collision |
| E06 | `09_33_17 AM.png` | Factory interior has no ceiling; sky is visible over the walls and beams hang in open space. | Geometry |
| E07 | `09_33_21 AM.png` | Camera is outside the factory looking at the exterior wall; station labels are visible through the wall and the avatar is partly clipped. | Camera / geometry |
| E08 | `09_33_25 AM.png` | Eight persistent station labels float over the machines, overlap the process and obscure the animations. | Factory UI |
| E09 | `09_33_29 AM.png` | Player is embedded in the factory wall; the green wall band cuts through the avatar. | Collision / bounds |
| E10 | `09_33_32 AM.png` | Player stands inside/on the studio paint bench and planter props; no prop collision. | Collision |
| E11 | `09_33_36 AM.png` | Studio canvas is small (about 570 × 350 in a 992 × 744 panel), tools are one undifferentiated row, brushes are bare numbers and colour names are not visible. | Studio UI |
| E12 | `09_33_40 AM.png` | Player intersects a bench in front of the gallery; the gallery exterior reads as a large blank wall. | Collision / geometry |
| E13 | `09_33_43 AM.png` | Gallery is a generic paper modal: three equal frames, duplicated “Tranh của em”, large empty lower area, no exhibition-wall intent. | Gallery UI |
| E14 | `09_33_46 AM.png` | Completed gallery offers “Luyện tập — không treo”, then shows “Đã treo tranh!”, “Xem giấy chứng nhận” and “Thoát luyện tập” together. | Gallery semantics |

---

## 3. Confirmed root causes

### RC-01 — Collision authority is a hand-maintained 2D footprint list, not a world model

**Symptoms:** E02, E04, E05, E09, E10, E12 (and the rocks/bushes in the village).

**Evidence:** `src/engine/worldLayout.ts` exports `VILLAGE_COLLIDERS` containing
only four hero footprints, garden fence/pillars and tree trunks. The factory
collider list contains only eight station stands. Every bench, planter, crate,
barrel, bed, watering can, step, trellis, door column and large rock is absent.
`src/engine/village/decor.ts` explicitly calls bushes, stones, flowers and grass
“non-solid set dressing”. The player therefore walks through anything that was
not manually added to those two lists.

**Root cause:** there is no classification layer that says which rendered object
is solid, walkable or decorative, and no single source that both the renderer and
collision consume. The current system is a list of exceptions, so every new prop
is a new opportunity to forget a collider. Adding colliders only to the
screenshot objects would repeat the same failure.

**Classification:** confirmed architectural defect.

**Owner:** 11A (model/taxonomy, prop manifest, audit), 11C (visual alignment).

### RC-02 — There is no vertical dimension in movement

**Symptoms:** E02; players can stand inside/through steps and raised props.

**Evidence:** spec §6 says “Ground: flat, y = 0”. `PlayerState.position.y` is
carried from the saved position and never changed by `stepPlayer`.
`resolveMove` returns only x/z. Door steps are rendered at y = 0.08 with a
0.16 m top (`DoorZ`/`DoorX` in `buildings/shared.tsx`); the player stays at y = 0.
The factory threshold, school plinth and all door steps are visual only.

**Root cause:** movement has no walkable-surface concept and no step-up/step-down
rule. This is not a missing collider; it is a missing movement capability.

**Classification:** confirmed architectural defect.

**Owner:** 11A (surface traversal), 11C (step geometry).

### RC-03 — Factory locomotion uses a bounds clamp at the wall centreline

**Symptoms:** E09.

**Evidence:** `FACTORY_BOUNDS` is `x ∈ [-7, 7]`, `z ∈ [-5, 5]`.
`resolveMove` clamps the player centre to those values. The rendered wall slab is
0.3 m thick and centred on the same bounds, so its interior face is at ±6.85 /
±4.85. A player centre at x = 7 is 0.55 m past the interior face; the avatar’s
0.4 m radius visibly enters the wall. The wall is not in `FACTORY_COLLIDERS`.
There is also no doorway/wall collider, so the only barrier is the clamp.

**Root cause:** the room’s visual shell and its collision authority are different
representations, and the clamp is applied to the body centre rather than to the
body radius against wall faces.

**Classification:** confirmed defect.

**Owner:** 11A (factory wall/prop solids), 11C (wall alignment).

### RC-04 — The collision solver is only proven for simple, disjoint colliders

**Symptoms:** reported corner tunnelling/clipping while walking, sprinting or
moving diagonally; the current screenshots show props with no colliders, so the
solver’s own corner behaviour is an additional risk.

**Evidence:** `resolveMove` resolves X then Z, then repeats X/Z once, using the
nearest side of each collider. `PROGRESS.md` already records that sequential
push-out is not a multi-collider fixpoint and that layout must keep colliders
disjoint on any single axis. The tests cover one box, one circle, a single
corner and bounds; they do not cover thin walls, overlapping props, two-collider
corners, sprint-speed diagonals, or repeated high-speed contact. Adding many
props will create overlapping and adjacent colliders, which the current comment
explicitly forbids.

**Root cause:** the solver contract depends on a layout invariant that the new
world model cannot guarantee. The fix must make the solver robust rather than
freeze the world into disjoint boxes.

**Classification:** confirmed architectural risk; exact failing coordinates are
a hypothesis until measured in 11A.

**Owner:** 11A.

### RC-05 — Camera obstruction blockers are incomplete and do not enclose the factory

**Symptoms:** E06, E07, E08 (text through wall).

**Evidence:** `FACTORY_CAMERA_BLOCKERS` contains four wall slabs (height 4) and
eight station stands. There is no floor, ceiling, door frame, storage prop,
beam or roof blocker. Camera pitch may reach 55°. With a 3.5 m arm from a 1.4 m
pivot, the camera can rise to about 4.27 m — above the 4 m wall — so the ray
misses the wall and the camera leaves the room. The scene renders sky because
there is no ceiling. The Drei `Html` station labels are DOM overlays, not
occluded by 3D geometry, so they remain visible through the wall.

**Root cause:** camera collision is an incomplete, hand-built box list; it is not
derived from the same world model as the visible shell, and the interior has no
ceiling/camera volume. Text-in-3D was chosen for persistent labels without an
occlusion strategy.

**Classification:** confirmed architectural defect.

**Owner:** 11B (blockers/volume), 11C (ceiling), 11E (labels).

### RC-06 — The camera has no thickness or near-plane clearance

**Symptoms:** E07 (partial player clipping); reported model clipping at close
range.

**Evidence:** `CameraRig` casts one infinitesimal ray from the pivot to the
desired point. The ladder leaves a 0.3 m skin for the third rung, but there is no
camera radius, no check against the camera near plane, and no secondary ray for
corners. The avatar remains visible at the close rung (0.9–1.5 m) and at the
minimum 1.2 m wheel distance; the head/hat can intersect the near plane or the
camera at those distances. `VD-09` records a one-frame hide lag, and `VD-19`
records the doorway close arm.

**Root cause:** a point camera is treated as safe if its centre ray does not hit
a blocker; a real camera has a frustum/near plane and the avatar has volume.

**Classification:** confirmed architecture gap; exact clipping frames are a
hypothesis to capture with instrumentation.

**Owner:** 11B.

### RC-07 — Factory interior geometry and exterior shell disagree

**Symptoms:** E06, E07.

**Evidence:** `FactoryRoom` renders four walls 4 m high with no ceiling.
`Factory.tsx` (the village exterior) renders walls about 3.1 m high with a
perimeter roof trim at y ≈ 3.34–3.6 and vents, but no solid roof/ceiling. The
interior is therefore taller than the exterior and open to the sky; the camera
can rise through/over the wall assembly.

**Root cause:** the exterior landmark and the interior room were authored as
independent scenes, with no shared section/elevation data. This is why the
“incomplete roof” and the “camera outside” are coupled.

**Classification:** confirmed defect.

**Owner:** 11C (shell/ceiling), 11B (blocker).

### RC-08 — School roof has no gable ends or closed eaves

**Symptoms:** E01.

**Evidence:** `School.tsx` renders two rotated roof-plane boxes and a ridge, but
no triangular gable wall at either end and no soffit. The wall top is y ≈ 3.05;
the roof lower edge is y ≈ 2.95 at z ≈ 2.685, overhanging the wall. The open
triangular attic exposes the bell tower and sky. The roof planes are visually
floating boxes rather than a closed roof.

**Root cause:** roof massing was built as decorative planes; the gable/soffit
enclosure was never authored.

**Classification:** confirmed defect.

**Owner:** 11C.

### RC-09 — School interface is a three-column overview, not a sequential lesson

**Symptoms:** E03.

**Evidence:** `SchoolPanel` maps all `LESSONS` at once. `polish.css` makes
`.school-body` a three-column grid and each `.lesson-card` a dense column. The
colour lesson uses a lift/drop instruction (“Nhấn Enter để nhấc…”), the shape
lesson displays the vegetable names, and the progress line says “Bài đã học”
while every card also says “Đã học xong”. The design target is one lesson at a
time, progress 1/3–3/3, large illustrations and generous controls.

**Root cause:** Stage 9 optimized the existing functional three-card panel for
fit rather than redesigning the learning interaction; the approved child-facing
goal (single short lesson) was not represented in the component architecture.

**Classification:** confirmed UX defect.

**Owner:** 11D.

### RC-10 — Factory uses eight persistent world-space DOM labels

**Symptoms:** E08 (and E07 text through walls).

**Evidence:** `Station.tsx` renders a Drei `<Html>` label for every station while
the factory is active. The label combines the station name and “Chưa tới bước
này”/“Đang làm”. There is no visibility/occlusion test, no single-current rule
and no compact completed state. The HUD already has eight progress dots and an
education line, so the labels duplicate information. `polish.css` hides the two
outermost labels below 2000 px, which is a viewport workaround, not a solution.

**Root cause:** labels were used as a presentation layer for every station
instead of a contextual current-step UI plus compact 3D state indicators.

**Classification:** confirmed UX defect.

**Owner:** 11E.

### RC-11 — Studio canvas is constrained by viewport height and the toolbar is one flat row

**Symptoms:** E11.

**Evidence:** `.studio-canvas { width: min(100%, 58vh) }` in `polish.css`; at
1280×720, 58vh ≈ 418 px wide, while the logical canvas is 900×600. The toolbar
is a single wrapping flex row of eight swatches, three numeric brushes and four
text actions. Colour swatches have accessible names but no visible labels;
brush sizes are “6/14/26”; selected/eraser state is a thin border/inset. The
panel leaves the canvas small and the tools visually undifferentiated.

**Root cause:** responsive fit was solved by shrinking the canvas rather than
reserving a workspace; tools have no group structure or visual vocabulary.

**Classification:** confirmed UX defect.

**Owner:** 11F.

### RC-12 — Gallery is a generic modal and its practice semantics are contradictory

**Symptoms:** E12, E13, E14.

**Evidence:** `GalleryPanel` renders a paper card with three equal frames and a
form. The player painting is only 1.35× the side frames and carries both a
“Tranh của em” caption and a title; the samples have “Tranh mẫu”. The lower half
of the panel is empty. When the gallery is completed, `ZoneTrigger` offers
practice; `PracticeChoice` says “Luyện tập”; the gallery header becomes
“Luyện tập”; the hang button becomes disabled “Luyện tập — không treo”; the
status simultaneously says “Đã treo tranh!”, and the certificate/exit actions
are shown. This is not a visitor experience.

**Root cause:** the gallery was built as a functional form, and the generic
practice system was applied to a zone that has no replayable gameplay after
completion. The original brief asks for a personal exhibition and viewing of
sample works, not a practice clone.

**Classification:** confirmed UX/semantics defect.

**Owner:** 11G (presentation and visit semantics), with 11C for the exterior
bench/wall.

### RC-13 — The automated suite never asserted the physical or visual contract

**Symptoms:** all Stage 10 gates passed while a human rejects the build.

**Evidence:**

- `resolve.test.ts` tests one box/circle/corner; no props, no vertical surface,
  no sprint/diagonal corner matrix.
- `factoryColliders.test.ts` asserts station colliders and that camera blockers
  number 12; it does not assert that the blockers enclose the room, include a
  ceiling, or stop a 55° ray.
- `CameraRig` has no enclosure test; `cameraBlockers.test.ts` checks selected
  garden rays.
- `tests/e2e/helpers/walk.ts` steers with a read-only hook, but the journey only
  asserts reaching targets and state. It never asserts “the player cannot enter
  the bench/crate/wall”, “the camera is inside the room”, or “this pixel/pose
  looks right”.
- The full-journey test uses the hook position, not a collision-distance oracle.
- No screenshot acceptance suite; Stage 9/10 images were reviewed manually and
  accepted as presentation debt. `VISUAL-DEBT.md` already records camera and
  framing items as accepted for MVP.

**Root cause:** coverage measured pure functions and flow completion, not the
world contract (solid alignment, traversal, enclosure, occlusion) or the
child-facing composition. A green suite is necessary but not sufficient.

**Classification:** confirmed test-strategy gap.

**Owner:** every Stage 11 task; the new test strategy is in the design and plan.

---

## 4. Hypotheses to validate before fixing

These are plausible from the code but need runtime evidence. Stage 11A/11B must
instrument them before choosing a final parameter.

| ID | Hypothesis | How to validate | If confirmed |
|---|---|---|---|
| H01 | Sprint/diagonal contact can tunnel through thin fences/posts or squeeze through two adjacent colliders. | Harness grid sweeps at 6 u/s, 45° into each fence/post/corner; sample every frame; assert distance ≥ radius. | Substep + iterative push-out in 11A. |
| H02 | The avatar’s visual volume overlaps wall-mounted flower boxes/awnings at the current wall standoff. | Compare player capsule (0.4 m) with prop protrusions at each door; screenshots. | Classify/offset props or add solids; 11A/11C. |
| H03 | Camera/player clipping occurs at the 1.2 m minimum and at the close rung, not only at the factory. | 360° screenshots at min/mid/max distance for all zones; near-plane readout. | Camera radius + avatar hide/fade in 11B. |
| H04 | Rung transitions can jitter when hit distance crosses 0.9/1.5/0.4. | Synthetic hit oscillation and E2E corner walk; sample distance. | Hysteresis/damping in 11B. |
| H05 | New prop/collider entries can block an existing interaction anchor or route. | BFS clearance route test + real keyboard E2E. | Adjust prop placement/anchors; never weaken routes. |
| H06 | New step surfaces change the camera pivot/spawn enough to regress the factory doorway. | Compare camera poses at spawn before/after; screenshots. | Keep spawn, clamp camera; or propose spawn amendment. |
| H07 | Shadow acne/z-fighting appears on merged low-poly surfaces at the new angles. | Both-size captures; shadow-bias sweep. | Lighting/material fixes in 11H. |
| H08 | Gallery exterior bench/planter/columns are the only visual clip points; the large frame is intentional. | Walk-around capture. | Collider + composition fix in 11C/11G. |

---

## 5. Rejected shortcuts

- **Add colliders only to the objects in the screenshots.** Rejected: RC-01 is a
  classification/authority failure. The Stage 11 audit must cover every zone and
  every prop group.
- **Make all props solid.** Rejected: flowers/grass/small decorative marks must
  remain walk-through; a flower bed edge or a flat stone can be decorative.
  Classification and audits decide.
- **Raise the camera pitch limit only.** Rejected: the factory has no ceiling and
  no camera volume; pitch limiting would hide, not fix, the missing shell.
- **Keep eight labels and make them smaller.** Rejected: the labels still
  obscure machines and remain visible through walls. Contextual HUD + compact 3D
  state is the design.
- **Shrink lesson text further.** Rejected: the problem is simultaneous lessons
  and ambiguous interaction, not font size alone.
- **Give the gallery a new skin without fixing practice semantics.** Rejected:
  E14 is a semantic contradiction; the visitor model must be defined first.
- **Weaken the E2E suite or seed around new colliders.** Rejected: Stage 11 adds
  physical assertions; it does not remove or loosen existing ones.

---

## 6. Defect-to-stage map

| Stage | Root causes addressed |
|---|---|
| 11A | RC-01, RC-02, RC-03, RC-04; H01, H02, H05, H06 |
| 11B | RC-05, RC-06; H03, H04, H06 |
| 11C | RC-07, RC-08; H02, H07, H08 |
| 11D | RC-09 |
| 11E | RC-08 labels/RC-10 |
| 11F | RC-11 |
| 11G | RC-12, H08 |
| 11H | Residual visual findings from all evidence; character, materials, lighting, shadows, vegetation, signage, HUD hierarchy, typography, icons, panel treatments |
| Gate | RC-13; new physical, camera, visual, keyboard and regression evidence |

---

## 7. What “fixed” means for Stage 11

A defect is fixed only when all of the following are true:

1. The source path is corrected (world model, solver, camera volume, geometry or
   component architecture), not just the visible instance.
2. A regression test fails before the fix and passes after it.
3. A real keyboard-driven browser route reaches the area without hook mutation,
   and the player/camera never enters a solid or leaves a valid camera volume.
4. Before/after screenshots at 1280×720 and 1920×1080 show the reported defect
   is gone and the surrounding composition still works.
5. The existing reward, save, practice-isolation, accessibility, asset and
   performance gates remain green.
