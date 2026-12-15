# ECOCRAYON WORLD — Stage 11 implementation plan: human acceptance fixes

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development`
> or `executing-plans` to implement this plan task-by-task. Steps use checkbox
> (`- [ ]`) syntax for tracking. Read the accompanying Stage 11 design
> specification first; the plan argues from that spec.

**Goal:** Turn the Stage 10 release candidate into a human-acceptance-ready
children’s demo by fixing the world collision/camera/geometry foundations and
then redesigning the School, Factory, Studio and Gallery experiences.

**Architecture:** Replace the hand-maintained 2D collider lists with one
engine-owned world model (solid, walkable, decorative, overhead, camera-only),
a substepped/iterative solver, derived step traversal, and camera blockers/volume
derived from the same model. Then close the school gable and factory shell, and
rebuild the four weak interfaces around sequential learning, contextual factory
guidance, a generous studio workspace and an exhibition wall with visitor-mode
gallery revisits.

**Tech Stack:** Vite, TypeScript strict, React 19, @react-three/fiber 9,
three ≥0.156, @react-three/drei, Zustand + persist, Canvas 2D, Vitest,
Playwright, Node 20+.

**Spec:**
`/home/asamai/.opencode/plan/stage-11/2026-12-14-ecocrayon-stage-11-design.md`
(after approval, copy to `docs/superpowers/specs/`).  
**Root cause:**
`/home/asamai/.opencode/plan/stage-11/2026-12-14-ecocrayon-stage-11-root-cause-analysis.md`.  
**Human evidence:** the 14 supplied screenshots, mapped E01–E14 in the root-cause
analysis.

---

## Global constraints

- Baseline `stage-10` (`983cc56`); work in an isolated
  `ecocrayon-stage-11` worktree. Never merge to `master` or force-push.
- No `SaveState` change, no migration, no new persisted field. `positions.*.y`
  remains the flat saved ground value; runtime step height is derived.
- No new dependency, physics engine, router, UI kit, animation-state library,
  external font, model, texture or audio file.
- Keep save key `ecocrayon-save`, v1, painting key `ecocrayon-paintings-v1`,
  WebP q0.8, ≤400,000 bytes, max 2 paintings, prune, blank/duplicate protection.
- `advance` is the only quest router; `award` the only reward mutator; panels
  write through `applyActiveEvent`/`applyActive`, never commit a preview.
- All Vietnamese in `src/game/data/copy.vi.ts`; guide lines ≤ 12 words; no
  inline UI Vietnamese. Copy guard must pass.
- Respect `game/` → no engine/three/UI; `ui/` → no engine/three; `engine/` → no
  UI.
- Rewards, badges, certificate, lesson content, eight factory steps, painting
  limits and the 12–15 minute journey are unchanged.
- Practice: school/garden/factory/studio keep clone isolation and byte-identical
  durable state on exit (settings edits excepted). Gallery becomes read-only
  visitor mode on completed revisit; no clone, no writes.
- Every solid visual object has an aligned model entry; every new prop is
  rendered from its descriptor where practical; the audit must cover the whole
  world, not only screenshot objects.
- 1280×720 and 1920×1080 are the required desktop sizes; keyboard operation is
  complete; reduced-motion is preserved.
- Run Context7 before using any library API affected by this plan (R3F
  `useFrame`/raycasting, Zustand persist, Playwright config/projects, Three
  `Raycaster`/`Box3`/`ShapeGeometry`/`ExtrudeGeometry`). Record gaps.
- Run the narrowest test for every task, then the stage gate. Do not weaken,
  delete, skip or loosen a test to make a run pass.

## Review Focus

These are the five uncovered input/failure classes most likely to bite a child
or a reviewer. Each gets an explicit test in the owning task.

1. **Sprint/diagonal contact at a thin fence, prop corner or two colliders** —
   the player should stop or slide, never tunnel, jitter or squeeze through.
   Tested in 11A.2, 11A.4, 11A.6, 11B.3.
2. **Step edges and overhead clearance** — a 0.30 m step should lift the avatar;
   a higher surface should block; walking off should settle; an overhead awning
   should not snag the body. Tested in 11A.3, 11A.4, 11C.1.
3. **Camera at 55°, min distance, corners and the factory ceiling** — the camera
   stays inside the room, below the ceiling, clear of walls/props, and does not
   jitter or clip the avatar. Tested in 11B.1–11B.3.
4. **Keyboard-only redesigned School, Studio and Gallery** — every action is
   reachable, focus is trapped/restored, feedback is announced, and no
   inaccessible control is introduced. Tested in 11D.4, 11F.3, 11G.3.
5. **Gallery visitor mode and practice isolation** — a completed gallery opens
   `Tham quan phòng tranh` directly, performs no durable write, and does not show
   contradictory practice/hang status. Tested in 11G.2–11G.3 and the full suite.

---

## Baseline and worktree preflight

- Current Stage 10 worktree:
  `/home/asamai/.local/share/opencode/worktree/stage-10/ecocrayon-stage-10`
  at `983cc56` (clean).
- Existing worktrees/tags are preserved. Create:
  `/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`
  on branch `ecocrayon-stage-11` from `stage-10`.
- Record the baseline commands/results in `docs/PROGRESS.md` before changing code.

## File map

### New engine

- `src/engine/collision/modelTypes.ts` — `Footprint`, `SolidVolume`,
  `WalkableSurface`, `CameraVolume`, `InteractionClearance`, `WorldModel`.
- `src/engine/collision/worldModels.ts` — `VILLAGE_MODEL`, `FACTORY_MODEL`,
  `modelForScene`.
- `src/engine/collision/surfaces.ts` — `surfaceHeightAt`, step constants.
- `src/engine/collision/CollisionDebug.tsx` — dev/test overlay.
- `src/engine/camera/cameraVolume.ts` — pure volume exit/clamp helpers.
- `src/engine/village/props/ExteriorProp.tsx` — descriptor-driven props.
- `src/engine/village/buildings/Gable.tsx` — school gable/roof closure.
- `src/engine/factory/FactoryCeiling.tsx` — visible ceiling/beams/skylights.
- `src/engine/factory/StationBeacon.tsx` — no-text current/done/upcoming marker.

### Modified engine

- `src/engine/collision/resolve.ts`, `colliders.ts`
- `src/engine/player/stepPlayer.ts`, `Player.tsx`, `pose.ts`
- `src/engine/camera/CameraRig.tsx`, `cameraBlockers.ts`, `clampCamera.ts`,
  `distanceStep.ts`
- `src/engine/worldLayout.ts`, `World.tsx`
- `src/engine/village/Village.tsx`, `buildings/{School,Factory,Studio,Gallery,Garden,shared}.tsx`,
  `decor.ts`, `Scenery.tsx`
- `src/engine/factory/{FactoryRoom,Station,roomColliders}.tsx/.ts`
- `src/engine/Lights.tsx`, `src/engine/player/PlayerModel.tsx`
- `src/app/testHooks.ts`, `src/app/App.tsx`
- `src/app/screens.tsx` (FactoryProgress placement)
- `src/engine/village/ZoneTrigger.tsx` (gallery completed direct-open)
- `src/game/data/copy.vi.ts`, `src/game/data/zones.ts`, `src/game/lessons.ts`
- `src/ui/hud/InteractPrompt.tsx`, `src/ui/hud/FactoryProgress.tsx`
- `src/ui/zones/SchoolPanel.tsx`, `src/ui/zones/school/*`
- `src/ui/zones/studio/*`, `src/ui/zones/StudioPanel.tsx`
- `src/ui/zones/GalleryPanel.tsx`, `src/ui/zones/gallery/*`
- `src/styles/menus.css`, `hud.css`, `gallery.css`, `polish.css`; new
  `src/styles/stage11.css`
- `src/main.tsx` (import stage11.css)
- `playwright.config.ts` (new spec match), `vitest.config.ts` (covered paths)

### Tests

- New: `tests/unit/engine/collisionModel.test.ts`,
  `tests/unit/engine/stepTraversal.test.ts`,
  `tests/unit/engine/cameraVolume.test.ts`,
  `tests/unit/engine/cameraEnclosure.test.ts`,
  `tests/unit/engine/cameraClearance.test.ts`,
  `tests/unit/engine/worldRoutes.test.ts`,
  `tests/unit/game/lessonSequence.test.ts`,
  `tests/unit/ui/schoolPanel.test.tsx`,
  `tests/unit/ui/factoryTracker.test.tsx`,
  `tests/unit/ui/galleryVisit.test.tsx`
- Modify: `tests/unit/engine/resolve.test.ts`,
  `stepPlayer.test.ts`, `factoryColliders.test.ts`,
  `cameraBlockers.test.ts`, `clampCamera.test.ts`, `layout.test.ts`,
  `decor.test.ts`, `tests/unit/ui/factoryProgress.test.tsx`,
  `studioPanel.test.tsx`, `galleryPanel.test.tsx`,
  `tests/unit/app/shell.test.tsx`, existing E2E specs.
- New E2E: `tests/e2e/collision.spec.ts`, `camera.spec.ts`, `steps.spec.ts`,
  `school-redesign.spec.ts`, `factory-hud.spec.ts`,
  `studio-redesign.spec.ts`, `gallery-redesign.spec.ts`,
  `visual-evidence.spec.ts`.
- New tooling: `scripts/stage11-evidence.mjs` (Playwright capture runner for
  before/after at both sizes; seeded segment saves only, no hook mutation).

---

## Stage 11A — Collision and movement overhaul

### Task 11A.1 — World classification model and debug overlay

**Files:**
- Create: `src/engine/collision/modelTypes.ts`,
  `src/engine/collision/worldModels.ts`,
  `src/engine/collision/CollisionDebug.tsx`
- Modify: `src/engine/worldLayout.ts`, `src/engine/factory/roomColliders.ts`,
  `src/engine/World.tsx`, `src/engine/factory/FactoryRoom.tsx`
- Test: `tests/unit/engine/collisionModel.test.ts`

**Interfaces:**
- Produces: `WorldModel`, `SolidVolume`, `WalkableSurface`, `CameraVolume`,
  `VILLAGE_MODEL`, `FACTORY_MODEL`, `modelForScene(sceneId, gardenUnlocked)`.
- Consumes: existing `HERO_FOOTPRINTS`, `GARDEN_*`, `FACTORY_BOUNDS`,
  `FACTORY_STATIONS`.

**Acceptance:** every existing collider/camera blocker is represented in the
model with a stable id/class; no renderer is required to change yet; debug overlay
is visible only under `?collisionDebug=1` in DEV/hooks builds.

- [x] **Step 1: Write the failing model audit test.** Assert:
  - every `SolidVolume.id` is unique;
  - `VILLAGE_MODEL.solids` contains the four walled hero buildings, garden
    fence/pillars and tree trunks, and `FACTORY_MODEL.solids` contains the
    stations/walls after migration;
  - every walkable top is > 0 and ≤ 0.30 m above its base;
  - `FACTORY_MODEL.cameraVolumes` contains a `keep-inside` room volume and a
    ceiling blocker;
  - `modelForScene('village', false).solids` includes the gate bar and
    `modelForScene('village', true)` does not.
- [x] **Step 2: Run** `npm run test -- tests/unit/engine/collisionModel.test.ts -v`.
  Expected: FAIL on missing module/entries.
- [x] **Step 3: Implement the types, models and debug component.** Derive the
  models from the existing constants; keep `VILLAGE_COLLIDERS`/`FACTORY_COLLIDERS`
  as temporary derived exports until downstream tasks migrate. Render
  `<CollisionDebug model={...}/>` from `World` only when
  `import.meta.env.DEV || VITE_TEST_HOOKS === '1'` and `?collisionDebug=1`.
- [x] **Step 4: Run the test; run typecheck/lint.** Expected: PASS.
- [x] **Step 5: Commit** `feat: add stage 11 world collision model`.

### Task 11A.2 — Robust substepped solver

**Files:**
- Modify: `src/engine/collision/resolve.ts`
- Test: `tests/unit/engine/resolve.test.ts`
- Add cases: `tests/unit/engine/resolve.test.ts` (same file)

**Interfaces:**
- Produces: `resolveMove(from, delta, solids, bounds, options?)` with
  `maxSubstep` default 0.10, `iterations` default 4, `radius` default 0.4.
- Consumes: `Collider` footprints from 11A.1.

**Acceptance:** sprint/diagonal/thin-wall/corner/overlap cases never penetrate;
wall sliding remains; exact-boundary starts do not jitter; output finite.

- [x] **Step 1: Add failing tests** for: 6 u/s diagonal into a 0.10 m-thick box;
  two adjacent boxes with a 0.05 m overlap; a corner approached from both axes;
  a start exactly on the expanded boundary; a circle+box pair; a 2 s delta spike.
  Assert `distanceToCollider(position, solid) >= radius - 1e-6` after every
  case.
- [x] **Step 2: Run** `npm run test -- tests/unit/engine/resolve.test.ts -v`.
  Expected: at least the thin-wall/overlap cases FAIL.
- [x] **Step 3: Implement substepping + iterative push-out** while keeping the
  X-then-Z axis order for sliding. Do not change bounds semantics.
- [x] **Step 4: Run focused + `stepPlayer` suites.** Expected: PASS, no existing
  simple-case regression.
- [x] **Step 5: Commit** `fix: make collision resolution robust at sprint speed`.

### Task 11A.3 — Vertical traversal and derived player Y

**Files:**
- Create: `src/engine/collision/surfaces.ts`
- Modify: `src/engine/player/stepPlayer.ts`, `src/engine/player/Player.tsx`,
  `src/engine/player/pose.ts`, `src/engine/camera/CameraRig.tsx`
- Test: `tests/unit/engine/stepTraversal.test.ts`,
  `tests/unit/engine/stepPlayer.test.ts`

**Interfaces:**
- Produces: `PLAYER_HEIGHT = 1.7`, `MAX_STEP_UP = 0.30`, `MAX_STEP_DOWN = 0.50`,
  `surfaceHeightAt(x, z, surfaces, currentY)`, and
  `stepPlayer(prev, input, dt, model, bodyHeight?)` returning
  `PlayerState.position.y`.
- Consumes: `WalkableSurface[]` from 11A.1.

**Acceptance:** a 0.16 m step lifts the player; a 0.32 m step lifts only via two
risers or is solid; a 0.54 m garden bed blocks; walking off settles to ground;
the camera pivot follows; save positions stay y = 0; practice byte-identity
holds.

- [x] **Step 1: Write failing tests.** Build a 0.16 m step and a 0.40 m step;
  assert y = 0.16 on the first, blocked on the second; assert `position.y` never
  changes `SaveState.world.positions`; assert the camera pivot uses `y + 1.4`
  (pure helper) and no NaN.
- [x] **Step 2: Run** `npm run test -- tests/unit/engine/stepTraversal.test.ts tests/unit/engine/stepPlayer.test.ts -v`.
  Expected: FAIL on missing `surfaceHeightAt`/y.
- [x] **Step 3: Implement** surface sampling and vertical filtering; add `y` to
  the engine pose (not SaveState); update `Player`/`CameraRig`.
- [x] **Step 4: Run focused tests + `git diff` check for save writes.** Expected:
  PASS; no new persisted field.
- [x] **Step 5: Commit** `feat: add derived step traversal for the player`.

### Task 11A.4 — Village solids, steps and prop descriptors

**Files:**
- Create: `src/engine/village/props/ExteriorProp.tsx`
- Modify: `src/engine/collision/worldModels.ts`,
  `src/engine/village/buildings/{School,Factory,Studio,Gallery,Garden}.tsx`,
  `src/engine/village/buildings/shared.tsx`, `src/engine/worldLayout.ts`,
  `src/engine/village/decor.ts`
- Test: `tests/unit/engine/worldRoutes.test.ts`, `decor.test.ts`,
  `layout.test.ts`

**Interfaces:**
- Produces: descriptor-driven door step stacks; solid entries for all exterior
  props; walkable surfaces on steps; `interactionClearances`;
  `GARDEN_BED_APPROACH` (edge trigger) while `GARDEN_BED` remains the
  growth/visual origin.
- Consumes: `modelForScene('village', ...)`.

**Acceptance:** school/factory/studio/gallery steps are walkable; garden beds,
can, bench, sign posts, crates, barrel, studio bench/pots/plant, gallery
bench/planter/columns are solid; large bushes/stones are solid; flowers/grass are
decorative; every zone anchor/door/bed/can remains reachable by a clearance path;
no new collider blocks a door prompt.

- [x] **Step 1: Write failing route/model tests.** For each anchor and garden
  point, assert a free circle of 0.65 m and a BFS path from the plaza; assert the
  specific prop ids exist and are solid; assert the step ids exist and are
  walkable; assert decorative ids are not solid.
- [x] **Step 2: Run** focused tests. Expected: FAIL on missing entries/routes
  (garden bed centre may intentionally fail until the interaction edge is
  updated).
- [x] **Step 3: Implement** the prop descriptors and render props from them;
  add step surfaces and interaction clearance entries; add
  `GARDEN_BED_APPROACH` at the free bed edge and route the trigger/E2E through
  it while the growth plot stays on `GARDEN_BED` (engine data only, no reducer
  change).
- [x] **Step 4: Run** focused tests + `layout`/`decor` suites. Expected: PASS.
- [x] **Step 5: Commit** `fix: give every solid village prop aligned collision`.

### Task 11A.5 — Factory walls, props and threshold

**Files:**
- Modify: `src/engine/collision/worldModels.ts`,
  `src/engine/factory/roomColliders.ts`, `src/engine/factory/FactoryRoom.tsx`,
  `src/engine/player/Player.tsx`
- Test: `tests/unit/engine/factoryColliders.test.ts`,
  `tests/unit/engine/collisionModel.test.ts`

**Interfaces:**
- Produces: `FACTORY_MODEL` walls with interior faces; station, crate, barrel and
  threshold entries; `FACTORY_INTERIOR_BOUNDS` safety clamp.
- Consumes: `FACTORY_BOUNDS`/`FACTORY_STATIONS`.

**Acceptance:** the player cannot reach the wall centreline or exit through the
door void; the avatar body stays inside the interior face; the door prompt is
still reachable; station interactions are unchanged; threshold is walkable.

- [x] **Step 1: Write failing tests.** Assert wall solids exist on all four
  sides; assert a player moving to x = ±7 stops at the inner face minus radius;
  assert spawn clearance; assert the threshold surface; assert no station
  collider is pushed outside the room.
- [x] **Step 2: Run** focused tests. Expected: FAIL (current `FACTORY_COLLIDERS`
  has only stations).
- [x] **Step 3: Implement** wall/prop solids and the interior clamp; add the
  threshold surface; keep `FACTORY_SPAWN` unchanged.
- [x] **Step 4: Run** focused + `FactoryTrigger`/`FactoryPlayer` component tests.
  Expected: PASS.
- [x] **Step 5: Commit** `fix: enclose factory locomotion inside its walls`.

### Task 11A.6 — Collision browser regression and before/after evidence

**Files:**
- Create: `tests/e2e/collision.spec.ts`, `tests/e2e/steps.spec.ts`
- Modify: `playwright.config.ts` (add new specs to `chromium-hooks`)
- Evidence: `docs/design/evidence/stage11/{before,after}/`

**Interfaces:**
- Consumes: read-only `playerPosition`, imported `VILLAGE_MODEL`/
  `FACTORY_MODEL`, `distanceToCollider`.
- Produces: real-keyboard proof for walls, props, corners, sprint/diagonal and
  step traversal.

**Acceptance:** no penetration/tunnelling; wall sliding works; steps lift; both
viewport sizes captured; no console errors; no hook mutation.

- [x] **Step 1: Write failing E2E.** Seed a valid current save only where a
  segment needs a zone (fixtures may seed; no hook mutation). Use `walkTo` to a
  staging point, hold W+Shift/diagonal toward the target, sample every frame, and
  assert distance to each solid ≥ 0.4 − ε. Add step y assertions.
- [x] **Step 2: Run** `npx playwright test tests/e2e/collision.spec.ts tests/e2e/steps.spec.ts --project=chromium-hooks`.
  Expected: fail on old props or old y.
- [x] **Step 3: Capture the before set** from the `stage-10` worktree for E02,
  E04, E05, E09, E10, E12 at 1280×720 and 1920×1080; capture the after set once
  the tests pass.
- [x] **Step 4: Run** both specs; inspect screenshots; verify routes to every
  anchor. Expected: PASS.
- [x] **Step 5: Commit** `test: prove collision boundaries and step traversal`.

---

## Stage 11B — Camera overhaul

### Task 11B.1 — Camera blockers and factory keep-inside volume

**Files:**
- Create: `src/engine/camera/cameraVolume.ts`
- Modify: `src/engine/camera/cameraBlockers.ts`,
  `src/engine/collision/worldModels.ts`, `src/engine/camera/CameraRig.tsx`
- Test: `tests/unit/engine/cameraEnclosure.test.ts`,
  `tests/unit/engine/cameraVolume.test.ts`

**Interfaces:**
- Produces: `sceneCameraVolumes(scene, unlocked)` from the model;
  `FACTORY_CAMERA_VOLUME`; `clampDistanceToVolume(pivot, direction, distance,
  volume, radius)`.
- Consumes: `WorldModel.cameraVolumes`.

**Acceptance:** the factory shell (four walls + ceiling + interior volume) is
closed for the camera; 360° rays at a representative grid never leave the room;
village blockers include props but exclude foliage.

- [x] **Step 1: Write failing enclosure tests.** Build meshes from the camera
  volumes; from positions `[(-6,-4),(-6,4),(0,0),(6,-4),(6,4)]` × 24 yaws ×
  pitches `[-10°,0°,22°,40°,55°]`, cast from y=1.4+step to desired 6 m; assert
  every final point is inside the room box and below the ceiling; assert a
  high-pitch ray hits the ceiling, not the sky.
- [x] **Step 2: Run** `npm run test -- tests/unit/engine/cameraEnclosure.test.ts tests/unit/engine/cameraVolume.test.ts -v`.
  Expected: FAIL on missing ceiling/volume.
- [x] **Step 3: Implement** model-derived blocker boxes, ceiling blocker and
  volume clamp. Do not add a ceiling mesh yet (11C owns the visible ceiling).
- [x] **Step 4: Run** focused tests + existing `cameraBlockers`.
  Expected: PASS.
- [x] **Step 5: Commit** `fix: enclose the factory camera volume`.

### Task 11B.2 — Camera radius, clearance, avatar fade and recovery

**Files:**
- Modify: `src/engine/camera/CameraRig.tsx`, `clampCamera.ts`,
  `distanceStep.ts`, `src/engine/player/Player.tsx`,
  `src/engine/camera/cameraState.ts`
- Test: `tests/unit/engine/clampCamera.test.ts`,
  `tests/unit/engine/distanceStep.test.ts`,
  `tests/unit/engine/cameraClearance.test.ts` (new)

**Interfaces:**
- Produces: `CAMERA_RADIUS = 0.20`, `CAMERA_CLEARANCE = 0.10`,
  `effectiveHit`, avatar visibility thresholds 2.2/1.8; three-ray obstruction.
- Consumes: pure ladder, camera volume.

**Acceptance:** camera centre never closer than radius+clearance to a blocker;
camera stays inside the volume; avatar fades/hides before near-plane clipping;
no jitter at rung boundaries; pointer-lock/drag/wheel/keyboard zoom unchanged.

- [x] **Step 1: Write failing tests.** Assert `clampCamera`/distance behavior
  with effective hit; simulate hit oscillation around 0.4/0.9/1.5 and assert
  distance changes monotonically/damped, not oscillating; assert visibility/mode
  at 1.2, 1.8, 2.2, 3.5.
- [x] **Step 2: Run** focused tests. Expected: FAIL on missing clearance/fade.
- [x] **Step 3: Implement** three-ray sweep, radius/clearance, volume clamp and
  avatar fade. Keep the approved pitch/yaw/zoom ranges; do not change
  `FACTORY_SPAWN`.
- [x] **Step 4: Run** focused + camera input/component tests. Expected: PASS.
- [x] **Step 5: Commit** `fix: add camera clearance and avatar fade`.

### Task 11B.3 — Camera browser rotation, spawn and evidence

**Files:**
- Create: `tests/e2e/camera.spec.ts`
- Modify: `src/app/testHooks.ts`, `src/app/App.tsx` for camera
  position/distance/mode
- Evidence: E06/E07 before/after both sizes.

**Interfaces:**
- Produces: `cameraPosition()`, `cameraDistance()`, `cameraMode()` read-only
  hooks; no production exposure.
- Consumes: 11B.1/11B.2.

**Acceptance:** at the door, four corners, each station-row end and the centre,
360° rotation keeps the camera inside the factory, below the ceiling and clear
of walls; no avatar clipping at min distance; spawn is valid; village exit pose
is sane; no console errors.

- [x] **Step 1: Write failing E2E.** Seed a factory save; use real drag/pointer
  input to rotate 360° in 24 steps; assert the hook position inside
  `FACTORY_CAMERA_VOLUME` and no mode/distance NaN; screenshot key angles.
- [x] **Step 2: Run** `npx playwright test tests/e2e/camera.spec.ts --project=chromium-hooks`.
  Expected: fail on old camera.
- [x] **Step 3: Implement/verify**; fix any spawn/transition issue within the
  approved design; do not move the spawn silently.
- [x] **Step 4: Run** the spec at both sizes; inspect screenshots; capture
  before/after. Expected: PASS.
- [x] **Step 5: Commit** `test: prove factory camera enclosure at 360 degrees`.

---

## Stage 11C — Geometry and environment corrections

### Task 11C.1 — School roof, gable and entrance steps

**Files:**
- Create: `src/engine/village/buildings/Gable.tsx`
- Modify: `src/engine/village/buildings/School.tsx`,
  `buildings/shared.tsx`, `src/engine/collision/worldModels.ts`
- Test: `tests/unit/engine/collisionModel.test.ts` (step entries),
  visual evidence

**Interfaces:**
- Produces: closed gable roof data, soffit/fascia, step descriptor.
- Consumes: `ExteriorProp`/step stack from 11A.4.

**Acceptance:** no sky/attic hole from the front/side/player framing; roof planes
meet wall top/ridge; gable ends and soffit exist; entrance steps are walkable and
visually align; bell tower is not floating; no new collision blocks the door.

- [x] **Step 1: Write the failing data/visual assertions.** Assert two gable
  ends, a soffit and the step stack are declared; capture a front/side screenshot
  in E2E or evidence script and fail if the gable ids are absent.
- [x] **Step 2: Run** focused model test and evidence capture. Expected: FAIL on
  missing geometry.
- [x] **Step 3: Implement** the closed roof/gable/soffit/fascia and step stack;
  keep the approved silhouette.
- [x] **Step 4: Run** model test + E02/E01 captures. Expected: PASS; no hole.
- [x] **Step 5: Commit** `fix: close the school roof and entrance steps`.

### Task 11C.2 — Factory visible ceiling, roof and wall consistency

**Files:**
- Create: `src/engine/factory/FactoryCeiling.tsx`
- Modify: `src/engine/factory/FactoryRoom.tsx`,
  `src/engine/village/buildings/Factory.tsx`,
  `src/engine/factory/roomColliders.ts`, `src/engine/collision/worldModels.ts`
- Test: `tests/unit/engine/factoryColliders.test.ts`,
  `tests/unit/engine/cameraEnclosure.test.ts`, visual evidence

**Interfaces:**
- Produces: wall height 4.2 m, ceiling slab/beams/opaque skylights, exterior roof
  deck/trim, threshold, corner trim; matching camera blocker/volume.
- Consumes: 11B volume.

**Acceptance:** no sky visible from inside at any pitch; exterior/interior wall
heights agree; no wall/floor/door/corner gaps or z-fighting; camera blocker
matches visible ceiling; station animations remain visible.

- [x] **Step 1: Write failing assertions.** Assert `FACTORY_WALL_HEIGHT = 4.2`,
  a ceiling blocker/volume, exterior roof data; capture inside-forward/up views
  and assert no sky pixels above the ceiling (visual evidence + review).
- [x] **Step 2: Run** focused tests/captures. Expected: FAIL on missing ceiling.
- [x] **Step 3: Implement** the ceiling/roof/wall alignment; update camera
  blockers/volume to the final dimensions.
- [x] **Step 4: Run** factory/camera tests + E06/E07 captures. Expected: PASS.
- [x] **Step 5: Commit** `fix: close and align the factory shell`.

### Task 11C.3 — Global geometry/prop audit and shadow cleanup

**Files:**
- Modify: `src/engine/village/buildings/{Studio,Gallery,Garden,Factory}.tsx`,
  `src/engine/village/decor.ts`, `src/engine/village/Scenery.tsx`,
  `src/engine/Lights.tsx`, `src/styles` where needed
- Create: `docs/design/STAGE11-GEOMETRY-AUDIT.md`
- Test: visual evidence + `decor`/`layout` tests

**Interfaces:**
- Produces: signed audit table of every object group/class/fix; no floating or
  intersecting props; adjusted contact/shadow settings.
- Consumes: 11A model.

**Acceptance:** no visible intersections/floating elements in the audit views;
props grounded; z-fighting/shadow acne reduced; no route/prop collision
regression; performance still within budget.

- [x] **Step 1: Capture the audit views** at both sizes (plaza, each building,
  garden, factory exterior/interior) and record every finding in the audit table.
- [x] **Step 2: Write failing/repro assertions** for any data-level issue
  (route clearance, prop footprint, height) and add before screenshots.
- [x] **Step 3: Implement** the geometry/contact/shadow fixes; do not add
  external assets.
- [x] **Step 4: Re-capture; run model/layout/decor tests + benchmark.**
  Expected: PASS; audit table has no open visual item except documented debt.
- [x] **Step 5: Commit** `fix: audit and align stage 11 environment geometry`.

---

## Stage 11D — School learning experience

### Task 11D.1 — Sequential lesson state and progress

**Files:**
- Modify: `src/game/lessons.ts`, `src/ui/zones/SchoolPanel.tsx`
- Test: `tests/unit/game/lessonSequence.test.ts`,
  `tests/unit/ui/schoolPanel.test.tsx`

**Interfaces:**
- Produces: `currentLesson(done: LessonId[]): LessonId | null`,
  `lessonOrdinal(done): 1|2|3`; one rendered lesson; progress label/dots.
- Consumes: existing `LESSONS`, `answer`, `applyActiveEvent`.

**Acceptance:** only one lesson card is rendered; progress reads `Bài 1/3` etc.;
correct answer shows feedback and `Bài tiếp theo`; wrong answer retries; all
three still grant seed/Scholar exactly once; legacy partial saves display
sensibly; practice clone resets to lesson 1; no save field.

- [x] **Step 1: Write failing tests** for current lesson/ordinal, one `data-lesson`
  at a time, correct→next, wrong→retry, completion after 3, legacy out-of-order
  save, and practice reset.
- [x] **Step 2: Run** focused tests. Expected: FAIL (three cards currently).
- [x] **Step 3: Implement** the pure current-lesson helpers and the panel’s local
  stage/advance state; keep all rewards through `applyActiveEvent`.
- [x] **Step 4: Run** focused + `shell`/`advance` suites. Expected: PASS.
- [x] **Step 5: Commit** `feat: make the school lessons sequential`.

### Task 11D.2 — Lesson 1 illustration and audio

**Files:**
- Create: `src/ui/zones/school/CarrotArt.tsx`
- Modify: `src/ui/zones/school/LessonCard.tsx`,
  `src/ui/zones/SchoolPanel.tsx`, `src/styles/stage11.css`
- Test: `tests/unit/ui/schoolPanel.test.tsx`

**Interfaces:**
- Produces: `<CarrotArt variant="full" />`, large speaker button, 2×2 word grid.
- Consumes: 11D.1.

**Acceptance:** large recognizable carrot; `Nghe tên tiếng Anh` button visible
when speech is available, hidden otherwise; four large words; correct/wrong
feedback; keyboard works; no visible keyboard tutorial.

- [x] **Step 1: Write failing component tests** for the illustration, speaker
  visibility/`speechSynthesis` path, 4 choices and ≥56 px class contract.
- [x] **Step 2: Run** focused test. Expected: FAIL on missing illustration/audio.
- [x] **Step 3: Implement** the SVG carrot and lesson layout; keep speech hidden
  if unavailable.
- [x] **Step 4: Run** focused test + typecheck/lint. Expected: PASS.
- [x] **Step 5: Commit** `feat: add the illustrated English lesson`.

### Task 11D.3 — Colour and shape lessons

**Files:**
- Modify: `src/ui/zones/school/ColorMatch.tsx`,
  `src/ui/zones/school/SilhouettePick.tsx`, `src/ui/zones/SchoolPanel.tsx`,
  `src/ui/zones/school/CarrotArt.tsx`, `src/styles/stage11.css`
- Test: `tests/unit/ui/schoolPanel.test.tsx`

**Interfaces:**
- Produces: direct colour-fill interaction; silhouette buttons with `aria-label`
  and no visible names.
- Consumes: 11D.1, `CarrotArt`.

**Acceptance:** clicking a colour fills the large outline; correct orange
succeeds; wrong colour retries; keyboard Enter applies; lesson 3 shows three large
silhouettes with no visible names but accessible names; no penalty or save write
for wrong answers.

- [x] **Step 1: Write failing tests** for direct colour apply, selected state,
  retry/revert, shape `aria-label`s and absence of visible names.
- [x] **Step 2: Run** focused test. Expected: FAIL.
- [x] **Step 3: Implement** both lesson components and responsive layout.
- [x] **Step 4: Run** focused test + copy guard. Expected: PASS.
- [x] **Step 5: Commit** `feat: redesign colour and shape lessons`.

### Task 11D.4 — Completion, accessibility and both-size evidence

**Files:**
- Modify: `src/ui/zones/SchoolPanel.tsx`, `src/styles/stage11.css`
- Test: `tests/unit/ui/schoolPanel.test.tsx`,
  `tests/e2e/school-redesign.spec.ts`, `a11y-keyboard.spec.ts`
- Evidence: both sizes for lessons 1–3/completion.

**Interfaces:**
- Consumes: 11D.1–11D.3.

**Acceptance:** satisfying completion/stamp; seed/badge copy; focus moves to new
lesson/completion; live feedback; reduced motion; keyboard-only; no clipping at
both sizes; practice school still isolated.

- [x] **Step 1: Write failing E2E** for keyboard-only sequential completion,
  focus/live regions, no 3-card grid, and both-size screenshots.
- [x] **Step 2: Run** the E2E. Expected: FAIL on old flow.
- [x] **Step 3: Implement** completion/focus/motion polish.
- [x] **Step 4: Run** E2E + a11y + component tests. Expected: PASS.
- [x] **Step 5: Commit** `feat: finish the sequential school experience`.

---

## Stage 11E — Factory interaction experience

### Task 11E.1 — Contextual process tracker

**Files:**
- Modify: `src/ui/hud/FactoryProgress.tsx`, `src/app/screens.tsx`,
  `src/styles/hud.css`, `src/styles/stage11.css`
- Test: `tests/unit/ui/factoryTracker.test.tsx`,
  `tests/unit/ui/factoryProgress.test.tsx`

**Interfaces:**
- Produces: left process rail with eight named rows, current/done/upcoming
  states, `aria-current`, current education line.
- Consumes: `useActiveSave`, `nextStep`, `FACTORY_STEPS`.

**Acceptance:** eight readable rows; current highlighted; done check; upcoming
dim/lock; education line only for current; fits 1280×720; no focusable controls;
screen reader announces state; factory flow unchanged.

- [x] **Step 1: Write failing tests** for 8 rows, current/done/upcoming classes,
  `aria-current`, education line, and no station labels in the 3D scene.
- [x] **Step 2: Run** focused tests. Expected: FAIL.
- [x] **Step 3: Implement** the rail and move it out of `hud-lower` into the free
  left factory area; keep the bottom interaction prompt.
- [x] **Step 4: Run** focused tests. Expected: PASS.
- [x] **Step 5: Commit** `feat: add the factory eight-step process rail`.

### Task 11E.2 — Remove persistent labels, add compact 3D state

**Files:**
- Create: `src/engine/factory/StationBeacon.tsx`
- Modify: `src/engine/factory/Station.tsx`,
  `src/engine/factory/FactoryRoom.tsx`, `src/styles/polish.css`
- Test: `tests/unit/engine/factory/Station.test.tsx`,
  `tests/e2e/factory-hud.spec.ts`

**Interfaces:**
- Produces: `StationBeacon` (current ring, done check, upcoming number/lamp), no
  `<Html>` text.
- Consumes: `factoryStepStatus`.

**Acceptance:** no persistent station text; current machine identifiable; done
and upcoming compact; no text through walls; machinery/animations unobscured;
existing station interaction unchanged.

- [x] **Step 1: Write failing tests** asserting no `.factory-station-label`
  elements and a beacon with the correct status.
- [x] **Step 2: Run** focused tests. Expected: FAIL on old Html labels.
- [x] **Step 3: Implement** the beacon; remove the label import/CSS.
- [x] **Step 4: Run** focused tests. Expected: PASS.
- [x] **Step 5: Commit** `feat: replace persistent factory labels with beacons`.

### Task 11E.3 — Factory browser/full-flow evidence

**Files:**
- Create: `tests/e2e/factory-hud.spec.ts`
- Modify: `tests/e2e/factory.spec.ts`, `full-journey.spec.ts` if the tracker
  text changes.
- Evidence: E08/E07 both sizes.

**Interfaces:**
- Consumes: 11E.1/11E.2.

**Acceptance:** eight-step flow still works; only current guidance visible; no
overlap at either size; no text through walls; dry/mix/pack prompts intact; no
console errors.

- [x] **Step 1: Write failing E2E** for the tracker/absence of labels at both
  sizes and full 8-step flow.
- [x] **Step 2: Run** `npx playwright test tests/e2e/factory-hud.spec.ts --project=chromium-hooks`.
  Expected: FAIL on old labels.
- [x] **Step 3: Fix** any layout/flow regression.
- [x] **Step 4: Run** factory specs + full journey segment. Expected: PASS.
- [x] **Step 5: Commit** `test: prove factory contextual guidance and flow`.

---

## Stage 11F — Studio workspace

### Task 11F.1 — Large canvas and two-column workspace

**Files:**
- Modify: `src/ui/zones/StudioPanel.tsx`, `src/styles/stage11.css`,
  `src/main.tsx`
- Test: `tests/unit/ui/studioPanel.test.tsx`,
  `tests/e2e/studio-redesign.spec.ts`

**Interfaces:**
- Produces: `.studio-workspace` grid, canvas ≥640×427 at 1280 and 900×600 at
  1920, visible close.
- Consumes: existing `StudioCanvas` logical size.

**Acceptance:** canvas substantially larger; heading/tools/status/close fit; no
scroll at both sizes; logical 900×600 export unchanged; 900×600 at 1080p.

- [x] **Step 1: Write failing E2E** asserting the rendered canvas bounding box at
  both sizes and no clipped close/save.
- [x] **Step 2: Run** the E2E. Expected: FAIL (canvas ~418 px wide at 720p).
- [x] **Step 3: Implement** the workspace grid and responsive sizing.
- [x] **Step 4: Run** E2E + component tests. Expected: PASS.
- [x] **Step 5: Commit** `feat: enlarge the studio canvas and workspace`.

### Task 11F.2 — Grouped tools, labels, brush previews and feedback

**Files:**
- Modify: `src/ui/zones/studio/Toolbar.tsx`,
  `src/ui/zones/studio/palette.ts`,
  `src/ui/zones/StudioPanel.tsx`, `src/ui/zones/studio/StudioCanvas.tsx`,
  `src/styles/stage11.css`
- Test: `tests/unit/ui/studioPanel.test.tsx`, `tests/unit/ui/strokes.test.ts`

**Interfaces:**
- Produces: `Màu sáp` 4×2 labelled swatch grid; `Cỡ cọ` dot previews
  and labels; `Công cụ` with eraser/undo/clear; selected check/ring; sticky
  footer save action + status banner; clear confirmation.
- Consumes: `STUDIO_PALETTE`, `BRUSHES`, existing sketch contract.

**Acceptance:** selected colour/tool unmistakable (not colour-only); eraser
state clear; brush sizes visible as dots; save success/failure visible; clear
confirms non-empty; keyboard/mouse; blank/duplicate/practice protections intact.

- [x] **Step 1: Write failing component tests** for groups/labels/visible names,
  brush dot sizes, selected/eraser states, clear confirm and save feedback.
- [x] **Step 2: Run** focused tests. Expected: FAIL.
- [x] **Step 3: Implement** the toolbar/rail and feedback.
- [x] **Step 4: Run** focused + studio E2E. Expected: PASS.
- [x] **Step 5: Commit** `feat: redesign studio tools and feedback`.

### Task 11F.3 — Studio keyboard/mouse and both-size evidence

**Files:**
- Create: `tests/e2e/studio-redesign.spec.ts` (can extend `studio.spec.ts`)
- Modify: `a11y-keyboard.spec.ts`
- Evidence: E11 both sizes, empty/drawn/saved/clear-confirm/failure.

**Acceptance:** keyboard stamp + save, pointer draw + eraser, clear confirm,
error path; focus trap/restore; no clipping; practice save disabled; existing
WebP/painting tests pass.

- [x] **Step 1: Write failing E2E** for both sizes and interaction paths.
- [x] **Step 2: Run** the E2E. Expected: FAIL on old layout.
- [x] **Step 3: Fix** regressions.
- [x] **Step 4: Run** studio specs + a11y. Expected: PASS.
- [x] **Step 5: Commit** `test: prove the studio workspace at both sizes`.

---

## Stage 11G — Gallery exhibition and visitor mode

### Task 11G.1 — Exhibition wall composition

**Files:**
- Create: `src/ui/zones/gallery/ExhibitionWall.tsx`
- Modify: `src/ui/zones/GalleryPanel.tsx`,
  `src/ui/zones/gallery/SampleArt.tsx`, `src/styles/gallery.css`,
  `src/styles/stage11.css`
- Test: `tests/unit/ui/galleryPanel.test.tsx`

**Interfaces:**
- Produces: dominant player frame, smaller sample frames, warm wall/floor/rail,
  plaque labels; no duplicated “Tranh của em”.
- Consumes: `readPainting`, `SampleArt`.

**Acceptance:** player painting prominence; clear sample/player distinction; no
empty lower half; no redundant labels; both sizes fit; sample art visible.

- [x] **Step 1: Write failing tests** for the player frame marker, one player
  label, two sample labels and wall class.
- [x] **Step 2: Run** focused test. Expected: FAIL.
- [x] **Step 3: Implement** the wall composition and CSS.
- [x] **Step 4: Run** focused test + gallery E2E. Expected: PASS.
- [x] **Step 5: Commit** `feat: turn the gallery into an exhibition wall`.

### Task 11G.2 — Hang, completion, certificate and visitor semantics

**Files:**
- Modify: `src/ui/zones/GalleryPanel.tsx`,
  `src/engine/village/ZoneTrigger.tsx`, `src/ui/hud/InteractPrompt.tsx`,
  `src/game/data/copy.vi.ts`
- Test: `tests/unit/ui/galleryPanel.test.tsx`,
  `tests/unit/ui/galleryVisit.test.tsx`,
  `tests/unit/engine/village/ZoneTrigger.test.tsx`,
  `tests/e2e/gallery-redesign.spec.ts`, `revisit.spec.ts`

**Interfaces:**
- Produces: completed gallery direct normal open, prompt/title
  `Tham quan phòng tranh`; post-hang completion with certificate action; no
  practice clone/hang form for completed gallery.
- Consumes: `isCompletedZone`, `openPanel('gallery')`, existing hang event.

**Acceptance:** hang still awards master/certificate once; post-hang status no
longer contradicts the form; completed revisit opens visitor view directly; no
durable writes; other zones' practice unchanged; certificate/achievement actions
work; focus/live regions preserved.

- [x] **Step 1: Write failing tests** for completed gallery prompt/title, no
  practice choice, no hang form, no “Luyện tập — không treo”, and durable
  snapshot unchanged on visit.
- [x] **Step 2: Run** focused tests. Expected: FAIL.
- [x] **Step 3: Implement** the gallery completed-revisit branch and completion
  actions; update copy/tests.
- [x] **Step 4: Run** focused + revisit/full journey. Expected: PASS.
- [x] **Step 5: Commit** `feat: make completed gallery visits a guided tour`.

### Task 11G.3 — Gallery both-size and practice regression evidence

**Files:**
- Create: `tests/e2e/gallery-redesign.spec.ts`
- Modify: `tests/e2e/revisit.spec.ts`
- Evidence: E12/E13/E14 both sizes.

**Acceptance:** pre-hang, hung, visitor and certificate states at both sizes; no
contradictory copy; no durable writes; sample/player distinction; no clipping.

- [x] **Step 1: Write failing E2E** for all four gallery states at both sizes.
- [x] **Step 2: Run** the E2E. Expected: FAIL on old semantics.
- [x] **Step 3: Fix** layout/flow; inspect screenshots.
- [x] **Step 4: Run** gallery/revisit specs. Expected: PASS.
- [x] **Step 5: Commit** `test: prove gallery visitor and hang flows`.

---

## Stage 11H — Overall visual refinement

### Task 11H.1 — Character proportions and animation

**Files:**
- Modify: `src/engine/player/PlayerModel.tsx`,
  `src/engine/player/Player.tsx`
- Test: `tests/unit/engine/pose.test.ts`,
  `tests/unit/engine/reducedMotion.test.ts`, visual evidence

**Interfaces:**
- Produces: revised proportions/face/hat/apron/shoes, smoother walk/idle/turn,
  contact grounding; same three presets and head pivot contract.
- Consumes: existing `PlayerPartRefs`.

**Acceptance:** more intentional child silhouette; walk/idle readable at both
sizes; no foot sliding/floating; reduced motion; camera/head pivot tests pass.

- [x] **Step 1: Capture before** front/back/walk at both sizes.
- [x] **Step 2: Write failing/updated pose/pivot assertions** where dimensions
  change.
- [x] **Step 3: Implement** the model/motion refinements.
- [x] **Step 4: Re-capture; run pose/reduced-motion tests.** Expected: PASS.
- [x] **Step 5: Commit** `feat: refine the player silhouette and motion`.

### Task 11H.2 — Environment, materials, lighting, shadows and signage

**Files:**
- Modify: `src/engine/village/buildings/*.tsx`, `Scenery.tsx`, `decor.ts`,
  `src/engine/Lights.tsx`, `src/engine/art/materials.ts`,
  `src/theme.ts`, `src/styles/stage11.css`
- Test: `tests/unit/engine/materials.test.ts`, `layout.test.ts`,
  benchmark/evidence

**Interfaces:**
- Produces: richer silhouettes/material variation/contact grounding;
  canvas-text signboards from copy keys; vegetation composition; no new assets.
- Consumes: model entries.

**Acceptance:** cohesive village/landmarks; no floating/intersections; shadow
acne/z-fighting reduced; signage readable; draw calls/transfer recorded; no
collision/anchor regression.

- [x] **Step 1: Capture before** plaza + five landmarks at both sizes.
- [x] **Step 2: Write failing/updated material/signage data tests** and record
  the performance baseline.
- [x] **Step 3: Implement** the visual/environment changes.
- [x] **Step 4: Re-capture; run unit + benchmark.** Expected: PASS; record debt.
- [x] **Step 5: Commit** `feat: refine village materials lighting and signage`.

### Task 11H.3 — HUD, typography, icons and panel chrome

**Files:**
- Modify: `src/styles/hud.css`, `menus.css`, `gallery.css`, `polish.css`,
  `stage11.css`, `src/ui/common/NotebookIcon.tsx`,
  `src/ui/hud/*`, `src/ui/zones/*`
- Test: `tests/unit/app/cameraHud.test.tsx`, `shell.test.tsx`,
  `tests/unit/ui/*`, both-size evidence

**Interfaces:**
- Produces: one dominant objective/current action; consistent type scale/icons;
  panel-specific backgrounds; station glyphs for the tracker; no emoji controls.
- Consumes: 11D–11G layouts.

**Acceptance:** hierarchy readable; no overlapping HUD; 56 px targets; focus
visible; no clipped text at both sizes; copy guard; icon labels.

- [x] **Step 1: Capture before** HUD/school/factory/studio/gallery/panels.
- [x] **Step 2: Write failing/updated component/CSS contract tests.**
- [x] **Step 3: Implement** hierarchy/icon/typography/chrome refinements.
- [x] **Step 4: Re-capture; run component/a11y tests.** Expected: PASS.
- [x] **Step 5: Commit** `feat: refine HUD hierarchy typography and panel chrome`.

### Task 11H.4 — Final Stage 11 acceptance gate

**Files:**
- Create/update: `docs/design/evidence/stage11/**`,
  `docs/design/VISUAL-DEBT.md`, `docs/PROGRESS.md`,
  `docs/perf-report.md`, `docs/MANUAL-ACCEPTANCE.md`,
  `docs/superpowers/specs/2026-12-14-ecocrayon-stage-11-design.md`,
  `docs/superpowers/plans/2026-12-14-ecocrayon-stage-11-plan.md`,
  `AGENTS.md` (record the amended movement/camera/gallery rules),
  `scripts/stage11-evidence.mjs`
- Test: full suite, both projects, audit, bundle, benchmark, diff check
- No production-code feature work in this task except fixes found by the gate.

**Interfaces:**
- Consumes: all prior tasks.

**Acceptance:** every E01–E14 has before/after evidence; all Stage 11 tasks
checked; `npm run verify`, full Playwright, asset audit, bundle check and diff
check green; no open Critical/Important review finding; tag only after human
approval.

- [x] **Step 1: Run the full gate**:
  `npm run verify`,
  `npx playwright test`,
  `npm run audit:assets`,
  `node scripts/check-bundle.mjs`,
  `npm run benchmark`,
  `git diff --check`.
- [x] **Step 2: Run `node scripts/stage11-evidence.mjs`** against the Stage 10
  build for the before set and the Stage 11 build for the after set; capture at
  1280×720 and 1920×1080, including E01–E14 and the four redesigned panels.
  *(Approved waiver: the supplied human before set remains authoritative; the
  final production build captured the complete after set and frame sequences.)*
- [x] **Step 3: Run an independent whole-stage review** against the spec/RCA;
  fix Critical/Important findings and rerun affected gates.
- [x] **Step 4: Update plan checkboxes, PROGRESS, VISUAL-DEBT and perf report.**
- [x] **Step 5: Present evidence and release the verified candidate.** The
  controller explicitly authorized autonomous push, `stage-11` tag and draft PR
  after automated gates; human aesthetic sign-off and real-GPU certification
  remain pending and are not claimed.**

---

## Stage 11 exit criteria

- [x] 11A: model/audit/debug; solver; step traversal; village/factory solids;
      browser boundary/step proof.
- [x] 11B: camera blockers/volume/ceiling; radius/clearance/fade; 360° browser
      proof and spawn.
- [x] 11C: school gable/roof/steps; factory ceiling/roof/walls; global geometry
      audit; shadow cleanup.
- [x] 11D: one lesson at a time; 1/3–3/3; large illustrations; direct colour;
      hidden shape names; completion; keyboard/a11y.
- [x] 11E: contextual factory tracker; no persistent labels; full 8 steps.
- [x] 11F: large canvas; grouped tools; labels/dots/selection; clear/save
      feedback; both sizes; keyboard/mouse.
- [x] 11G: exhibition wall; player prominence; sample distinction; hang/
      certificate; visitor mode; no durable writes.
- [x] 11H: character/environment/HUD refinement; both-size evidence; no
      regression.
- [x] Full automated gate green; before/after evidence complete; `stage-11`
      tagged and draft PR opened into `main` (do not merge).
- [ ] Human aesthetic sign-off and real-GPU performance certification (pending;
      see `docs/MANUAL-ACCEPTANCE.md`).

## Risk register and rollback

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| New colliders block an anchor/route | Medium | High | Model audit + BFS + real keyboard E2E; adjust prop/anchor only with approval |
| Step traversal changes camera/save | Medium | High | Derived y only; spawn unchanged; dedicated tests; no save field |
| Camera volume causes excessive close/first | Medium | Medium | 360° evidence; tune volume/clearance; keep ladder |
| UI rewrite breaks rewards/focus/practice | Medium | High | Event routing unchanged; extend tests; no panel writes |
| Gallery visitor semantics regress practice | Low | High | Update spec/tests; other zones untouched; durable snapshot proof |
| Visual scope creep/time | High | Medium | Timebox 11H; audit list only; no new assets/deps |
| Performance regression | Medium | Medium | Merge/instance; benchmark; record; no frame-time CI gate |
| E2E flakiness on software GL | Medium | Medium | Closed-loop conditions, one worker, per-file timeouts, no fixed waits |
| Context7 unavailable | Low | Low | Use pinned/official docs; record gap in PROGRESS |

Rollback: isolated branch/worktree; one focused commit per task; revert a failed
task or reset to `stage-10`; never force-push or merge before approval. Existing
worktrees/branches/tags remain intact. Do not tag a partially verified stage.

## Execution handoff

After approval, choose:

- **Subagent-driven (recommended):** fresh implementer + reviewer per task; best
  for the large independent surface area and the collision/camera risk.
- **Native:** implement in this session, then one whole-branch review.

Before implementation: confirm the decisions in design §14, especially the
movement/camera amendments, direct colour interaction, gallery visitor semantics
and copy. Then create the Stage 11 worktree from `stage-10` and start at Task
11A.1.

## Self-review

- **Spec coverage:** every RCA root cause has an owning task; every Stage 11A–H
  requirement maps to tasks; the exit criteria repeat the user’s list.
- **Step scan:** each task has a failing test/oracle, a focused run, an
  implementation, a passing run and a commit. No “TBD” or unspecified behavior.
- **Type consistency:** `WorldModel`, `SolidVolume`, `WalkableSurface`,
  `CameraVolume`, `modelForScene`, `surfaceHeightAt`, `resolveMove` options,
  `stepPlayer` and the camera hooks are named consistently across tasks.
- **Review Focus:** the five risky classes each have explicit tests in the
  owning tasks.
- **Proportion:** the plan carries decisions/interfaces, not full file bodies.
