# ECOCRAYON WORLD — Stage 11 design specification

**Status:** proposal for human approval. No production code has been changed.
**Date:** 2026-12-14
**Implements:** the human-acceptance findings in
[`2026-12-14-ecocrayon-stage-11-root-cause-analysis.md`](./2026-12-14-ecocrayon-stage-11-root-cause-analysis.md).
**Baseline:** `stage-10` tag (`983cc56`).

The approved v0.4 design remains the product source of truth. This specification
is a **bounded amendment** for the post-Stage-10 human acceptance pass. It does
not change rewards, save semantics, narrative, the 12–15 minute journey, the
three lessons, the eight factory steps, painting limits or the certificate.

---

## 1. Goals, non-goals and hard constraints

### Goals

1. Make every solid-looking world object solid, every walkable-looking surface
   walkable, and every decorative object intentionally non-solid.
2. Make the third-person camera stay inside valid space, clear of geometry and
   usable at close range in every zone.
3. Close the visible geometry holes (school gable, factory ceiling/roof) and
   align the exterior/interior shells.
4. Replace the three-column school overview with one sequential, illustrated
   lesson at a time for ages 6–10.
5. Replace eight persistent factory labels with contextual current-step guidance
   and a readable eight-step tracker.
6. Turn the studio into a generous, grouped drawing workspace.
7. Turn the gallery into a child’s exhibition wall, and make completed revisits
   a visitor experience rather than a redundant practice mode.
8. Raise the overall visual quality within the approved “cozy ecological
   adventure / Village Notebook” direction.

### Non-goals

- No new gameplay verb, zone, lesson, factory step, reward, badge, certificate,
  NPC, backend, account or personal-data collection.
- No save-schema change. In particular, no gallery “hung painting id” field and
  no persisted step height.
- No new physics engine, router, UI kit, animation library, external font,
  model, texture or audio asset.
- No rewrite of the approved 12–15 minute journey or reward table.
- No pixel-perfect visual regression gate; Stage 11 uses physical/oracle tests
  plus human-reviewed before/after evidence.

### Hard constraints

- Save key `ecocrayon-save` v1, painting key `ecocrayon-paintings-v1`, WebP
  q0.8, 400,000-byte cap, two paintings, prune on eviction, no migration.
- `advance` remains the only quest router; `award` the only reward mutator;
  panels route through `applyActiveEvent`/`applyActive`.
- Practice mode remains deep-clone isolated; the durable save must stay
  byte-identical apart from explicit settings edits.
- All player-facing Vietnamese remains in `src/game/data/copy.vi.ts`.
- Layer boundaries: `game/` must not import engine/three/UI; `ui/` must not
  import engine/three; `engine/` must not import UI.
- The asset registry and `CREDITS.md` remain authoritative. New geometry is
  code-generated; no registry entry is needed for geometry that is not a shipped
  external file. Run `npm run audit:assets` anyway.
- Desktop-first: the required acceptance sizes are 1280×720 and 1920×1080.
  Keyboard operation remains complete; only freehand drawing needs a pointer.

---

## 2. World classification and collision architecture

### 2.1 Classification vocabulary

Every visible object group gets exactly one class:

| Class | Player movement | Camera arm | Examples |
|---|---|---|---|
| `solid` | Blocks the player footprint; cannot be walked through | Blocks when `camera: true` | Buildings, walls, fences, tree trunks, crates, benches, planters, large rocks, bushes, station cabinets, columns, sign posts |
| `walkable` | Supports the player’s feet; participates in step-up/step-down | Never blocks the arm | Door steps, thresholds, low entrance platforms, ramps if introduced |
| `decorative` | No player collision | Never blocks the arm | Flowers, grass tufts, small painted path marks, flat ground decals, distant hills, tree foliage, bunting |
| `overhead` | No player collision below its bottom; blocks the body if it overlaps the body volume | Blocks when `camera: true` | Awnings, door lintels, high beams, hanging lamps, roof overhangs |
| `camera-only` | No player collision | Blocks the arm | Invisible room ceiling/volume, building roof envelope, cutaway cap, camera safety shell |

The class is data, not a judgement made in a renderer. The audit must reject a
`solid`/`walkable` entry with no render consumer and a rendered object group with
no manifest entry.

### 2.2 World model schema

New engine-only types live in `src/engine/collision/modelTypes.ts`:

```ts
export type Footprint =
  | { kind: 'box'; x: number; z: number; hw: number; hd: number }
  | { kind: 'circle'; x: number; z: number; r: number }

export interface SolidVolume {
  id: string                    // stable, unique, e.g. 'village.gallery.bench'
  shape: Footprint
  bottom: number                // world Y
  top: number                   // world Y
  camera: boolean               // does the camera arm collide with it?
  category: 'building' | 'wall' | 'fence' | 'prop' | 'vegetation' | 'station'
}

export interface WalkableSurface {
  id: string
  shape: Extract<Footprint, { kind: 'box' }>
  top: number
  category: 'step' | 'platform' | 'threshold'
}

export interface CameraVolume {
  id: string
  position: [number, number, number] // centre
  size: [number, number, number]
  mode: 'blocker' | 'keep-inside'
}

export interface InteractionClearance {
  id: string
  x: number
  z: number
  radius: number                // required free circle
}

export interface WorldModel {
  scene: 'village' | 'factory'
  solids: readonly SolidVolume[]
  surfaces: readonly WalkableSurface[]
  cameraVolumes: readonly CameraVolume[]
  interactionClearances: readonly InteractionClearance[]
  bounds: Bounds
}
```

`src/engine/collision/worldModels.ts` exports `VILLAGE_MODEL`,
`FACTORY_MODEL` and `modelForScene(sceneId, gardenUnlocked)`. The garden gate
bar is appended only while locked, exactly as today.

The existing `Collider` type remains the 2D footprint used by pure geometry
helpers, so `distanceToPoint`/`distanceToCollider` and tests keep a small,
stable surface. The new volumes are engine data, not `SaveState`.

### 2.3 Single source of truth

- `worldLayout.ts` continues to own the village footprint/landmark data.
- `game/factory.ts` continues to own the room bounds, stations, door and spawn.
- `worldModels.ts` **derives** the solid/surface/camera entries from those
  constants and from new prop descriptors.
- New exterior props are rendered by a shared `ExteriorProp` component from the
  same descriptors (id, shape, height, material, camera flag). Hand-coded
  dimensions for those props are removed.
- Existing building components keep their authored detail, but their footprint,
  step, wall and roof-envelope data link to the model. The audit maps each
  building group to a model entry.
- `Player` reads `modelForScene`; `CameraRig` reads the same model’s camera
  volumes. No second hand-built list.
- `FACTORY_COLLIDERS`, `VILLAGE_COLLIDERS`, `FACTORY_CAMERA_BLOCKERS` become
  derived compatibility exports or are removed after tests are migrated. There
  is one authority.

### 2.4 Classification table (initial audit)

| Object group | Class | Notes |
|---|---|---|
| Five hero buildings (walls) | solid | Footprint; camera envelope extends to the roof |
| School gable/roof/eaves | camera-only + solid overhead | Player cannot reach; camera/roof envelope |
| Door frames/signs/flower boxes | overhead or solid | Flower boxes protrude; classify solid if they overlap the player capsule at the wall standoff |
| Door step stacks | walkable | Replace the single 0.16 slab with 2–3 risers at ≤ 0.30 m |
| Factory exterior crates/barrel | solid | Camera-blocking |
| Factory interior walls | solid | Interior faces inset by player radius; camera-blocking |
| Factory ceiling/beams/roof | camera-only + overhead | Visible ceiling; blocker at its underside |
| Factory stations | solid | Current stand footprint; camera-blocking |
| Factory interior crates/barrels | solid | Camera-blocking |
| Factory threshold | walkable | 0.08–0.16 m |
| Garden fence/pillars/gate bar | solid | Camera-blocking (as today) |
| Garden beds (all three) | solid | 0.54 m high; not walkable; interaction from the edge |
| Garden watering can | solid | Small circular footprint; camera-blocking |
| Garden seed bench/sign post/trellis | solid | Thin posts need a minimum 0.10 m footprint for the solver |
| Garden arch | solid posts + overhead beam | Camera-blocking |
| Studio paint bench/pots/plant | solid | Camera-blocking |
| Gallery bench/planter/columns | solid | Camera-blocking |
| Gallery door step | walkable | |
| Tree trunks | solid | Camera-blocking optional; foliage excluded |
| Bushes | solid | Camera **not** blocking (foliage rule) |
| Large stones | solid | Camera not blocking |
| Flowers/grass/small path marks | decorative | No collision |
| Boundary fence / distant hills / tree line | decorative + bounds | Soft world edge remains the clamp |
| Player/avatar | never a world collider | Camera may not clip it; see §3 |

`LARGE_STONE_MIN_RADIUS` and `BUSH_SOLID_HEIGHT` are data constants; the audit
lists the exact generated points and their class. If a generated bush lands on a
route, the generator must reject it (route clearance), not silently remove its
collider.

### 2.5 Movement and solver

`resolveMove` keeps its pure signature but gains an options object:

```ts
export interface ResolveOptions {
  radius?: number          // default 0.4
  maxSubstep?: number      // default 0.10
  iterations?: number      // default 4
}
export function resolveMove(
  from: Point2,
  delta: Point2,
  solids: readonly Collider[],
  bounds: Bounds,
  options?: ResolveOptions,
): Point2
```

Algorithm:

1. Split the delta into `ceil(length / maxSubstep)` substeps (max 0.10 m).
2. For each substep, resolve X then Z against the expanded circle-vs-box /
   circle-vs-circle forbidden ranges (preserves wall sliding).
3. Run up to `iterations` residual push-out passes against nearest points to
   remove overlaps between adjacent/overlapping colliders.
4. Clamp to bounds at the end. Non-finite input remains safe.
5. A `stuck` start inside a solid resolves to the nearest legal side; the E2E
   audit treats a spawn inside a solid as a failure.

The solver must not introduce jitter when a player is already exactly on the
surface boundary; epsilon is `1e-4` and the tests include exact-boundary starts.

`stepPlayer` changes to:

```ts
export const PLAYER_HEIGHT = 1.7
export const MAX_STEP_UP = 0.30
export const MAX_STEP_DOWN = 0.50

export function stepPlayer(
  prev: PlayerState,
  input: InputFrame,
  dt: number,
  model: Pick<WorldModel, 'solids' | 'surfaces' | 'bounds'>,
  bodyHeight?: number,
): PlayerState
```

- Filter solids to those whose vertical span overlaps the player body
  `[feetY + 0.02, feetY + bodyHeight]`. A step/bench lower than the feet does
  not block; a roof/awning above the head does not block.
- Resolve XZ with `resolveMove`.
- Sample the walkable surface under the player circle. Choose the highest
  surface whose top is within `MAX_STEP_UP` above the current feet (or already
  at/below the feet); otherwise keep ground y = 0. A surface with a top above
  `MAX_STEP_UP` is a data error (audit) and must be `solid`.
- Set `position.y` to the surface top; step-down beyond `MAX_STEP_DOWN` snaps
  to the lower surface/ground (no jump, no falling animation).
- Velocity remains horizontal; `y` is derived, never persisted as a new save
  field. `SaveState.world.positions.*.y` stays the flat saved ground value (0)
  so practice byte-identity and save compatibility do not change.
- The player’s contact decal/model follows the derived y. The camera pivot is
  `feetY + 1.4`.

No jump, slope physics, gravity or capsule rotation is introduced. A ramp, if
needed later, is a sequence of surfaces or a custom `heightAt` function; the
initial scope uses step stacks.

### 2.6 Interaction and route clearance

- Every interaction anchor/door/bed/can/station gets a free-circle audit entry
  of radius `0.65` (player radius + 0.25 margin) in the model.
- The audit builds a clearance graph from the plaza to every anchor using the
  player radius and verifies a path exists. The graph is a test tool, not a
  runtime navmesh.
- E2E then proves the same routes with real keyboard input; no hook teleport or
  state mutation.
- Doors/panels can be triggered from the edge of a step or beside a solid; a
  collider must never cover the entire 2.2 m trigger reachable area.
- The garden bed interaction moves from “walk to the bed centre” to “stand at the
  free edge within 2.2 m”; the prompt is visible before the player touches the
  bed. The point-blank rule remains, but the anchor is not inside a solid.
  `GARDEN_BED` remains the visual/growth origin at the bed centre; a separate
  `GARDEN_BED_APPROACH` trigger anchor (for example, 0.85 m toward the open
  path) is used by `ZoneTrigger` and the E2E route. The growth plot does not
  move.

### 2.7 Collision debug visualization

New `src/engine/collision/CollisionDebug.tsx`:

- Rendered only when `import.meta.env.DEV` or `VITE_TEST_HOOKS === '1'` **and**
  the URL has `?collisionDebug=1` (or a dev panel toggle).
- Draws wireframe/footprint overlays for solids (red), walkable surfaces
  (green), camera volumes (blue), interaction clearances (yellow), the player
  circle (white), and route waypoints (cyan).
- Shows a small legend/count; updates from the same model.
- Never affects collision, camera or input. It is omitted from the normal
  production build; the production-hooks spec asserts no debug UI and no test
  hook.
- Debug screenshots are evidence only; the normal before/after screenshots do
  not include the overlay.

---

## 3. Camera design

### 3.1 Camera data

`cameraBlockers.ts` becomes a projection of the world model:

- `solids` with `camera: true` become `LayoutBox` blockers.
- Village: building roof envelopes, fences/posts/gate/sign/arch, solid props
  (crates, benches, planters, columns, sign posts), not foliage.
- Factory: four walls (height 4.2 after 11C), ceiling slab/underside, station
  stands, interior crates/barrels, door frame/awning.
- `CameraVolume` with `mode: 'keep-inside'` describes the valid factory interior
  box: x ∈ [-6.75, 6.75], y ∈ [0.4, 3.65], z ∈ [-4.75, 4.75] (exact values are
  finalized against the visible shell in 11C). The camera is clamped inside it
  even if a ray misses.
- The floor is not a blocker, but the floor/height clamp remains.

### 3.2 Camera volume and ladder

The approved ladder remains the fallback, but the rig gains a camera radius and
a room clamp:

```ts
export const CAMERA_RADIUS = 0.20
export const CAMERA_CLEARANCE = 0.10 // beyond the radius

function effectiveHit(hit: number): number {
  return hit === Infinity ? Infinity : Math.max(0, hit - CAMERA_RADIUS)
}
```

- Use `clampCamera(desired, effectiveHit(hit))` so the existing rung table still
  governs modes and the camera centre keeps a 0.2 m body plus the approved skin.
- Before the ray, shorten the desired distance to the `keep-inside` volume exit
  minus `CAMERA_RADIUS`; after the ray, clamp the final point to the volume.
- Use **three rays** for a camera of finite width: centre, plus horizontal
  offsets of ±0.22 m at the desired point; take the nearest hit. This approximates
  a sphere cast at low cost. The plan/tests may adjust to five rays if corners
  still clip.
- Near plane stays 0.1; the camera frustum is never allowed closer than
  `CAMERA_RADIUS + CAMERA_CLEARANCE` to a blocker.
- No sudden jump: the spring arm remains damped; a volume clamp may only shorten
  immediately, never extend instantly.

### 3.3 Player model clipping

- Keep the approved close/first rungs.
- Add `cameraState.playerVisible` and, if cheap, `playerOpacity` driven by the
  final camera distance:
  - ≥ 2.2 m: visible, opacity 1
  - 1.8–2.2 m: visible, optional short fade (reduced motion snaps)
  - < 1.8 m: hidden
- Hiding is mandatory; the optional fade is presentation. This hides the avatar
  before the near plane can cut the hat/head, including at the 1.2 m minimum
  wheel distance and in tight corners.
- The vignette remains for the first-person rung. The avatar resumes at the
  nearest safe distance without a pop.

### 3.4 Pitch, yaw and spawn

- Keep pitch −10°…55° and unrestricted yaw. The ceiling/volume removes the
  outside-room failure at high pitch.
- 360° rotation must be tested at all four factory corners and at the door,
  each station row end, and the room centre; sample camera position, distance
  and mode.
- Scene transition: keep `FACTORY_SPAWN` at the door for save compatibility. At
  the doorway the camera may legitimately be close/first; it must be **inside**
  the room, never behind the wall. The camera volume + wall blockers enforce
  this. If the close arm feels unacceptable in human review, propose a
  separately approved spawn/camera-transition amendment; do not silently move
  the spawn.
- On entering/leaving the factory, reset the orbit to a valid side/behind pose;
  the current “π for every scene” is audited and corrected so the village exit
  faces the plaza rather than an arbitrary side.
- Pointer lock, drag fallback, wheel zoom, keyboard zoom, sensitivity, blur
  cancellation and reduced motion are unchanged except for the added volume
  rules.

### 3.5 Tests

- Pure test: all rungs with camera radius and volume clamp; NaN/Infinity.
- Integration ray test: grid of player positions × 24 yaws × 5 pitches × desired
  6 m; every final camera point is inside the room volume, below the ceiling,
  above the floor, and not beyond the nearest hit.
- E2E: real drag/pointer input, 360° at corners; screenshots; console clean.
- Spawn test: enter factory, read camera position, assert inside; walk 2 m in,
  assert third-person; exit, assert village pose.

---

## 4. Geometry corrections

### 4.1 School

- Replace the floating roof planes with a closed gable roof:
  - Two roof planes with the lower edge meeting the wall top at z = ±2.5 (plus a
    modest eave overhang) and the upper edges meeting at the ridge.
  - A triangular gable wall at each end, thickness ≈ 0.12 m, plaster material,
    spanning wall top to ridge.
  - A soffit/ceiling panel under the eaves so no sky or attic void is visible
    from normal player/camera angles.
  - Fascia/trim boards along the eaves and ridge; a closed ridge cap.
  - Bell tower sits on the closed roof/attic, not inside an open hole.
- Replace the single entrance slab with a 2–3 riser step stack (risers ≤ 0.16 m,
  total landing ≤ 0.32 m) shared with the other door steps. Geometry and
  walkable surfaces come from the same descriptor.
- Check flower boxes, sign, awning and door frame against the player capsule;
  adjust protrusion or classify as solid.

### 4.2 Factory

- Unify the exterior and interior section:
  - Interior wall height 4.2 m; visible ceiling slab at 4.0–4.2 m with timber
    beams, opaque frosted skylight panels (no sky holes) and hanging lamps.
  - Exterior factory wall top/roof trim raised to match (≈4.2 m), with a solid
    roof deck/parapet and existing chimney/vents adjusted.
  - No sky visible from inside at any camera pitch.
- Walls: thickness 0.3 m, inner faces at x ≈ ±6.85, z ≈ ±4.85; solid wall
  colliders; baseboard/corner trim; no z-fighting/gaps at floor, door or
  ceiling.
- Door: folded leaf, frame, threshold and awning align with the wall; the door
  remains an E interaction, not a walk-through void. Add a physical threshold
  surface and a barrier/volume so the player cannot walk into the exterior void.
- Ceiling underside is a camera blocker; the room `keep-inside` volume is
  finalized from these dimensions.
- Stations: keep the eight positions/order; remove label DOM; ensure machines
  and animations are not covered by any HUD card at 1280/1920.

### 4.3 All zones

- Every prop that looks solid gets a solid entry or is visually reduced to
  clearly non-solid dressing.
- Every step/landing is walkable and has a visible riser; no floating slabs.
- Remove visible intersections: benches vs wall, planters vs path, tree vs
  building, flowers vs wall, roof vs bell tower.
- Contact grounding: add small contact decals/shadows under props and the
  avatar; no floating elements.
- Fix z-fighting and shadow artifacts (bias/normal bias, offsets, shadow-camera
  fit). Keep one 1024 shadow map unless a measured performance decision approves
  otherwise.
- Add roof fascias/soffits where roofs currently end as floating slabs (studio,
  gallery, school, factory).
- Gallery exterior: the large inset frame remains but gets a proper frame
  treatment, a bench that does not block the approach, a planter with collision,
  and doorway step/columns that align.
- Keep the asset registry unchanged; all new geometry is code-generated.

---

## 5. School learning experience

### 5.1 Structure

One lesson at a time. The panel shows:

- Header: `Lớp học` and a progress pill `Bài 1/3` / `2/3` / `3/3` plus three
  progress dots (done/current/upcoming).
- A single lesson stage with a large illustration, a short prompt (≤ 12 words),
  and large answer controls.
- A feedback strip below the stage: icon + text + optional star burst; no
  overlapping toast.
- A primary `Bài tiếp theo` after a correct answer; `Hoàn thành` after the third.
- A quiet `Đóng`/practice exit, always reachable.
- A completion state with a check/star stamp, “Em đã học xong ba bài!”, the seed
  and Scholar badge hand-off, and a close action.

The other two lessons are not rendered. The progress dots show what is done; the
current lesson is the first incomplete lesson in the approved order. If an old
save contains a later lesson first (legacy non-sequential save), the UI still
shows the first incomplete lesson and the completed dots; no save mutation or
migration is introduced.

### 5.2 Lesson 1 — English vocabulary

- Large carrot illustration (full colour) on the left/top.
- Prompt: `Tên tiếng Anh của củ cà rốt là gì?`
- A prominent speaker button `Nghe tên tiếng Anh` with a speaker icon, using
  `speechSynthesis` (`en-US`). Hidden if unavailable, as approved.
- Four large English word choices (`carrot`, `beet`, `potato`, `cabbage`) in a
  2×2 grid; at 1280 each target ≥ 64 px high.
- Correct: chosen card gets a check, other cards disable, feedback
  `Đúng rồi! Giỏi lắm!`, +2 stars already handled by the event.
- Wrong: friendly `Chưa đúng, thử lại nhé!`, soft wobble (removed under reduced
  motion), no penalty; stay on the lesson.
- Keyboard: native Tab + Enter/Space; no on-screen key instructions.

### 5.3 Lesson 2 — Colour recognition

- Large uncoloured carrot outline. Clicking a colour **applies that colour to the
  carrot immediately**; the selected swatch is unmistakably pressed.
- Prompt: `Cà rốt có màu gì?`; instruction `Chọn một màu để tô.`
- Four large colour targets with visible Vietnamese names (`Cam`, `Tím`,
  `Xanh lá`, `Xanh dương`) and swatches.
- Correct orange: fill orange, reveal a happy highlight, feedback, +2 stars.
- Wrong: fill the chosen colour for a short beat (or immediately under reduced
  motion), show retry, then return to the outline; the child can try again. No
  state write for a wrong answer.
- Keyboard: Tab to a colour, Enter/Space applies. This replaces the confusing
  lift/arrow/drop instruction. It preserves the approved §2.1 simplification
  (no true drag-and-drop required) while making the interaction simpler still.
  This is a decision requiring approval.

### 5.4 Lesson 3 — Shape recognition

- Prompt: `Bóng nào là củ cà rốt?`
- Three large, recognizable dark silhouettes (carrot, tomato, cucumber) as
  buttons, each ≥ 160 px at 1280.
- **No visible vegetable names** on the cards. Each button receives an
  `aria-label` from the corresponding copy key (`Cà rốt`, `Cà chua`,
  `Dưa leo`) so assistive technology can identify it.
- Correct: silhouette fills with colour/gets a check, feedback, +2 stars.
- Wrong: friendly retry, no penalty, stay on the lesson.
- Keyboard: native Tab + Enter/Space.

### 5.5 Feedback and completion

- Feedback is `role="status"` / `aria-live="polite"`, focus stays in the dialog.
- Correct feedback includes the existing chime and star burst; reduced motion
  removes travel/wobble.
- Completion uses the existing seed/Scholar rewards; no new grants. It may show
  the seed and badge copy plus a final stamp, then the close action.
- Focus order: progress (not focusable) → illustration/speaker → answers →
  next/finish → close. After advancing, move focus to the new lesson heading or
  first answer; after completion, focus the completion heading/status.

---

## 6. Factory interaction experience

### 6.1 Removal of persistent labels

- Remove the `Html` label from `Station.tsx` entirely. No text is attached to
  every machine.
- Each station gets a compact 3D state indicator:
  - current: warm sun ring/beacon + emissive accent, no text;
  - done: small green check lamp/stamp;
  - upcoming: dim numbered plate/lamp, no sentence.
- The current station remains identifiable from any angle without covering the
  machine or its process animation.
- No DOM label can show through a wall because no station labels remain.

### 6.2 Process tracker

A vertical paper rail on the left of the factory HUD (the minimap is not shown in
the factory, so this space is free):

```
┌ Quy trình 8 bước ┐
│ 1 ✓ Nhận nguyên liệu │
│ 2 ✓ Rửa              │
│ 3 ▶ Cắt              │
│ 4 🔒 Sấy             │
│ …                    │
└──────────────────────┘
```

- Eight rows, each with number, station name, and a compact state icon.
- Current row: sun background, strong edge, `aria-current="step"`, short
  education line below the name.
- Done rows: check + leaf tint; upcoming rows: lock/dim, still readable.
- Header shows `x/8 bước`.
- The rail must fit between the player card and the bottom HUD at 1280×720
  (target max height ≈ 26rem) and scale up at 1920×1080. If the eight names do
  not fit vertically, the rail scrolls internally without hiding the current
  row; the current row is always pinned/visible.
- The bottom `InteractPrompt` continues to show the E action/current action and
  the mix colour choices. The education line lives in the current row; no
  duplicate persistent line in the bottom HUD unless it adds clarity.
- Accessibility: `<section aria-label="Quy trình xưởng">`, `<ol>`, each row
  announces name/state; the current row is live-polite. No focusable controls
  in the rail.

### 6.3 Behavior preservation

- All eight steps, order, gates, animations, dry timer, mix colour choice,
  carrot consumption, box/badge grant and the exit door remain unchanged.
- Only the current station is interactable; existing `InteractPrompt` copy for
  locked/mix/dry remains.
- The tracker is read-only; clicking it does nothing.

---

## 7. Studio workspace

### 7.1 Layout

At 1280×720:

```
┌ Xưởng vẽ ───────────────────────────────────────────────┐
│ ┌──────────────────────────────────┐ ┌ Màu sáp ────────┐ │
│ │                                  │ │ [8 swatches]    │ │
│ │        large 3:2 canvas          │ │ Cỡ cọ           │ │
│ │        (≥ 640 × 427)             │ │ (•) (••) (•••)  │ │
│ │                                  │ │ Công cụ          │ │
│ └──────────────────────────────────┘ │ Tẩy  Hoàn tác   │ │
│  short hint                          │ Xóa tranh       │ │
│  status / clear confirmation         │ [Lưu tranh]     │ │
│                                      └─────────────────┘ │
│                                              Đóng        │
└──────────────────────────────────────────────────────────┘
```

- `.studio-card` width `min(100%, 76rem)`, height capped to the viewport.
- `.studio-workspace` is a two-column grid: canvas `minmax(0, 1fr)` and an
  `18rem` tool rail (at 1920, `19rem`).
- Canvas: `aspect-ratio: 3 / 2`, `max-height: calc(100dvh - 17rem)`, width
  `min(100%, 900px)`. At 1280×720 the rendered canvas is at least 640×427; at
  1920×1080 it is 900×600. The logical `CANVAS_WIDTH/HEIGHT` remains 900×600,
  so stroke coordinates, WebP export, undo and save semantics are unchanged.
- No scrollbar for the primary workspace at either required size; the tool rail
  must fit its three groups at 56 px targets. `Lưu tranh` is pinned in the
  footer so it is visible even if the rail is scrolled for 200% zoom.
- Close is a visible 56 px action, not hidden below the fold.

### 7.2 Tool groups

- **Màu sáp** — eight colour buttons in a 4×2 grid (the 18 rem rail gives each
  short Vietnamese name room), each with a large swatch and a visible
  Vietnamese name. Selected: 3 px ink border, check badge, raised paper slot;
  not colour alone.
- **Cỡ cọ** — three buttons with a dot of 8/14/22 px plus `Cọ nhỏ`, `Cọ vừa`,
  `Cọ lớn`; selected ring/check.
- **Công cụ** — `Tẩy` (toggle, pressed state), `Hoàn tác`, `Xóa tranh`
  (destructive text/edge, still friendly). `Lưu tranh` lives in the sticky
  footer action bar so the primary action is always visible even if the rail
  scrolls at 720p.
- Icons are original inline SVG (or existing NotebookIcon) with labels; no
  icon-only ambiguous action. Each target ≥ 56 px.
- The eraser is unmistakably active: label changes to `Đang tẩy` or a strong
  pressed state plus a cursor/preview change; selecting a colour or brush exits
  eraser.
- Save success: a visible green check banner `Đã lưu tranh!` near the save
  action, plus `role="status"`. Failure: `Không lưu được tranh, thử lại nhé!`
  or `Tranh quá lớn…` with a retry path; no silent failure.
- Clear: two-step confirm before clearing a non-empty sketch; cancel returns
  focus to `Xóa tranh`; confirm clears and keeps the existing undo contract.
- The canvas remains keyboard-focusable: arrow keys move the stamp cursor,
  Space stamps; pointer drawing remains pointer-based. A short hint is allowed
  under the canvas; no long keyboard tutorial.

### 7.3 Preserved contracts

`createSketch`, `beginStroke`/`addPoint`/`endStroke`, 20-stroke undo, blank-image
protection, duplicate protection, `encodePainting` WebP q0.8, 400,000-byte cap,
two-painting prune, practice save-disabled, focus trap and reduced motion remain
unchanged. Only presentation and the direct colour/brush selection state are
redesigned.

---

## 8. Gallery exhibition and visitor mode

### 8.1 Visual composition

- Panel background: warm gallery wall with paper/plaster texture, a timber
  picture rail, a skirting/floor strip, small leaf/bunting decorations and
  soft spotlight pools. All CSS/inline SVG; no external image.
- Layout: the player’s painting is the dominant central frame (≈ 40% of panel
  width, 3:2, thick warm frame + mat + brass plaque). Two sample works are
  smaller, muted frames on either side, clearly labelled `Tranh mẫu`.
- The player frame gets a ribbon/plaque `Tác phẩm của em` and the title once; do
  not repeat “Tranh của em” as both a tag and a title.
- Remove the large empty lower area; the wall fills the panel and the action
  area is a compact museum bench/plinth.
- At 720p, the wall still leaves the title/hang action and close visible; at
  1080p, frames scale up rather than leaving whitespace.

### 8.2 Actions and states

- **Before hang:** title plaque input (`Tên bức tranh`, max 24), hint, primary
  `Treo tranh`; the input is the only editable field. Enter submits; empty/too
  long is explained inline; no hang while empty.
- **After hang:** the frame receives the brass plaque and a completion stamp;
  `Đã treo tranh!` is a status, not a contradictory form label. Primary
  `Xem giấy chứng nhận` (now that it exists), secondary `Xem thành tích`, quiet
  `Đóng`. Star/confetti celebration; reduced motion static.
- Sample works remain view-only; no sample can be hung.
- Achievements/certificate open through the existing focus-safe panels.
- The certificate remains name + body + date + seal; it does not show a mutable
  painting title (Stage 9/10 decision preserved).

### 8.3 Visitor semantics for a completed gallery

- A completed gallery is **not** a practice zone. The original brief asks for a
  personal exhibition and viewing sample works; there is no replayable local
  gameplay to reset. The current clone + `Luyện tập — không treo` + “Đã treo
  tranh!” combination is contradictory.
- On approaching a completed gallery, the prompt reads `Tham quan phòng tranh`.
- E opens the normal `GalleryPanel` directly (no `PracticeChoice`, no practice
  clone, no practice header). The panel title becomes `Tham quan phòng tranh`
  when the master badge is held.
- The panel is read-only for hang state: no title form, no hang action; it shows
  the newest saved painting, sample works, achievements and certificate.
- All reads are from the durable save; no writes occur except opening existing
  panels. Durable data protection is unchanged.
- Other completed zones keep their practice behavior. The gallery-specific
  exception is documented in the amended spec and tested.
- If a new painting is saved after completion, the visitor view shows the newest
  painting as `Tác phẩm của em`; no new save field is added to freeze the hung
  painting. This is an accepted display rule.
- This is a decision requiring approval.

---

## 9. Overall visual refinement (11H)

Target: a cohesive children’s educational game, not a collection of primitives.
Work only after 11A–11G are functionally accepted.

### Character

- Rebalance head/hat/body/limb proportions for a 6–10-year-old silhouette; keep
  the three approved presets and identity colours.
- Improve the face (eyes/cheeks/mouth), hat silhouette, apron/pigment patch and
  shoe shapes.
- Improve the walk/idle/turn feel within refs: smoother arm/leg arcs, slight
  body lean/acceleration, planted foot contact; reduced motion still snaps.
- Keep the player capsule/head pivot compatible with the camera tests; update
  screenshots and any pivot constants together.

### Buildings and materials

- Refine silhouettes: school gable/bell tower, factory roof/ceiling/parapet,
  studio easel roof, gallery entrance/columns/frame, garden gate/arch.
- Add depth: window reveals, door frames, fascias/soffits, plinths, signs,
  awnings; no new collision beyond the model.
- Materials: warmer matte surfaces, slight variation in plaster/timber/roof,
  readable edge contrast; avoid a single beige wash.
- Lighting/shadows: tune the single shadow map (bias/normal bias, fit), add
  contact decals/soft grounding under the avatar and props, reduce visible
  acne/z-fighting; no mandatory postprocessing or new dependency.
- Vegetation/environment: vary tree families and canopy heights, compose bushes,
  stones, flowers and grass beside routes (not across them), improve path edges
  and horizon layers. Solid bushes/stones use the collision model.

### Landmark signage, HUD and panels

- Add code-generated canvas-text signboards using copy keys (no external font
  file): `LỚP HỌC`, `KHU VƯỜN`, `XƯỞNG BÚT MÀU`, `XƯỞNG VẼ`,
  `PHÒNG TRANH`. Use the existing rounded/system font; check Vietnamese marks.
- HUD hierarchy: one dominant objective/current action; quieter stats/map;
  consistent 18/24/32 type scale, 56 px targets, paper/ink/wax tokens; no
  competing capsules.
- Icon consistency: original 24-unit SVG stamps; add station glyphs
  (tray/drop/knife/sun/grind/mix/mould/box) and use them in the tracker; no emoji
  in shipped controls.
- Panel backgrounds: wall/bench treatments for gallery, easel/paper for studio,
  classroom board for school, process board for factory; keep the same dialog
  semantics/focus.
- Both-size composition is checked continuously; no panel exceeds the viewport
  or hides a primary action.

---

## 10. Copy changes

All new strings go in `copy.vi.ts`. Proposed keys (wording is open to approval):

| Key | Proposed Vietnamese | Use |
|---|---|---|
| `school.progress.current` | `Bài` | `Bài 2/3` |
| `school.instruction.name` | `Nghe và chọn từ đúng.` | Lesson 1 instruction |
| `school.instruction.color` | `Chọn một màu để tô.` | Lesson 2 instruction |
| `school.instruction.shape` | `Chọn bóng của củ cà rốt.` | Lesson 3 instruction |
| `school.next` | `Bài tiếp theo` | Correct-answer advance |
| `school.finish` | `Hoàn thành` | Third lesson |
| `school.complete.title` | `Hoàn thành lớp học!` | Completion |
| `school.complete.body` | `Em đã học xong ba bài và nhận hạt giống.` | Completion |
| `school.feedback.correct` | `Đúng rồi! Giỏi lắm!` | Existing key wording may stay |
| `school.feedback.retry` | `Chưa đúng, thử lại nhé!` | Friendly retry |
| `factory.tracker.title` | `Quy trình 8 bước` | Tracker header |
| `factory.tracker.done` | `Đã xong` | Row state |
| `factory.tracker.current` | `Đang làm` | Row state |
| `factory.tracker.upcoming` | `Chưa tới` | Row state |
| `studio.group.palette` | `Màu sáp` | Tool group |
| `studio.group.brushes` | `Cỡ cọ` | Tool group |
| `studio.group.actions` | `Công cụ` | Tool group |
| `studio.brush.small` / `.medium` / `.large` | `Cọ nhỏ` / `Cọ vừa` / `Cọ lớn` | Visible brush labels |
| `studio.eraserActive` | `Đang tẩy` | Active eraser |
| `studio.saveSuccess` | `Đã lưu tranh!` | Existing key may stay |
| `studio.saveFailure` | `Không lưu được tranh, thử lại nhé!` | Existing key may stay |
| `gallery.visitTitle` | `Tham quan phòng tranh` | Completed revisit |
| `prompt.gallery.visit` | `Tham quan phòng tranh` | HUD prompt |
| `gallery.playerLabel` | `Tác phẩm của em` | Player frame plaque |
| `gallery.sampleLabel` | `Tranh mẫu` | Existing key may stay |
| `gallery.exhibitionTitle` | `Triển lãm nhỏ của em` | Optional wall heading |
| `gallery.hungStatus` | `Đã treo tranh!` | Existing key may stay |
| `gallery.certificateReady` | `Giấy chứng nhận đã sẵn sàng.` | Post-hang hint |
| `sign.school` | `LỚP HỌC` | Landmark sign |
| `sign.garden` | `KHU VƯỜN` | Landmark sign |
| `sign.factory` | `XƯỞNG BÚT MÀU` | Landmark sign |
| `sign.studio` | `XƯỞNG VẼ` | Landmark sign |
| `sign.gallery` | `PHÒNG TRANH` | Landmark sign |

Rules: guide lines ≤ 12 words; no inline Vietnamese; content references keys;
numbers may be interpolated by the component. Do not change approved badge,
certificate or reward names.

---

## 11. Test strategy and acceptance model

A passing gameplay E2E suite is **not** sufficient evidence. Stage 11 verifies
four independent contracts:

### 11.1 Physical contract (unit + integration)

- Traversal: step-up/down, max step, no floating, no save-y change.
- Solver: sprint, diagonal, thin wall, two-collider corner, overlap, slide,
  exact boundary, non-finite input.
- Model audit: unique IDs, class coverage, renderer coverage table, walkable
  heights, anchors clear, route BFS, factory enclosure.
- Camera: rung math with radius, volume clamp, 360° ray grid, ceiling, floor,
  non-finite; no camera outside room.

### 11.2 Browser contract (Playwright)

- Real keyboard routes from plaza to every zone and back; no hook mutation.
- Wall/corner/prop boundary checks using read-only `playerPosition` plus the
  model’s distance oracle.
- Step traversal read through `playerPosition().y`.
- Camera 360° at corners/interactions; read-only `cameraPosition`,
  `cameraDistance`, `cameraMode`; screenshots.
- Every reported defect captured before and after at 1280×720 and 1920×1080.
- Redesigned panels: mouse and keyboard, wrong/correct feedback, completion,
  clear confirm, save success/failure, gallery hang/visit, focus trap/restore.
- Full journey and practice isolation remain clean; no console errors.

### 11.3 Visual/aesthetic contract (human)

- Before/after evidence with the same view/pose at both sizes.
- The evidence set covers every E01–E14 item plus the new UI states.
- A human signs off the art direction; automated pixel diffs are not introduced
  because the camera/lighting varies by GPU and the project has no baseline
  image gate.

### 11.4 Regression contract

- `npm run verify` (typecheck, lint, coverage ≥ 90% for `game/**`, new
  `collision/**`, `stepPlayer`, camera pure modules, build).
- Full `npx playwright test` (hooks + production), asset audit, bundle check,
  diff check, benchmark report.
- Save/reload/reset, practice byte-identity, reward ledger, copy guard,
  accessibility and reduced-motion paths.

### 11.5 New read-only hooks

Add to `TestHooksApi` (hooks build only; absent in production):

```ts
playerPosition(): Vec3          // already exists, now includes step y
cameraPosition(): Vec3
cameraDistance(): number
cameraMode(): 'third' | 'close' | 'first'
```

Optionally `collisionModelVersion()` for evidence; no mutation hooks. The
production-hooks spec asserts the whole object is absent.

---

## 12. Performance, assets and accessibility

- No external asset/font/model/audio; `registry.json`/`CREDITS.md` unchanged.
  Code-generated geometry and canvas signs are not registry files.
- Merge new static geometry; use instances for repeated props; keep draw calls
  in the existing warning band and record any change in `docs/perf-report.md`.
- Camera uses 3–5 rays per frame, negligible CPU; debug overlay is dev/test
  only.
- Keep one 1024 shadow map; tune bias/contact decals rather than adding a second
  shadow pass.
- All new controls ≥ 56 px, visible focus, native semantics, labelled groups,
  reduced-motion path, no color-only state, no keyboard trap, no text through
  walls.
- 200% zoom check: the redesigned school/studio/gallery panels must not clip a
  primary action; capture at 640×360 where relevant.

---

## 13. Risks and rollback

| Risk | Mitigation |
|---|---|
| New colliders block a required anchor/route | Model audit + BFS + real keyboard route; adjust props/anchors with approval |
| Step-up changes spawn/camera/save | y is derived and not persisted; spawn unchanged; dedicated tests |
| Camera volume causes excessive zoom/first-person | Tune volume/clearance against both-size 360° evidence; preserve ladder |
| UI rewrite breaks reward/focus/practice | Keep event routing; extend existing tests; no save writes from panels |
| Gallery visitor change breaks revisit tests | Update spec/tests; keep other zones' practice; durable read-only proof |
| Visual scope creep | 11H timeboxed to the audit list; no new assets/dependencies |
| Performance regression | Merge/instance, benchmark, record; no frame-time CI gate |
| Flaky E2E on software GL | Closed-loop conditions, per-file timeouts, one worker; no fixed waits |

Rollback: work on an isolated `ecocrayon-stage-11` worktree from `stage-10`.
Every task is a focused commit. If a change is rejected, revert that commit or
reset the branch to `stage-10`; existing worktrees and tags are untouched. Do not
merge to `master`, force-push, or tag a partially verified stage.

---

## 14. Decisions requiring human approval

1. **Movement amendment:** introduce solid/walkable/overhead/camera-only
   classification, derived player Y and 0.30 m step-up. No jump/gravity.
2. **Camera amendment:** camera radius/clearance, three-ray sweep, factory
   ceiling + keep-inside volume, avatar hide under 1.8 m with an optional
   1.8–2.2 m fade. Keep approved
   pitch/yaw/zoom ranges and pointer-lock/drag behavior.
3. **Factory spawn:** keep `FACTORY_SPAWN` and allow a close/first-person arm at
   the doorway; do not move the spawn without a separate approval.
4. **School colour interaction:** direct click-a-colour-to-fill instead of
   lift/arrow/drop; no true drag-and-drop (approved §2.1 simplification).
5. **School shape lesson:** hide visible vegetable names; use `aria-label` for
   accessibility.
6. **Gallery visitor semantics:** completed gallery opens `Tham quan phòng
   tranh` directly, not practice; no clone, no hang form. Other zones keep
   practice.
7. **New Vietnamese copy** in §10, including the completion/visitor wording.
8. **UI layouts:** school single-stage, factory left process rail, studio
   sidebar workspace, gallery exhibition wall (see mockups).
9. **Visual baseline reopening:** Stage 11H may refine the Stage 8/9 3D/UI
   presentation within the approved art direction; no external assets/fonts.
10. **Test hooks/debug:** add read-only camera hooks and a dev/test-only
    collision overlay; production excludes both.
11. **Execution method:** subagent-driven (recommended for this many
    independent tasks) or native execution after plan approval.
