# ECOCRAYON WORLD — v0.4 Correction Report

**Date:** 2026-12-11
**Scope:** independent-review corrections to the design spec and implementation plan only.
**Documents corrected in place:**
- `docs/superpowers/specs/2026-12-10-ecocrayon-world-design.md` (v0.4)
- `docs/superpowers/plans/2026-12-10-ecocrayon-world-plan.md`

No source code, scaffold, dependency install, or commit was produced. The project
is still greenfield; the corrected plan is the implementation baseline after
sign-off.

---

## 1. Critical findings (C1–C9)

| ID | Finding | Resolution | Spec section | Plan task |
|---|---|---|---|---|
| C1 | Save hydration was underspecified: `partialize: (s) => s.state` without a matching `merge` spreads `SaveState` onto the store, and version/migration behaviour was undefined. | Greenfield `SaveState` version 1 only; no `migrate`; custom validating `PersistStorage`; `partialize` + `merge` pair; malformed/unknown saves fall back to `initialSave()` without throwing. | §7.4 | T1, T2 |
| C2 | Practice mode could write the durable store, duplicate grants, or teleport the player to the plaza on exit. | Practice clone lives in the non-persisted session store; per-zone reset only; `quest.chapter` and unlocks stay frozen; all reads/writes route through `useActiveSave` / `applyActive`; exit restores the pre-entry pose; studio save and gallery hang are disabled in practice. | §5, §7.3, §13 | T4, T13A, T29, T30 |
| C3 | Painting image data in `SaveState` would bloat the frequently persisted save and could exhaust localStorage quota. | Metadata only in `SaveState`; image data under `ecocrayon-paintings-v1` via `game/paintings.ts`; WebP q0.8 encoded once; >400,000 bytes rejected; 2-painting cap with oldest replacement and `prunePaintings`. | §7.1 INV8, §7.4, §9 | T27 |
| C4 | Factory station-6 colour was persisted and could contradict the fixed 8-step prefix. | Colour is transient UI/session state; `canStartStation` requires it for mix; it is never written to `SaveState` or `factoryStepsDone`; reload returns to “choose a colour”. | §9, §13 F5 | T22 |
| C5 | Camera rungs were not fully specified; `d < 0.15` had no defined result and ground clamping was mixed into the obstruction result. | Every rung tested; `d < 0.15` returns distance `0`; ground clamp is a separate pure `clampCameraHeight(y)`; obstruction never places the camera beyond the hit. | §6 | T9 |
| C6 | E2E relied on fixed waits and a single build, so movement and hook absence were not proven. | Read-only hooks; camera-relative `walkTo` with a deadline diagnostic; predicate waits only; two Playwright projects/builds (hooks on 4173, production on 4174) with project-level `webServer` and explicit `baseURL`; production-hook absence spec. | §12.2 | T15, T31 |
| C7 | Inventory hand-offs were invisible: the HUD had no item strip or bag, so seeds/carrot/crayon-box changes could not be verified by a child or a test. | HUD item strip plus `BagPanel` for inventory, badges, and painting metadata; changes render immediately at every hand-off. | §8 | T11 |
| C8 | Stage/task numbering was inconsistent with the approved eight-stage journey and the F1–F8 factory split. | Eight stages mapped explicitly; T1–T31 plus T13A (32 work units); factory F1–F8 is T18–T25; stage tags `stage-1`…`stage-8`. | §13 | Stage Map, T18–T25 |
| C9 | School/factory progression contracts were ambiguous: lesson count and stars, garden unlock, derivative objective, factory spawn, door re-entry, and pose persistence. | Three lessons × 2 stars; third lesson awards `item.seeds` + `badge.scholar` and unlocks garden; `objectiveFor(state)` is derived; factory door writes `FACTORY_SPAWN` to `world.positions.factory`; reload restores the saved position; yaw is not persisted. | §5, §6, §14 | T13, T18 |

---

## 2. Important findings (I1–I27)

| ID | Finding | Resolution | Spec section | Plan task |
|---|---|---|---|---|
| I1 | The spec still implied legacy-save migration for an unreleased schema. | All wording now states version 1, no migration, discard-and-reset on mismatch. | §7.4, §12.1 | T2 |
| I2 | Initial unlocks and objective ownership were inconsistent. | Initial `unlockedZones: ['plaza', 'school']`; objective is always derived by `objectiveFor`. | §5, §8 | T2, T13 |
| I3 | `Session` ownership was unclear, especially `lockedAttempt` and practice fields. | `Session` is defined once in T4; `lockedAttempt` is session-only; practice fields and panel/frameloop are ephemeral. | §7.3 | T4 |
| I4 | Practice prompt and return-pose shape were missing from the spec. | `practicePrompt: ZoneId \| null` and `practiceReturn: { sceneId; position } \| null`; practice is offered only at a completed zone and normal entry remains. | §5, §7.3 | T13A |
| I5 | School rewards and duplicate protection were not pinned. | Canonical rewards table; each correct lesson awards `lesson.<id>` (+2); third awards seeds/scholar; `award` blocks replays. | §14 | T12, T13 |
| I6 | Garden grants/events were not named consistently. | `gp.water.1..3` on each watering; harvest grants `item.carrot` + `badge.gardener`; replays blocked by `awarded`. | §14 | T16 |
| I7 | Factory prefix and hand-off ownership could be implemented twice. | T19 owns the prefix dispatch; T20 owns receive consumption; T23 is the single owner of the box/badge grant. | §9, §13 F2–F6 | T19, T20, T23 |
| I8 | The carrot-consumption rule had no named owner. | `applyFactoryStep` in `factory.ts` consumes the carrot exactly once for `receive`; UI never mutates inventory. | §7.1 INV4, §9 | T20 |
| I9 | “Press again during the dry bar” was only prose. | Pure `dryBar` API: `startDry`, `pressDry`, `tickDry`, `isDryComplete`; `pressDry` ignores a running/complete timer; only completion emits `dry`. | §9 F4 | T21 |
| I10 | Station-6 colour ownership was duplicated between spec and save schema. | Colour is transient; no save field; reload resets to colour choice without corrupting progress. | §9 | T22 |
| I11 | Factory room bounds, spawn, door, and mounting were not a single contract. | `FACTORY_BOUNDS`, `FACTORY_COLLIDERS`, `FACTORY_SPAWN`; room mounts on first entry and stays mounted hidden for instant re-entry; Stage 8 performance fallback is the only unmount exception. | §6, §13 F1 | T18 |
| I12 | `GameEvent` omitted painting/hang branches and payload shapes. | Closed union includes `PAINTING_SAVED` and `PAINTING_HUNG`; payloads are explicit for lessons, factory step, painting save, and hang. | §7.2 | T1, T13 |
| I13 | Painting and hang reducers were not clearly separated from the event router. | `advance` delegates `PAINTING_SAVED` to `applyPainting` (metadata-only, idempotent by id) and `PAINTING_HUNG` to `applyHang`; panels never call reducers or `award` directly. | §7.2, §9 | T27, T30 |
| I14 | Artist-badge ownership was ambiguous and untested. | `advance` awards `badge.artist` once on `PAINTING_SAVED`; repeated painting id is a no-op; artist test asserts one badge and +3 stars. | §14 | T27 |
| I15 | Certificate date/seen semantics were not tied to the hang event. | `applyHang` sets `certificateAt`, master + `cert.maker`, and completes the chapter once; `markCertificateSeen` is separate; panel dispatches `PAINTING_HUNG` through `applyActiveEvent`. | §9, §14 | T30 |
| I16 | Test fixture ownership and build order were contradictory: `completedSave()` was required at T13A before later event branches existed. | `completedSave()` starts as a synthetic invariant-valid snapshot at T13A; T29 rebuilds it from the event replay through studio with two painting saves (16 stars/4 badges); T30 finalises it with `PAINTING_HUNG` (18 stars/5 badges/certificate). Segment builders remain replay-based. | §12.1 | T13A, T17, T25, T28, T29, T30 |
| I17 | T17 read a fixture builder that its commit did not include. | T17 commit now stages `tests/fixtures/saves.ts` with `gardenReadySave()`. | — | T17 |
| I18 | `walkTo` could hang without a useful failure signal. | Default 20 s deadline; timeout error reports target and last position; predicate waits remain mandatory. | §12.2 | T15 |
| I19 | The fuzz helper was referenced but not listed as a created file. | `tests/unit/game/fuzz.ts` added to T13 files and commit. | §12.1 | T13 |
| I20 | T29 asserted store subscription instead of durable state, which is indirect and brittle, and its title promised all zones while only three were covered. | Test snapshots `useGame.getState().state`, spies on `setState`, and asserts deep equality plus no save-key write after practice; a second matrix enters/exits practice for all five zones. | §7.3, §12.1 | T29 |
| I21 | Stage 8 lacked an explicit advance matrix, CI e2e job, and corrected coverage gate. | T31 adds `advanceMatrix.test.ts` for every event variant/illegal chapter, an `e2e` CI job after `verify` with Playwright artifacts, and runs `verify` (which already includes coverage). | §12.1, §12.2 | T31 |
| I22 | Player-facing copy could drift into components. | `copy.vi.ts` is the single source; tests reject empty keys, inline Vietnamese UI literals, and guide lines over 12 words. | §8 | T4, T14, T24 |
| I23 | Dev tools could leak into production. | `DevPanel` is gated by `VITE_TEST_HOOKS === '1'` and `Ctrl+Shift+D`; production spec asserts hooks are `undefined` and the panel does not open. | §12.2 | T11, T31 |
| I24 | The two Playwright builds were not described as two projects. | `chromium-hooks` on 4173 and `production` on 4174; each declares `webServer` + `baseURL`; production runs only `prod-hooks`. | §12.2 | T15, T31 |
| I25 | Practice was scheduled too late and could be mistaken for the only entry path. | Practice shell lands in Stage 3 (T13A); it is optional at a completed zone; normal entry stays available. | §5, §13 | T13A |
| I26 | Studio stroke lifecycle, undo cap, and keyboard path were under-specified. | Snapshot only on `endStroke`; 20-stroke cap; stamp is one completed stroke; arrow cursor + Space; E2E covers mouse, keyboard, and practice-disabled save. | §9, §12.2 | T26, T28 |
| I27 | The full educational journey and MVP scope reduction needed an explicit conformance record. | Spec §2.1 and plan deferrals table list every simplification/deferral; §15 maps REQUIREMENTS to MVP; full journey remains School → Garden → Factory → Studio → Gallery. | §2.1, §15 | All stages; T31 full E2E |

---

## 3. Minor findings and dispositions

All review-listed minor findings were resolved in place; none was deferred.

| Minor issue | Disposition |
|---|---|
| Stale identifiers (`SaveStateV2`, `applyPractice`, `headerFor`, `visitedZones`, `tutorialDone`) | Removed; all references use the corrected contracts. |
| Stale task/stage numbers and merged F numbering | Replaced with the eight-stage map and T1–T31 + T13A. |
| `.mjs` audit import / `benchmark.ts` vs `.mjs` | Corrected to the executable `.mjs` scripts. |
| Village size and traversal text | Aligned to 60 × 60 units / ~25 s crossing. |
| Interaction cone description | Aligned to 90° total / half-angle `π/4`. |
| Initial unlocked zones | Aligned to `['plaza', 'school']`. |
| Stage 7 naming | Aligned to “Gallery, practice audit, completion”. |
| Certificate date/seen wording | Aligned to `certificateAt` and `certificateSeen`. |
| T15 Playwright server setup | Project-level `webServer` and explicit `baseURL` documented. |
| T18 mounting note | Added the keep-mounted-hidden contract and the single performance fallback. |
| T20 reducer ownership | Added `src/game/factory.ts` to T20 and named it the consumption owner. |
| T21 dry-press API | Added `pressDry` and the ignored-press rule. |
| T27 artist test | Replaced the placeholder with a real badge/star/idempotency test. |
| T29 durable assertion | Replaced subscription spy with durable-state + `setState` + save-key assertions. |
| T31 advance matrix / CI e2e / coverage | Added the missing matrix, e2e job, and removed the duplicate coverage command. |
| Spec `Session` nullability | Aligned `practice`, `practiceZone`, `practicePrompt`, `practiceReturn` to nullable fields used by the plan. |
| `PanelId` type | Defined once in T1 and added to the type-consistency check; session panels now have a closed union. |
| Reset vs painting storage | T27 extends `reset()` to clear the painting image key; T31 asserts the key is empty after reset. |
| Unused `creditsSeen` flag | T31’s Credits screen now sets it once through `applyActive`; the full-journey spec asserts it. |
| Spec CI order | Aligned to the `verify` job then Stage 8 `e2e` job. |
| Reload during practice | Clarified: reload discards the clone and boots from the durable saved position; only exit restores `practiceReturn`. |
| `npm run verify` description | Aligned to typecheck + lint + coverage + build everywhere. |

**Deferred findings:** none from the review. Product-scope reductions remain only
those explicitly approved in spec §2.1 and the plan’s deferrals table; they are
not implementation blockers.

---

## 4. Targeted consistency review

Reviewed for contradictory contracts, dependency order, ownership overlaps, stale
references, and acceptance evidence. Result: **pass after corrections**.

| Area | Check | Result |
|---|---|---|
| Save/persistence | Version 1, no `migrate`, validating storage, `partialize` + `merge`, corrupt-save fallback, reset | Pass |
| Session/practice | `Session` fields nullable and consistent; clone never persisted; per-zone reset; return pose; save/hang disabled | Pass |
| Reducer ownership | `advance`/`advancePractice` route events; `award` owns rewards; `applyPainting` is metadata-only; `applyHang` owns certificate | Pass |
| Factory | Bounds/spawn/colliders; prefix dispatch T19; carrot consumption T20; single box grant T23; transient colour | Pass |
| Painting/gallery | Separate key, WebP/size guard, 2-painting cap/prune, artist badge once, hang event, certificate date/seen | Pass |
| Fixtures | `completedSave()` staging, segment builders, T17/T25/T28 commit contents, T29 rebuild, T30 finalisation | Pass |
| E2E | Read-only hooks, camera-relative steering + deadline, predicate waits, two projects/builds, production absence | Pass |
| Stage/task map | Eight stages; T1–T31 + T13A; F1–F8 = T18–T25; tags and exit criteria | Pass |
| Spec ↔ plan | Save/session/event contracts, reward IDs, factory spawn, practice rules, CI order, coverage gate | Pass |
| Requirements conformance | Full journey preserved; deferrals explicit; MVP rewards/certificates counted | Pass |

### Contradictions found during this review and fixed

1. `completedSave()` was required by T13A before the garden/factory/painting
   branches existed. Resolved with a synthetic-then-replay fixture schedule and
   explicit star/badge counts at T29/T30.
2. `Session.practice*` fields were optional in the spec but nullable in the plan.
   Resolved to nullable everywhere.
3. T27’s artist test was a placeholder and the save path could double-apply
   metadata. Resolved with a real test and a pure-preview → event-dispatch flow.
4. T30’s hang action bypassed `advance` even though `PAINTING_HUNG` is in the
   event union. Resolved by routing the panel through `applyActiveEvent` and
   `advance`.
5. T29 asserted a subscription spy rather than durable state. Resolved with
   direct durable-state and storage-write assertions.
6. T20’s carrot consumption had no named reducer file. Resolved by adding
   `factory.ts` to T20.
7. T31’s run command duplicated coverage and lacked the e2e CI job/matrix.
   Resolved.
8. Spec said reload during practice restores the pre-entry pose; it cannot
   without persisting session state. Resolved to durable saved position on reload.
9. `PanelId` was used by `Session` and the bag/settings HUD paths but never
   defined. Resolved as a shared T1 union and added to the type-consistency check.

### Context7 checks performed

- **Zustand `persist`:** confirmed custom `PersistStorage` is supported, that persisted state is passed through `merge`, and that version mismatch handling is application-owned. The plan therefore uses a validating storage adapter, `partialize: (s) => s.state`, a matching `merge`, version 1, and no `migrate`.
- **Playwright:** confirmed project-level `webServer` entries and explicit `use.baseURL` support multiple servers/builds in one config. The plan uses `chromium-hooks` on 4173 and `production` on 4174.
- **React Three Fiber:** confirmed `frameloop` accepts `'always' | 'never'`, so panels can freeze the 3D backdrop without unmounting the scene.

No new library API was introduced beyond these confirmed behaviours.

---

## 5. Implementation blockers

**None at the documentation level.** Every Critical and Important finding has an
owning task, a named contract, and acceptance evidence. The plan is ready for
sign-off and task-by-task execution.

Residual risk is ordinary implementation risk, not a spec/plan contradiction:
visual/performance tuning, asset availability, and the first real browser run of
the closed-loop E2E suite. Those are covered by the Stage 8 fallbacks and the
performance report, not by further design changes.

**Stop condition:** this correction pass ends here. No code, scaffold, dependency
install, or commit was made.

---

## 6. Stage 3 execution notes (2026-12-13)

These notes record how the approved requirements were executed. They clarify
locations and verification mechanics only; they do not change requirements,
interfaces, rewards, copy meaning, or acceptance criteria.

a. **Task 13 tutorial/objective wiring location.** The tutorial and objective
   completion wiring landed in `src/app/screens.tsx`, where `TutorialSequence`
   mounts. `src/app/App.tsx` remains the composition root; no game rule moved
   into it.

b. **Task 15 preview commands.** The Playwright projects add `--host 127.0.0.1`
   to each preview command and set `webServer.timeout: 120_000`. Vite preview
   otherwise bound only `localhost`, and cold builds exceeded the default
   server timeout while Playwright's `127.0.0.1` health check waited. Both
   Playwright projects and their `baseURL`s are unchanged.

c. **Walk-in zone practice exit.** Completed walk-in zone practice has no
   visible exit control yet. It is unreachable in Stage 3 and must be owned by
   T16/T17 before garden practice ships.

---

## 7. Stage 4 execution notes (2026-12-13)

These notes record how the approved requirements were executed. They clarify
locations and verification mechanics only; they do not change requirements,
interfaces, rewards, copy meaning, or acceptance criteria.

a. **Garden interaction sensor.** `ZoneTrigger` remains the village's single
   interact consumer, so the Stage 2 stale-edge guarantee is preserved. The bed
   `(18.3, -4.8)` and can `(13.6, -4.2)` points, the shared 2.2 m / 90° cone,
   and the active-save eligibility live in `engine/village/gardenPoints.ts` and
   `ZoneTrigger`; `GardenPlot` is presentational. Events go through
   `applyActiveEvent`, never a reducer.

b. **Practice exit and pose restoration.** The visible `Thoát luyện tập` HUD
   control is shown whenever practice has no panel. `app/practiceExit.ts` owns
   the exit, uses the pure `restoreScene` helper when the captured scene
   differs, and sends a one-shot `teleportPlayer` command so the authoritative
   `Player` ref moves, not only the read-only pose snapshot. `PanelHost` reuses
   the same helper for the school panel.

c. **ColorMatch hardening.** The Stage 3 deferred issue was a genuine defect:
   lifting preselected the correct first target, so Enter twice passed without a
   colour choice. Lifting now starts with no target, arrows select a target, and
   a bare drop is a no-op; the clean journey and practice UI regressions select
   deliberately. This changes no lesson data, copy, rewards, or game rules.

d. **Garden fixture and segment E2E.** `gardenReadySave()` is event-built from
   `initialSave()` through `TUTORIAL_DONE` and the three lesson answers, then
   gains only the profile. The segment spec seeds it; the full-journey spec
   remains clean. `walkToPrompt` nudges until the real prompt appears because
   the final steering quadrant can leave a nearby target outside the facing
   cone; Playwright runs one worker because parallel headless WebGL pages
   contend. Both are test infrastructure and do not change gameplay.

e. **Point-blank garden interaction.** A garden point ignores the facing cone
   within `0.6 m`; beyond that the approved `2.2 m` / 90° rule is unchanged, and
   zone doors still use the strict cone. The avatar can stand on the bed or can
   (they are not colliders), where the direction to the point is unstable and a
   strict cone can hide the prompt while the avatar is 0.07 m away. This is a
   functional accessibility fix, not a visual change. Cost if wrong: a player
   can interact without facing at very close range; the point is the object they
   are standing on.

f. **Visual presentation.** The garden plot and practice camera remain
   functional placeholders; VD-17 and VD-18 in
   [VISUAL-DEBT.md](../../design/VISUAL-DEBT.md) own the polish.

---

## 8. Stage 5 execution notes (2026-12-13)

These notes record how the approved requirements were executed. They clarify
locations, ownership, and verification mechanics only; they do not change
requirements, interfaces, rewards, copy meaning, or acceptance criteria.

a. **Factory geometry ownership.** Canonical `FACTORY_BOUNDS`,
   `FACTORY_SPAWN`, `FACTORY_DOOR`, station points, interaction range, and the
   nearest-interaction helper live in `src/game/factory.ts`.
   `src/engine/factory/roomColliders.ts` derives `FACTORY_COLLIDERS`, wall and
   station camera blockers, and re-exports the game constants. The game layer
   cannot import `engine/`; keeping the spawn in game also lets practice stage
   the factory scene without a store write.

b. **Scene switching and active scene.** The factory is a scene zone
   (`entryFor('factory') === 'scene'`), not a panel. Normal entry calls the
   guarded store action `enterZone('factory', pose, FACTORY_SPAWN)`. Visibility,
   Player colliders/bounds, camera blockers, HUD location, and minimap follow
   `session.practice?.world.sceneId ?? durable.world.sceneId`. Both scenes stay
   mounted, with the factory mounting lazily on first entry and remaining
   hidden after exit. The Player initializes from the active save position and
   follows scene changes; factory entry/boot faces yaw `π`, which is not
   persisted. This closes the earlier reload-position gap without a save-schema
   change.

c. **Factory practice.** `createPractice(durable, 'factory')` clears
   `factoryStepsDone`, restores `carrots = 1`, and stages the clone at the
   factory scene and spawn. The durable `world.sceneId` stays in the village.
   The visible `Thoát luyện tập` control and factory door exit through the
   shared app-owned practice exit, which restores the captured village scene and
   the authoritative player pose. The factory-clone state is INV4-valid by
   construction (empty prefix plus a held carrot; receive consumes it; pack ends
   with the carrot spent). The Stage 4 garden-practice clone can still combine a
   completed factory prefix with a replayed carrot; that sandbox cross-zone
   state is left to the Stage 7 practice audit and never reaches durable
   storage.

d. **Station framework and progression ownership.** `nextStep` and
   `applyFactoryStep` enforce the fixed eight-step prefix. T20 owns the one-time
   receive carrot consumption; T23 is the single owner of the pack hand-off
   (`item.crayonbox`, `badge.maker`, `+4` stars, `crayonBoxes = 1`), the studio
   unlock, and the chapter move to `studio`. `advance` remains the only quest
   router and guards the factory chapter. `FACTORY_INTERACTIVE_STEPS` is the
   frozen normative order itself, shared by the engine sensor and HUD. The dry
   timer is the pure `dryBar.ts` state machine (2 s, 0.05 s per-frame clamp,
   ignored repeat presses); the engine owns the timer ref and emits the dry
   completion exactly once. The 1.5 s pour/cool pacing is presentation only.
   Station-6 colour lives in the non-persisted session store, never in
   `SaveState`; keys `1/2/3` select a pot and reload returns to the colour
   choice without changing progress.

e. **Task 24 scope ruling.** The plan’s SFX/particles/per-station camera
   framing wording conflicts with the approved functional-stage visual freeze.
   Stage 5 ships the copy audit, the current-station education line, and
   accepted-press SFX. Particle systems and per-station framing are deferred to
   Stage 8/9 and registered as VD-24, alongside VD-19–VD-23 for the doorway
   camera, station framing/occlusion, the box-to-HUD arc, and the dry-bar
   composition. No process step, reward, copy meaning, or acceptance criterion
   was removed.

f. **Fixtures, E2E, and performance sample.** `factoryReadySave()` is built by
   event replay from `initialSave()` through the tutorial, three lessons, plant,
   three waterings, and harvest: 9 stars, 3 green points, carrot held, factory
   unlocked. `packedFactorySave()` replays all eight factory steps from that
   state: 13 stars, box 1, maker badge, studio unlocked. The committed factory
   spec uses real navigation/input for the full run, wrong/repeated/incomplete
   actions, reload recovery, and factory practice isolation. `seedSave` only
   writes when the save key is absent so Playwright init scripts cannot reseed
   over real reload progress. The perf script samples rAF deltas, writes
   `perf-report.json`, and never fails on slow frames; the reference-machine
   targets remain Stage 10. The factory spec raises only its own per-file
   timeout to 60 s for the software-GL host; the single-worker, two-project
   Playwright configuration is unchanged.
