# ECOCRAYON WORLD — Design Specification v0.4 (corrected for execution)

**Status:** approved v0.3 + independent-review corrections applied. No code, scaffold, or dependency install has happened.
**Date:** 2026-12-10
**Source brief:** `docs/REQUIREMENTS.md`
**Target:** desktop-first 3D educational web game, Vietnamese children 6–10.

> **Corrections applied in v0.4:** greenfield save is version 1 with no legacy
> migration; paintings live outside frequently persisted game state; factory
> colour is transient because it does not affect later gameplay or the box;
> practice mode resets only the entered zone and is available from Stage 3;
> the camera never sits beyond an obstruction at any rung; E2E uses a read-only
> hook, a steering helper, and two Playwright projects; the HUD exposes item
> hand-offs; eight development stages and the F1–F8 factory split are preserved.
> Requirements simplified or deferred are listed explicitly in §2.1.

---

## 1. What this build is

A single-session, desktop-first 3D game a stakeholder can play end to end in
**12–15 minutes**, demonstrating the full educational chain:

> School → Garden → Factory → Studio → Gallery

The child learns about a vegetable, grows and harvests it, walks every step of
turning it into an ECOCRAYON box, draws with that box, and exhibits the drawing.

It is a pitch demo with a **production-shaped foundation**: no accounts or
backend, but module boundaries, typed content, versioned saves, invariants, and
tests where the logic lives.

### Success criteria

1. A first-time player needs no explanation beyond on-screen prompts.
2. Every zone visibly hands an object to the next: seed → carrot → crayon box → painting.
3. The reference machine holds the performance targets in §10.
4. A new zone or lesson is data plus one component; the engine is untouched.
5. The journey is completable with the keyboard alone, except freehand mouse
   strokes — a keyboard stamp mode covers that (§8).

---

## 2. Scope

| In MVP | Deferred |
|---|---|
| PLAZA hub; SCHOOL, STUDIO, GALLERY panels; GARDEN plot and FACTORY room in 3D | Recycle Center, Nature Lab, Library, Home |
| Walk/run, third-person camera with obstruction handling, proximity interact | Jump, combat, physics engine |
| 3 lessons, 1 carrot crop, 8-station factory, canvas drawing | Second vegetable, real-time growth, weeds/pests |
| **5 badges, 1 certificate** (§14), stars, green points | 1 badge, 3 certificates (§14) |
| Versioned save, revisit, reset | Daily quests, sharing, accounts |
| Demo panel and test hooks in dev/demo builds only | Backend, multiplayer, moderation |

**Anti-goals:** a large empty map; wall-clock waiting; a zone longer than 4
minutes; punishing wrong answers; any gate that blocks the next step; real
money; personal data; free-text chat.

Counts above are canonical and repeated nowhere else except §14.

### 2.1 Requirements simplified or deferred

The brief remains the product source, but the MVP is deliberately narrower.
These reductions are approved scope, not omissions to discover late:

| Brief item | MVP treatment | Reason |
|---|---|---|
| XP as a separate currency | Folded into stars; level = `floor(stars / 6) + 1` | One visible progression number is clearer for 6–10. |
| Avatar hair/face/outfit/accessories | Three presets + display name | Cost; the avatar is not a learning objective. |
| Cosmetic/item unlocks | Deferred; badges and stars remain | Needs an inventory/economy loop beyond the pitch. |
| “Tô màu tranh có sẵn” | Deferred; freehand + keyboard stamp only | The drawing tool is already a full 3-minute zone. |
| True drag-and-drop lessons | Mouse click/tap select-then-place; keyboard lift/arrow/drop | Same learning task with a simpler, accessible input. |
| Nutrition and environment lessons | Deferred; green points still reward watering | Recycle/Nature Lab are later expansions. |
| 3D guide characters (five NPCs) | Guide bubble + panel host text | Voice/animation cost; the learning chain is unchanged. |
| Recycle Center, Nature Lab, Library, Home | Deferred | Out of MVP scope, as in §15. |
| Seasonal events, sharing, moderation | Deferred; needs backend | Explicitly out of scope. |

---

## 3. Technology stack

| Layer | Choice | Verified |
|---|---|---|
| Build | Vite + TypeScript | — |
| UI | React 19 | — |
| 3D | three.js, `@react-three/fiber` 9, `@react-three/drei` | Fiber 9 pairs with React 19 (`react >=19 <19.4`), `three >=0.156` |
| State | Zustand + `persist` | Version 1 only; a version mismatch is discarded, not migrated. `createJSONStorage` does not validate, so a custom validating `PersistStorage` is required. |
| Drawing | Canvas 2D API | — |
| Unit tests | Vitest (v8 coverage) | reads the Vite config; `v8` default |
| E2E | Playwright (Chromium) | Project-level `webServer`; one hooks build on 4173, one production build on 4174 |
| Asset audit | Vitest + TypeScript script | §11 |

**Not used:** physics engine, animation-state library, UI kit, router, backend, auth.

**Dependency policy:** pin majors, commit the lockfile, verify any new API
through Context7, no package over ~100 KB gzipped unless it replaces code we
would otherwise write.

---

## 4. Architecture

```
src/
  app/        App shell, scene switch, PanelHost, providers, error boundary
  engine/     3D only — no game rules, no React state per frame
    village/   Village.tsx, HeroBuilding.tsx, GardenPlot.tsx, ZoneTrigger.tsx
    factory/   FactoryRoom.tsx, Station.tsx, MachineFx.tsx
    player/    stepPlayer.ts (pure) + Player.tsx (useFrame, refs only)
    camera/    CameraRig.tsx, clampCamera.ts (pure + clampCameraHeight)
    collision/ colliders.ts (data) + resolve.ts (pure)
    assets/    useRegisteredAsset.ts (validates against registry in dev)
  game/       rules and state only — no three imports
    store.ts, persist.ts, paintings.ts, rewards.ts, invariants.ts
    practice.ts (sandbox clone + per-zone reset)
    session.ts (ephemeral panel/locked-attempt/practice store, not persisted)
    data/      vegetables.ts, lessons.ts, factoryProcess.ts, copy.vi.ts
  ui/         DOM only — no three imports
    hud/       ObjectiveBar, StatsBar, InventoryStrip, MiniMap, InteractPrompt
    zones/     SchoolPanel, StudioPanel, GalleryPanel
    common/    Button, Card, GuideBubble, StarBurst, ProgressDots
    screens/   Title, AvatarSetup, BagPanel, Pause, Certificate, Credits, DevPanel
  assets/     registry.json, CREDITS.md, models/, textures/, audio/, fonts/
```

### Hard rules

1. `engine → game` only through store actions/events. `game` and `ui` never
   import `three`; `game` never imports `ui` or `engine`; `engine` never
   imports `ui`. ESLint enforces every direction.
2. Per-frame code mutates refs with `delta`. **No `setState` in `useFrame`.**
   State changes only on discrete events.
3. Rules are pure: `advance(state, event)`, `award(state, rewardId)`,
   `assertInvariants(state)`.
4. Content is data; adding a lesson or vegetable touches no engine file.
5. Every asset is registered before it is imported (§11).
6. Painting image data lives in a dedicated storage key, never in the
   frequently persisted game save. The save holds painting metadata only.

---

## 5. Location vs quest — two independent axes

```ts
world: {
  sceneId: 'village' | 'factory'
  positions: { village: Vec3; factory: Vec3 }
  unlockedZones: ZoneId[]        // monotonic
}
quest: { chapter: 'intro'|'school'|'garden'|'factory'|'studio'|'gallery'|'complete' }
```

### Rules

- **Quest completion never teleports the player.** It unlocks a zone, updates the
  objective, and the guide points the way.
- Entry is gated by `unlockedZones`, not by `quest.chapter`.
- `quest.chapter` advances only from the event that satisfies the current
  objective, never from entering a room.
- The objective is derived: `objectiveFor(state)`. Not stored.
- Free roam from the moment a zone unlocks; after `complete`, all zones are open.

### Unlock and entry matrix

| Zone | Unlocked by | Kind | Entry | Revisit |
|---|---|---|---|---|
| PLAZA | start | village hub | walk in | always |
| SCHOOL | start | 2D panel | E at door | yes |
| GARDEN | 3 lessons done | outdoor 3D plot in village | walk through open gate | yes |
| FACTORY | first harvest | 3D interior scene | E at door, fade, spawn inside | yes |
| STUDIO | crayon box made | 2D panel | E at door | yes |
| GALLERY | painting saved | 2D panel | E at door | yes |

The initial save has `unlockedZones: ['plaza', 'school']`. Plaza is always open;
the other entries are added monotonically. Locked zones show a closed gate and a
sign — never a dead end that looks broken.

### Revisit and practice mode

A completed zone offers **practice mode** at its door alongside normal entry:
the prompt presents two keyboard-reachable actions, **Vào** and **Luyện tập**.
Practice is isolated by construction (§7.3): the durable save is deep-cloned,
the entered zone's local progress is reset inside the clone, all actions run
against the clone, and the clone is discarded on exit. Practice cannot consume
persistent inventory, duplicate a reward, change unlocks, or move the quest
chapter — not by discipline, but because no code path writes to the durable
store. Normal entry stays available, so the studio can save a second painting
before the work is hung.

Per-zone reset rules (clone only):

| Zone | Reset in the clone | Why replay works |
|---|---|---|
| School | `lessonsDone = []` | Answers replay; `awarded` still blocks new stars/badges. |
| Garden | `planted=false`, `waterings=0`, `seeds=1` | Planting/waters/harvest replay; carrot grant is already in `awarded` and INV1 blocks a second. |
| Factory | `factoryStepsDone=[]`, `carrots=1` | All eight stations replay; box/badge grants are already in `awarded`. |
| Studio | Drawing allowed but save disabled; no save mutation | Practice art is session-only. |
| Gallery | View-only; hang disabled | Certificate already issued. |

Exiting practice restores the pre-entry position and scene. It never teleports
the player to the plaza; the no-teleport rule in §5 still applies.

---

## 6. World, scenes, movement, camera

### Village (scene `village`)

- Flat, compact, 60 × 60 units (~25 s to walk across, ~60 s to tour). Plaza
  center, five buildings around it.
- Open paths, no jump, soft world-bound fence.
- Garden plot lives *in the village*: fenced beds, watering can, growth meshes.
  No second scene, no loading.
- Instanced vegetation, merged building geometry, flat materials.

### Factory (scene `factory`)

- One interior room, 14 wide (x ∈ [−7, 7]) × 10 deep (z ∈ [−5, 5]), eight
  stations along a line, door back at `z = 5`.
- Kept mounted and hidden after first load for instant re-entry.
- Player spawns at the door at `{ x: 0, z: 4.4, yaw: π }`; camera behaves
  identically to the village.

### Panels (school, studio, gallery)

Full-screen DOM over a frozen 3D backdrop; `frameloop` stops while open.

### Movement

For the Stage 2 UX checkpoint, the [approved UX amendment](2026-12-12-ecocrayon-stage-2-ux-design.md) supersedes the control and HUD behavior described here where they differ.

| Property | Value |
|---|---|
| Collision | circle r 0.4 in XZ |
| Walk / run | 3.2 / 6.0 u/s |
| Accel / decel | 20 / 25 u/s² |
| Ground | flat, y = 0 |
| Jump | none |

`stepPlayer(prev, input, dt, colliders, bounds)` returns position, velocity,
heading. `dt` is clamped to `MAX_DT = 0.05` inside the pure function. Velocity
integration uses the average of previous and next velocity (trapezoidal), so
below the clamp the result is frame-rate independent. Resolve X then Z for wall
sliding, then clamp to bounds. Pure and tested.

### Camera

- Pivot at head height 1.4. Spring arm, default 3.5 m.
- Pitch −10°…55°; wheel distance 1.2…6 m.
- One raycast per frame from pivot to the desired point against
  `cameraBlockers` (buildings, machines, fences; foliage excluded).
- Ground clamp y ≥ 0.4; near plane 0.1.
- Auto-align yaw behind movement after 0.5 s; manual drag suppresses it for 2 s,
  so keyboard players never orbit.
- Zoom in fast (~0.1 s), out slow (~0.4 s).

#### Obstruction closer than the minimum

v0.2 clamped to 1.2 m, which still put the camera inside a wall 0.5 m away.
v0.4 defines an explicit ladder. `clampCamera(desired, hitDistance)` returns
`{ distance, hidePlayer, mode }`; the rig supplies the pivot and applies
`clampCameraHeight(y)` before rendering:

| Nearest obstacle `d` | Camera distance | Player mesh | Mode |
|---|---|---|---|
| `d ≥ 1.5` | `min(desired, d − 0.3)` | visible | `third` |
| `0.9 ≤ d < 1.5` | `max(d − 0.1, 0.4)` | visible | `close` |
| `0.4 ≤ d < 0.9` | `0.4` | hidden | `close` (over-head) |
| `0.15 ≤ d < 0.4` | `0.15` | hidden | `first` |
| `d < 0.15` | `0` (pivot, no forward offset) | hidden | `first` |

Additional rules:

- The camera is **never** placed beyond the hit distance, at any rung. The
  `< 0.15` rung returns `0`, not `0.1`, precisely because `0.1` would sit behind
  an obstacle closer than 0.1.
- In `first`, the player is hidden and a 150 ms vignette masks the switch.
- Backing into a wall therefore degrades to a first-person view rather than
  showing the inside of geometry.
- Transitions between rungs are damped, not snapped, except the 150 ms vignette.
- Every rung, the inclusive boundaries, and `clampCameraHeight` are pure-function
  test cases; the raycast itself is integration.

### Interaction

Nearest trigger within 2.2 m and inside a 90° total facing cone (half-angle
`Math.PI / 4`). HUD pill "Nhấn E để …". Garden prompts sit at the bed and the
can; factory prompts at each station. At the garden bed and can, facing is
ignored within 0.6 m because the avatar can stand on the point and its bearing
is unstable; zone doors keep the full cone. (Stage 4 execution clarification,
2026-12-13.)

---

## 7. State, invariants, rewards, practice isolation

```ts
interface SaveState {
  version: 1
  player: { name: string; preset: 0 | 1 | 2 }
  world: {
    sceneId: 'village' | 'factory'
    positions: { village: Vec3; factory: Vec3 }
    unlockedZones: ZoneId[]
  }
  quest: { chapter: Chapter }
  inventory: {
    seeds: 0 | 1
    carrots: 0 | 1
    crayonBoxes: 0 | 1
    planted: boolean
    waterings: 0 | 1 | 2 | 3
  }
  progress: { lessonsDone: LessonId[]; factoryStepsDone: FactoryStepId[] }
  rewards: { stars: number; greenPoints: number; badges: BadgeId[]; awarded: string[] }
  paintings: { id: string; title: string; createdAt: number }[] // metadata only
  settings: { muted: boolean; volume: number; reducedMotion: boolean }
  flags: { certificateSeen: boolean; creditsSeen: boolean; certificateAt: number | null }
}
```

### 7.1 Invariants (checked in dev and in tests)

| ID | Invariant |
|---|---|
| INV1 | `seeds`, `carrots`, `crayonBoxes` are each 0 or 1 |
| INV2 | `planted ⇒ seeds === 0`; `waterings > 0 ⇒ planted` |
| INV3 | `waterings === 3` ⇒ harvest available; harvest sets `carrots = 1`, `waterings = 0`, `planted = false` |
| INV4 | factory cannot start without `carrots === 1`; the carrot is consumed exactly once at step 1 |
| INV5 | `factoryStepsDone` is a prefix of the fixed 8-step list |
| INV6 | `quest.chapter` is monotonic |
| INV7 | every applied grant id is in `awarded` |
| INV8 | `paintings.length <= 2`; painting ids are unique; every image under `ecocrayon-paintings-v1` is WebP |
| INV9 | `unlockedZones` only grows |
| INV10 | practice mode leaves the durable state byte-identical |
| INV11 | `certificateAt` is set iff `badge.master` is in `badges` |

### 7.2 Idempotent rewards

```ts
award(state, id): SaveState   // same state if id ∈ awarded
```

All badges, stars, green points, and item grants flow through one function.
Replaying an event re-fires the handler; `award` ignores it. Item grants are also
guarded by INV1 even if `awarded` were lost.

`advance(state, event)` is the only quest router. `GameEvent` is closed:
`TUTORIAL_DONE`, `LESSON_ANSWERED`, `PLANTED`, `WATERED`, `HARVESTED`,
`FACTORY_STEP`, `PAINTING_SAVED`, `PAINTING_HUNG`. Only the lesson, factory,
painting-save, and hang variants carry payloads; the painting save is
metadata-only and idempotent by painting id.

### 7.3 Practice isolation

```ts
// game/session.ts — ephemeral, never persisted
session: {
  mode: 'quest' | 'practice'
  practice: SaveState | null
  practiceZone: ZoneId | null
  practicePrompt: ZoneId | null
  practiceReturn: { sceneId: 'village' | 'factory'; position: Vec3 } | null
  panel: PanelId | null
  lockedAttempt: ZoneId | null
  frameloop: 'always' | 'never'
}
```

- `practicePrompt` is the completed zone currently offering the **Vào** /
  **Luyện tập** choice; `practiceReturn` is the pre-entry pose restored by
  `exitPractice()`.

- Entering practice: `practice = structuredClone(durable)`, then apply the
  per-zone reset from §5. The reset runs only on the clone.
- A single `useActiveSave()` selector returns `practice ?? durable`; components
  and actions use it. No component reads the durable store directly except the
  persist middleware and the dev assertion.
- Practice dispatches through `advancePractice(state, event, zone)`, which
  applies the zone-local reducer without the chapter-monotonicity guard of
  quest mode. This is what lets a completed chapter replay; `award` still blocks
  duplicate stars, badges, and item grants, and `quest.chapter` /
  `world.unlockedZones` stay frozen at the durable values.
- The persist middleware is attached to the durable store only, so the clone is
  structurally incapable of reaching storage.
- Exiting restores the pre-entry pose from `practiceReturn`; a reload discards
  the clone and boots from the last durable save position.
- Drawing in practice is allowed but not savable; the button reads "Luyện tập —
  không lưu".
- Dev assertion after exit: `deepEqual(durableBefore, durableAfter)`.
- Tests: enter practice for each completed zone → replay its full flow → exit →
  durable state deep-equals the pre-entry snapshot; rewards, unlocks, chapter,
  and inventory all unchanged; `localStorage` writes never fire for the clone.

### 7.4 Persistence

Greenfield policy: **version 1, no migration.** There is no earlier released
save, so no `migrate` path is written. A stored version mismatch, malformed
JSON, or an invalid shape is discarded and replaced by `initialSave()`; it never
throws.

`name: "ecocrayon-save"`, `version: 1`, `partialize: (s) => s.state`, and the
matching `merge` that puts the hydrated value back under `state`; a custom
validating `PersistStorage` (the stored envelope is `{ state: SaveState, version: 1 }`).
Only `SaveState` is persisted — never camera, velocity,
animation, open panel, session, or painting image data. `createJSONStorage` does
not validate, so `persist.ts` parses and validates before returning state.
Position is written on scene change and zone exit, and restored on reload.

Paintings: metadata lives in `SaveState`; image data lives under the separate key
`ecocrayon-paintings-v1` through `game/paintings.ts`. Max 2, WebP q0.8, 400 KB
per image, size guard. Saving a painting writes the painting key once, prunes
image data for metadata that fell out of the cap, and does not rewrite the main
save on every game action. Reset clears the painting key along with the save.
On quota failure keep the image in memory, leave the metadata unchanged, and
show a clear message.

---

## 8. UI, input, accessibility

### Visual language

Chunky rounded cards, 24 px radii, soft shadows, high contrast, 56 px minimum
target, one accent action per screen. Palette in `theme.ts`: leaf `#4CAF50`,
sun `#FFC93C`, sky `#4FB3E8`, carrot `#F58220`, cream `#FFF8E7`, ink `#2E3A2F`.

### HUD

Avatar/name/level top-left; stars and green points top-right; item strip
(seeds / carrot / crayon box) directly under the stats; objective pill
bottom-center; SVG minimap bottom-left; map/bag/settings right; interact prompt
on proximity. The bag opens a `BagPanel` listing inventory, badges, and painting
metadata. Item changes are visible immediately so every hand-off is legible.

### Input matrix — the claim that is actually true

| Action | Keyboard | Mouse |
|---|---|---|
| Move | WASD / arrows | — |
| Run | Shift | — |
| Interact / confirm | E or Enter | click |
| Camera orbit | auto-align at the original checkpoint; see the [UX amendment](2026-12-12-ecocrayon-stage-2-ux-design.md) | drag |
| Camera zoom | `-` / `=` | wheel |
| Menus, panels | Tab / arrows / Enter / Esc | click |
| Lesson answers | Tab, arrows, Enter | click |
| Match/place lessons | focus item → Enter to lift → arrow → Enter to drop | click item, click target |
| Drawing | arrow-key cursor, Space stamps | freehand, palette |
| Pause | Esc | button |

**The whole journey is completable with the keyboard alone.** Freehand drawing
needs a pointer; the keyboard stamp mode lets a keyboard-only player finish the
painting task and earn the certificate.

- 3 px focus ring, logical tab order, focus trapped in overlays.
- `aria-live="polite"` for the objective and for correct/incorrect feedback.
- Every icon button has a text label.
- Feedback is icon + text, never colour alone.
- Reduced motion removes camera shake, confetti travel, and zoom transitions.
- Keyboard movement is ignored while an input, textarea, or panel has focus; `E`
  interact is edge-triggered and ignores auto-repeat.
- The Dev panel is available only when `VITE_TEST_HOOKS` is set; the shortcut is
  `Ctrl+Shift+D`, and production builds contain neither the panel nor the
  shortcut listener.

### Feedback and text

Success: chime, star flies to the counter, confetti, one guide line. Failure:
soft wobble and "Thử lại nhé!" — no red X, no buzzer, no lost stars.
Vietnamese only in `copy.vi.ts`; guide lines ≤ 12 words, icon beside each.

### Screens

Title, Avatar setup, World + HUD, School, Studio, Gallery, Achievements,
Certificate, Pause/Settings, Credits, Dev panel (build-gated).

---

## 9. Zone mechanics

| Zone | Verb | Flow | Budget |
|---|---|---|---|
| School | Answer | 3 cards | 2.5 min |
| Garden | Plant / water | 3D bed, 3 waterings, harvest | 2 min |
| Factory | Operate | 8 stations in the room | 3 min |
| Studio | Draw | canvas, palette, stamp mode | 3 min |
| Gallery | Hang | title, hang, certificate | 1.5 min |

No zone over 4 minutes; total 12–15 including walking.

### School (panel)

English name (4 choices, `speechSynthesis` hidden if unavailable), colour match
(keyboard-friendly), silhouette. Wrong answers nudge and retry, no penalty.
Each correct answer awards +2 stars; all three award the seed and the Scholar
badge and open the garden.

### Garden (3D, in the village)

- E at the bed plants; a seed mesh drops in with a short animation.
- E at the can, or at the bed while carrying it, waters.
- Each watering advances a 3D stage: mound → sprout → leafy → ready, 0.6 s pop.
- E harvests: a carrot arcs to the HUD counter; the bed empties.
- Replanting is allowed in practice mode; no second carrot is granted.

### Factory (3D interior, eight stations)

Walking the line teaches the process; each station is one interaction plus a
machine animation. All eight processes from the brief are preserved:

| # | Station | Action | Educational line |
|---|---|---|---|
| 1 | Nhận nguyên liệu | drop carrot on the tray | Rau củ sạch được chọn làm nguyên liệu màu |
| 2 | Rửa | press E, spray | Loại bỏ đất cát trước khi chế biến |
| 3 | Cắt | press E, slices | Cắt nhỏ giúp sấy đều |
| 4 | Sấy | press E, 2 s bar | Giảm nước để bảo quản và xay mịn |
| 5 | Xay & lọc | press E, powder | Lấy phần bột màu mịn |
| 6 | Trộn sáp | choose colour, press E | Bột màu trộn với sáp ong theo công thức |
| 7 | Đổ khuôn & nguội | press E, fill, 1.5 s cool | Hỗn hợp đông thành cây sáp |
| 8 | Đóng gói | press E, box closes | Xếp sáp vào hộp giấy, hoàn thiện ECOCRAYON |

Only the current station is interactable; the rest read "Chưa tới bước này".
Eight dots always visible. Duplicate presses ignored (INV5). Step 8 awards the
box and unlocks the studio.

Station 6's colour choice is **transient UI state**: it changes the pot and
machine animation but does not affect later gameplay or the resulting crayon
box, so it is deliberately not persisted and not part of `factoryStepsDone`.
This keeps INV5's fixed prefix intact.

### Studio (panel)

900×600 canvas, DPR-aware. Eight crayon colours from the box; brushes 6/14/26;
eraser; clear; undo with one snapshot per completed stroke (max 20 strokes);
keyboard stamp mode. Save → WebP, image data written to `game/paintings.ts`,
metadata to `SaveState`. The save button is disabled in practice.

### Gallery (panel)

Wall of frames, the player's painting centred, two system samples. View, title
(max 24 chars), "Treo tranh" → master badge + certificate + confetti. The
certificate date is `flags.certificateAt`, set once on hang, and
`flags.certificateSeen` is set when the certificate is first viewed.

---

## 10. Performance — targets, not blind CI gates

**Reference machine:** laptop, Intel Iris Xe or equivalent integrated GPU,
1920×1080, Chrome stable, production build served locally.

### 10.1 Release targets (measured, reported, not auto-failing CI)

| Metric | Target | Measurement |
|---|---|---|
| Median frame time | ≤ 16.7 ms | rAF deltas over a 60 s scripted route |
| p95 frame time | ≤ 20 ms | same run |
| Average FPS | ≥ 55 | same run |
| Draw calls | ≤ 80 | `renderer.info.render.calls`, 5 samples |
| Visible triangles | ≤ 150 k | `renderer.info.render.triangles` |
| JS heap after full journey | < 150 MB | memory panel |
| First interactive (local, cold cache) | ≤ 3 s | performance panel |
| Zone panel open | ≤ 300 ms | click → first paint timestamps |
| Long tasks during transition | none > 200 ms | performance panel |

These are optimisation targets validated in Stage 10 on the reference machine
(after the Stage 8–9 visual work). A miss does not fail CI: it produces a report
and a decision — optimise, or change the default quality setting, or adjust the
target with a recorded reason.
Headless CI runners are not a valid basis for frame-time claims and are not used
as one.

### 10.2 CI-enforced budgets (deterministic)

| Budget | Gate |
|---|---|
| Total transfer (JS + GLB + fonts) | ≤ 6 MB gzipped, build output |
| Per-asset size | ≤ 1.5 MB per GLB |
| Draw calls in the fixed benchmark scene | reported as an artifact, warned above 80 |
| Asset registry completeness | hard fail (§11) |

Techniques: `InstancedMesh` vegetation, merged building geometry, one 1024 shadow
map with a tight frustum, fog culling, DPR clamp 2, `frameloop` stopped in
panels, lazy-loaded panel chunks, GLBs preloaded behind the title.

Quality toggles if a demo laptop struggles: shadows off, DPR 1.5.

---

## 11. Asset registry

`src/assets/registry.json`, one entry per asset:

```json
{
  "id": "prop.tree.round",
  "file": "models/tree_round.glb",
  "source": "https://example.com/pack",
  "author": "Author name",
  "license": "CC0-1.0",
  "attributionRequired": false,
  "retrieved": "2026-12-10",
  "sha256": "…"
}
```

- `src/assets/CREDITS.md` is generated by `scripts/credits.mjs` from the registry;
  an in-app Credits screen renders the same registry list.
- A Vitest test walks `src/assets/models|textures|audio` and fails on a missing
  entry, an unknown licence, or a hash mismatch.
- `useRegisteredAsset(id)` resolves paths through the registry; typos fail in dev
  with a clear message. `assetUrl(id)` uses Vite `new URL(..., import.meta.url)`
  so paths survive hashing.
- Hero buildings and the player character are code-generated and recorded as
  `generated.*`; no character GLB is required. `PROJECT-OWNED-UNLICENSED` is
  an internal registry designation reserved for original project-authored
  generated assets. It grants no external permission and establishes no
  open-source project licence. Record `ECOCRAYON WORLD` as the author, a
  `project:`-prefixed repository-relative source, and the SHA-256 of the
  checked-in descriptor. Third-party assets cannot use this designation;
  they require a known licence, source, attribution metadata, and SHA-256.
- The final licence audit is a Stage 10 exit criterion. Every asset-changing
  stage, including Stage 8, also runs `npm run audit:assets`.

---

## 12. Testing

### 12.1 Vitest — logic, no WebGL

| Target | Cases |
|---|---|
| `stepPlayer` | accel/decel, diagonal, dt independence below clamp, dt clamp, wall slide, bounds |
| `resolve` | circle–AABB, circle–circle, corner, no-op, legal start positions |
| `clampCamera` | every rung including `< 0.15` and boundaries; `clampCameraHeight` |
| `advance` | every event on every chapter; illegal transitions rejected |
| `award` | idempotency, duplicates, item guard, badge guard |
| `invariants` | INV1–INV11, including a fuzz pass over random event sequences |
| practice | each zone resets only its clone; durable byte-identical; no storage writes |
| persistence | corrupt JSON, missing keys, version mismatch, quota failure; no migrate |
| paintings | separate key, WebP guard, 2-painting cap, metadata-only save |
| Factory | prefix enforced, no skipping, duplicate press ignored, colour transient |
| Garden | watering clamps, harvest prerequisites, replant in practice, rewards |
| Lessons | scoring, retry, keyboard path |
| Registry | every asset registered, licence known, hash matches, CREDITS generated |

Coverage gate ≥ 90% on `src/game/**`, `src/engine/collision/**`,
`src/engine/camera/clampCamera.ts`.

### 12.2 Playwright — closed-loop, no fixed waits

Movement tests never assume how long a key must be held. A helper reads
position and camera yaw from the dev-only **read** hook, presses the two
camera-relative keys that point at the target, polls every frame, and releases
when the waypoint is within tolerance:

```ts
// tests/e2e/helpers/walk.ts
export async function walkTo(page: Page, target: { x: number; z: number }) {
  await page.keyboard.down('KeyW') // replaced by the computed W/A/S/D pair
  try {
    await page.waitForFunction(([tx, tz]) => {
      const p = window.__ECOCRAYON__?.playerPosition() // dev build only
      return !!p && Math.hypot(p.x - tx, p.z - tz) < 0.9
    }, [target.x, target.z], { timeout: 20_000 })
  } finally {
    await page.keyboard.up('KeyW')
  }
}
```

The real helper computes the desired world direction from the target vector,
reads `cameraYaw()`, picks the W/S and A/D pair whose 45° quadrant matches, and
recomputes each poll. It never mutates game state.

- Hook API: `playerPosition(): Vec3`, `cameraYaw(): number`,
  `snapshot(): SaveState` (deep clone), and `chapter(): Chapter`. All are
  read-only. `window.__ECOCRAYON__` is injected only when
  `VITE_TEST_HOOKS=1`; a `src/test-hooks.d.ts` declares it.
- No `waitForTimeout` for gameplay; every wait is a state predicate
  (objective text, step index, badge in HUD).
- Waypoints live in the test helper, not in the app. The full journey starts
  from a clean save and uses no stage jumps, grants, or teleports. Segment specs
  may seed a valid current-version save through `addInitScript`; they still navigate.
- The hook only reads; it cannot mutate.
- Movement is frame-rate independent below the clamp, so the closed loop removes
  the remaining timing assumption.
- Reduced motion is on in the test profile.
- Two Playwright projects: `chromium-hooks` builds with `VITE_TEST_HOOKS=1` and
  serves 4173; `production` builds without hooks and serves 4174. Each project
  declares its own `webServer` and explicit `use.baseURL`; the production
  project runs only `prod-hooks.spec.ts`.

Specs:

1. **Full journey, no shortcuts.** Clean save → title → avatar → tutorial →
   school (3 lessons, keyboard) → garden (plant, 3 waterings, harvest) → factory
   (8 stations) → studio (draw, save) → gallery (hang) → certificate. Asserts
   inventory at every hand-off and no console error.
2. **Revisit and idempotency.** Replay a lesson and a full factory run after
   completion; stars, badges, inventory, and chapter unchanged.
3. **Practice isolation.** Full practice run in school, garden, and factory;
   exit restores position; durable save and HUD unchanged; no storage write.
4. **Persistence.** Reload mid-garden and mid-factory; reset returns to plaza
   with a fresh save and clears the painting image key; painting metadata survives
   a reload while image data stays in its own key.
5. **Accessibility path.** Keyboard-only school and gallery; focus ring, tab
   order, focus trap, and `aria-live` asserted.
6. **Production build.** Against the 4174 project with hooks unset:
   `window.__ECOCRAYON__ === undefined` and the dev panel cannot open.

CI split: the Stage 1 `verify` job runs typecheck → lint → vitest
(coverage) → build → registry audit; the Stage 10 `e2e` job (the original
Stage 8 hardening job) then runs Playwright against both builds.

---

## 13. Build stages and factory task breakdown

| # | Stage | Done when |
|---|---|---|
| 1 | Foundation | Empty village + HUD; save survives reload; invariants tested |
| 2 | World, movement, camera | Walk anywhere; camera never clips; movement and camera math tested |
| 3 | School + quest axis | Full enter → learn → reward → return; garden unlocks; practice shell works for school |
| 4 | Garden in 3D | Carrot in inventory; bed replantable in practice; planting animation |
| 5 | Factory in 3D | See F1–F8 below; factory practice reset arm added |
| 6 | Studio | Painting saved in separate key; keyboard path works |
| 7 | Gallery, certificate, practice audit | Certificate once; badges correct; practice replay audited for every zone |
| 8 | 3D asset + art-direction overhaul | Placeholder 3D replaced; registered assets; colliders, camera, and `game/` contracts unchanged; both-size visual review |
| 9 | UI/UX + visual polish | Visual debt closed or explicitly accepted; final HUD, menus, accessibility, feedback, and transitions; both-size visual review |
| 10 | Demo + hardening | Full E2E in both projects; performance report; credits; final asset audit (original Stage 8 acceptance) |

**2026-12-13 sequencing amendment.** Stages 1–7 keep their approved functional
scope, and the original Stage 8 demo/hardening acceptance is preserved intact as
Stage 10. Stages 8–9 are dedicated visual stages that run after the core journey
and before final hardening. No functional requirement, reward, copy rule, save
rule, or acceptance criterion is removed. See the
[master plan](../plans/2026-12-10-ecocrayon-world-plan.md) stage map and the
[visual debt register](../../design/VISUAL-DEBT.md).

Stage 3 is the first stakeholder-playable slice.

### Stage 5 split — eight independently testable tasks

Each task ships with its own reducer tests and one visual acceptance; none
depends on a later task to be testable.

| Task | Scope | Test | Visual acceptance |
|---|---|---|---|
| F1 | Factory room shell: scene, door, spawn, colliders, lighting | walk in/out; colliders resolve; camera rungs in the room | enter, walk the line, exit |
| F2 | Station framework: `factoryProcess.ts`, `Station.tsx`, gating, progress dots | prefix rules, illegal station ignored, dots state | dots advance, only one station glows |
| F3 | Stations 1–2: receive (drop) and wash | carrot consumed once; step 2 locked until 1 | carrot lands on tray, spray plays |
| F4 | Stations 3–4: cut and dry (2 s bar) | duplicate press ignored; bar completes | slices appear, bar fills |
| F5 | Stations 5–6: grind/filter and wax mix with colour choice | powder step; colour required before mix | powder falls, colour pot selected |
| F6 | Stations 7–8: pour/cool and pack; box hand-off | box granted once; studio unlocked | mold fills, box closes, HUD box |
| F7 | Polish: SFX, particles, process copy, per-station camera framing | copy snapshot; no console error | 3-minute playthrough feels finished |
| F8 | Factory E2E segment and performance sample | closed-loop walk through all 8 | report artifact |

**Stage 5 execution clarification:** SFX, process copy, and education ship in Stage 5; particles and per-station camera framing are deferred to the approved Stage 8/9 visual stages under the functional-stage visual freeze and are registered as VD-24.

---

## 14. Rewards — canonical table

Counts are fixed here and nowhere else: **5 badges, 1 certificate in MVP; 1 badge
and 3 certificates deferred. Brief totals: 6 badges, 4 certificates.**

| Reward | Id | Event | Stars | In MVP |
|---|---|---|---|---|
| Seeds ×1 | `item.seeds` | third school lesson | +2 per lesson (6) | yes |
| Badge Nhà thông thái | `badge.scholar` | third school lesson | — | yes |
| Green point ×1 | `gp.water.1..3` | each watering | — | yes |
| Carrot ×1 | `item.carrot` | harvest | +3 | yes |
| Badge Nhà nông nhí | `badge.gardener` | harvest | — | yes |
| Crayon box ×1 | `item.crayonbox` | factory step 8 | +4 | yes |
| Badge Nhà sáng tạo màu sắc | `badge.maker` | factory step 8 | — | yes |
| Badge Họa sĩ nhí | `badge.artist` | first painting saved | +3 | yes |
| Badge Bậc thầy ECOCRAYON | `badge.master` | painting hung | +2 | yes |
| Certificate Nhà sáng tạo ECOCRAYON | `cert.maker` | painting hung | — | yes |
| Badge Siêu anh hùng xanh | `badge.ecohero` | recycle challenges | — | no |
| Certificate Nhà nông nhí | `cert.gardener` | full garden programme | — | no |
| Certificate Nhà khoa học nhí | `cert.scientist` | nature discoveries | — | no |
| Certificate Đại sứ xanh | `cert.ambassador` | environment + creativity | — | no |

- Total 18 stars → level `floor(stars / 6) + 1` → level 4 at the end.
- The certificate and the master badge fire on the same event by design: the run
  is complete when the work is exhibited.
- Deferred rewards are listed as data placeholders only; no UI for them in MVP.

---

## 15. Conformance with `docs/REQUIREMENTS.md`

| Brief requirement | Status | Note |
|---|---|---|
| Open 3D village, plaza hub, 5 core buildings | Kept | Recycle/Lab/Library/Home deferred |
| WASD movement, run, interact prompt, minimap | Kept | No jump |
| School: English, colour, shape lessons | Kept (3 of 6 topics) | Nutrition, environment, puzzle deferred; match is select-target, not a drag gesture (§2.1) |
| Garden: plant, water, grow stages, harvest | Kept | Weeding/pests deferred |
| Factory: 8 processes incl. grind/filter and wax mix | Kept | Walkable, 8 stations; station-6 colour is cosmetic |
| Studio: brush, eraser, thickness, palette, save | Kept | Keyboard stamp added; pre-coloured pages deferred (§2.1) |
| Gallery: display, title, date, sample works | Kept | Date = `flags.certificateAt` |
| Stars, green points, badges, certificates | Reduced | 5/1 of 6/4 (§14); XP folded into stars (§2.1) |
| Positive feedback, no punishment, no purchase pressure | Kept | — |
| Sound controls, reduced motion | Kept | — |
| Avatar with hair/face/outfit/accessories | Reduced | 3 presets + name |
| Free roaming and replay after intro | Kept and strengthened | Practice mode |
| Desktop first, tablet/phone later | Kept | Input abstraction retained |
| Sharing other players' work, moderation | Deferred | Needs backend |
| Daily quests, seasonal events, home decoration | Deferred | Out of scope |

---

## 16. Remaining risks and trade-offs

| Item | Status |
|---|---|
| Frame-time targets unverified until Stage 10 | Known; reference machine defined; report-based, not CI |
| Asset packs may not contain the garden/factory props | Fallback: primitive-built, registry-recorded |
| Factory interior is the largest new cost | Split into F1–F8, each demoable |
| Keyboard stamp drawing is crude | Accepted; stamping is not quality-graded |
| Full E2E takes 2–3 minutes in CI | Kept as one spec; closed-loop helpers reduce flakes |
| Painting storage quota | Separate key, 2-painting cap, WebP, 400 KB guard; IndexedDB remains a future option |
| Certificate naming differs from the brief's four | MVP issues one, named Nhà sáng tạo ECOCRAYON; three deferred |
| Free-asset style clash | Palette lock, flat materials, custom hero buildings |
| Factory colour is transient | Accepted; it changes no later gameplay or box output, so it is not persisted |

---

## 17. Sign-off

This revision preserves every approved decision: 3D garden, walkable factory
interior, panels for school/studio/gallery, Vite + React 19 + R3F 9 + Zustand +
Canvas, versioned persistence, Vitest + Playwright, no physics engine. It also
adds the v0.4 corrections and the explicit simplifications in §2.1.

Remaining before implementation: sign-off on this document and the corrected
plan. No scaffold, dependency install, source code, or commit until then.
