# ECOCRAYON WORLD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved 12–15 minute 3D educational journey — School → Garden → Factory → Studio → Gallery — as a desktop web game with a maintainable foundation.

**Architecture:** Three strict layers. `engine/` owns three.js and the frame loop (refs + `delta`, never `setState`). `game/` owns pure state transitions and content data, with no `three` import. `ui/` owns DOM panels and HUD, with no `three` import. Physical location (`world`) and narrative progress (`quest`) are independent; zones unlock monotonically and are revisitable in an isolated practice sandbox.

**Tech Stack:** Vite, TypeScript strict, React 19, `@react-three/fiber` 9, `three` ≥0.156, `@react-three/drei`, Zustand + `persist`, Canvas 2D, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-ecocrayon-world-design.md` (v0.4 corrected)

## Global Constraints

- Node 20+. TypeScript `strict: true`. `noUncheckedIndexedAccess: true`.
- `game/**` and `ui/**` must not import `three` or `@react-three/*`; `game` must not import `ui` or `engine`; `engine` must not import `ui`. Enforced by scoped ESLint `no-restricted-imports` blocks.
- No `setState` inside `useFrame`; per-frame work mutates refs and multiplies by `delta`.
- No physics engine, no router, no UI kit, no animation-state library.
- Movement: walk `3.2` u/s, run `6.0`, accel `20`, decel `25`, capsule r `0.4`, interact range `2.2` m with a 90° total facing cone (half-angle `Math.PI / 4`).
- Camera: default `3.5` m, pitch `−10°…55°`, wheel range `1.2…6`, ladder per spec §6; `d < 0.15` returns distance `0`.
- Save key `ecocrayon-save`, `version: 1`; only `SaveState` is persisted. No migration; invalid/unknown saves fall back to `initialSave()`.
- Painting image key `ecocrayon-paintings-v1`; image data never enters the main save.
- Palette: leaf `#4CAF50`, sun `#FFC93C`, sky `#4FB3E8`, carrot `#F58220`, cream `#FFF8E7`, ink `#2E3A2F`.
- All player-facing copy in `src/game/data/copy.vi.ts`; guide lines ≤ 12 words; Vietnamese only. Content files reference copy keys.
- Coverage ≥ 90% on `src/game/**`, `src/engine/collision/**`, `src/engine/camera/clampCamera.ts`.
- CI budgets: total transfer ≤ 6 MB gzipped, ≤ 1.5 MB per GLB, full asset registry. Frame-time numbers are release targets measured in Stage 10, never CI failures.
- Conventional commits. One commit per task minimum; tag each stage `stage-1` … `stage-10`. `stage-2-visual-ui` is a presentation-only checkpoint outside that sequence.

## Review Focus

1. **Frame delta spikes** — returning to a background tab hands `useFrame` a multi-second `delta`; without a clamp the player teleports through walls. Expected: `MAX_DT` bounds movement; the frame-rate test stays below the clamp.
2. **Corrupt or invalid storage** — truncated JSON, a missing key, or a version mismatch must not blank the game. Expected: validate or fall back to `initialSave()`, never throw.
3. **Being wedged against a wall or corner** — the camera must not enter geometry, and sliding must still make progress. Expected: no interior faces, no dead stop.
4. **Replaying a completed zone** — must not grant a second seed, carrot, box, star, badge, or certificate. Expected: identical durable state after practice.
5. **Keyboard-only completion** — match lessons and the drawing task must have keyboard paths. Expected: the certificate is reachable without a mouse click and without a pointer.

Each of these has the test pinned in the task that owns the code (T7, T2, T6/T9, T12/T29, T14/T26).

## Requirements simplified or deferred

The brief remains the product source; these reductions are approved MVP scope,
mirroring spec §2.1. They are recorded here so no worker treats them as missing.

| Brief item | MVP treatment | Reason |
|---|---|---|
| XP as a separate currency | Folded into stars; level = `floor(stars / 6) + 1` | One visible progression number. |
| Avatar hair/face/outfit/accessories | Three presets + display name | Cost; not a learning objective. |
| Cosmetic/item unlocks | Deferred; badges and stars remain | Needs an economy loop beyond the pitch. |
| “Tô màu tranh có sẵn” | Deferred; freehand + keyboard stamp only | Drawing is already a full zone. |
| True drag-and-drop lessons | Select-then-place; keyboard lift/arrow/drop | Same learning task, simpler and accessible. |
| Nutrition/environment lessons | Deferred; green points still reward watering | Recycle/Nature Lab are later expansions. |
| 3D guide characters | Guide bubble + panel host text | Voice/animation cost; learning chain unchanged. |
| Recycle Center, Nature Lab, Library, Home | Deferred | Out of MVP scope. |
| Seasonal events, sharing, moderation | Deferred; needs backend | Explicitly out of scope. |

## Stage map

| Stage | Tasks | Tag |
|---|---|---|
| 1 Foundation | T1–T5 | `stage-1` |
| 2 World, movement, camera | T6–T11 | `stage-2` |
| 3 School, quest, practice shell | T12–T15 + T13A | `stage-3` |
| 4 Garden | T16–T17 | `stage-4` |
| 5 Factory F1–F8 | T18–T25 | `stage-5` |
| 6 Studio | T26–T28 | `stage-6` |
| 7 Gallery, practice audit, completion | T29–T30 | `stage-7` |
| 8 3D asset and art-direction overhaul | A1–A6 (detailed plan at stage start) | `stage-8` |
| 9 UI/UX and visual polish | U1–U4 (detailed plan at stage start) | `stage-9` |
| 10 Demo and hardening | T31 (original Stage 8, unchanged) | `stage-10` |

### 2026-12-13 sequencing amendment

Functional gameplay is the priority. Stages 1–7 keep their original scope,
interfaces, tests, rewards, copy, and acceptance criteria. The former Stage 8
(“Demo and hardening”) is preserved intact as Stage 10. Stages 8–9 are dedicated
visual stages that run after the core journey and before final hardening. No
functional requirement, reward, copy rule, save rule, or acceptance criterion is
removed by this amendment.

- Stage 2 functional scope is complete at `stage-2`; `stage-2-visual-ui` is a
  presentation-only checkpoint. Stop cosmetic iteration on the gameplay path.
- During Stages 3–7, unresolved visual issues are recorded in
  [`docs/design/VISUAL-DEBT.md`](../../design/VISUAL-DEBT.md). Only functional or
  accessibility defects that block the approved journey may be fixed in place.
- Stage 8 replaces placeholder 3D assets, animations, materials, lighting, and
  environmental composition. Stage 9 finishes UI/UX, accessibility, feedback,
  transitions, and presentation. Stage 10 reruns the original demo/hardening
  acceptance on the final visuals.
- Historical references to “Stage 8” in the correction report and earlier
  records mean the original demo/hardening stage, now Stage 10.
- Presentation is replaceable. Gameplay state, events, rewards, saves, collision
  data, zone anchors, and camera anchors must not depend on render meshes,
  material names, animation clips, or UI-only fields. Visual work may change
  `engine/` and `ui/` implementation and registered assets, but not the `game/`
  contracts or the approved acceptance.

Detailed Stage 8–9 task plans must be written at stage start with the same TDD
structure as T1–T31. The stage exit criteria below are normative now.

---

## File Map

```
package.json, tsconfig.json, vite.config.ts, playwright.config.ts, eslint.config.js
index.html
src/main.tsx
src/app/{App.tsx,screens.tsx,providers.tsx,PanelHost.tsx,ErrorBoundary.tsx,testHooks.ts}
src/test-hooks.d.ts
src/theme.ts
src/styles/{base.css,hud.css}
src/game/types.ts
src/game/level.ts
src/game/initial.ts
src/game/invariants.ts
src/game/store.ts
src/game/persist.ts
src/game/paintings.ts
src/game/rewards.ts
src/game/advance.ts
src/game/world.ts
src/game/garden.ts
src/game/factory.ts
src/game/dryBar.ts
src/game/lessons.ts
src/game/practice.ts
src/game/session.ts
src/game/data/{copy.vi.ts,lessons.ts,factoryProcess.ts,zones.ts}
src/engine/World.tsx
src/engine/worldLayout.ts
src/engine/Lights.tsx
src/engine/player/{stepPlayer.ts,input.ts,Player.tsx}
src/engine/camera/{clampCamera.ts,CameraRig.tsx}
src/engine/collision/{colliders.ts,resolve.ts}
src/engine/village/{Village.tsx,HeroBuilding.tsx,GardenPlot.tsx,ZoneTrigger.tsx,props/Tree.tsx}
src/engine/factory/{FactoryRoom.tsx,Station.tsx,MachineFx.tsx}
src/engine/assets/{registry.ts,useRegisteredAsset.ts}
src/ui/hud/{ObjectiveBar.tsx,StatsBar.tsx,InventoryStrip.tsx,MiniMap.tsx,InteractPrompt.tsx,GuideBubble.tsx,TutorialSequence.tsx}
src/ui/zones/{SchoolPanel.tsx,StudioPanel.tsx,GalleryPanel.tsx}
src/ui/zones/school/{LessonCard.tsx,ColorMatch.tsx,SilhouettePick.tsx}
src/ui/zones/studio/{strokes.ts,StudioCanvas.tsx,Toolbar.tsx}
src/ui/common/{Button.tsx,Card.tsx,ProgressDots.tsx,StarBurst.tsx,useFocusTrap.ts}
src/ui/screens/{Title.tsx,AvatarSetup.tsx,BagPanel.tsx,Pause.tsx,Settings.tsx,Achievements.tsx,Certificate.tsx,Credits.tsx,DevPanel.tsx}
src/lib/audio.ts
src/assets/registry.json, src/assets/CREDITS.md
scripts/{audit-assets.ts,audit-assets.mjs,credits.mjs,perf-sample.mjs,check-bundle.mjs,benchmark.mjs}
tests/fixtures/**
tests/unit/**            (Vitest, mirrors src)
tests/e2e/{helpers/walk.ts,helpers/fixtures.ts,journey-school.spec.ts,garden.spec.ts,factory.spec.ts,studio.spec.ts,full-journey.spec.ts,revisit.spec.ts,persistence.spec.ts,a11y-keyboard.spec.ts,prod-hooks.spec.ts}
```

Tests live under `tests/` so `src/` ships only runtime code.

---

## Dependencies Between Stages

```
1 Foundation ──► 2 World/Movement/Camera ──► 3 School+Quest ──► 4 Garden ──► 5 Factory ──► 6 Studio ──► 7 Gallery/Practice
                                                                                                      │
                                                                                                      ▼
                                                          8 3D Asset & Art Direction ──► 9 UI/UX & Visual Polish ──► 10 Demo & Hardening
                    │                              │                │              │             │
                    └── assets registry (T3) ──────┴────────────────┴──────────────┴─────────────┘
```

Every stage ends with `npm run verify` green and a `stage-N` tag. Tasks inside a stage are ordered; later stages may not start before the tag. Stages 8–9 preserve the `game/` contracts; Stage 10 preserves the original hardening acceptance.

---

# Stage 1 — Foundation

## Task 1: Bootstrap, shared types, and level scaling

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `index.html`, `src/main.tsx`, `src/app/App.tsx`, `src/game/types.ts`, `src/game/level.ts`
- Test: `tests/unit/game/level.test.ts`

**Interfaces:**
- Produces: `levelFor(stars: number): number`; all shared types in `types.ts` (`ZoneId`, `Chapter`, `LessonId`, `FactoryStepId`, `BadgeId`, `RewardId`, `PanelId`, `Vec3`, `PlayerState`, `InputFrame`, `Collider`, `CameraResult`, `SaveState`, `GameEvent`, `PaintingMeta`). `PanelId` is `'school' | 'studio' | 'gallery' | 'bag' | 'settings' | 'pause' | 'achievements' | 'certificate' | 'credits'`. `GameEvent` is the closed union `TUTORIAL_DONE | LESSON_ANSWERED | PLANTED | WATERED | HARVESTED | FACTORY_STEP | PAINTING_SAVED | PAINTING_HUNG`; payloads are `LESSON_ANSWERED { lessonId: LessonId; correct: boolean }`, `FACTORY_STEP { step: FactoryStepId }`, `PAINTING_SAVED { meta: PaintingMeta }`, `PAINTING_HUNG { title: string; at: number }`, and `PaintingMeta = { id: string; title: string; createdAt: number }`. The other events carry no payload.

- [x] **Step 1: Write the failing test**

```ts
// tests/unit/game/level.test.ts
import { describe, expect, it } from 'vitest'
import { levelFor } from '../../../src/game/level'

describe('levelFor', () => {
  it('starts at 1', () => expect(levelFor(0)).toBe(1))
  it('advances every 6 stars', () => { expect(levelFor(5)).toBe(1); expect(levelFor(6)).toBe(2) })
  it('reaches level 4 at the MVP total of 18', () => expect(levelFor(18)).toBe(4))
  it('never returns below 1 for negative input', () => expect(levelFor(-3)).toBe(1))
})
```

- [x] **Step 2: Run test to verify it fails**

Run: `npm run test -- tests/unit/game/level.test.ts`
Expected: FAIL, cannot resolve `src/game/level`.

- [x] **Step 3: Scaffold tooling and implement `levelFor`**

`package.json` deps: `react@^19`, `react-dom@^19`, `three@>=0.156`, `@react-three/fiber@^9`, `@react-three/drei`, `zustand`, dev: `vite`, `typescript`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `@playwright/test`, `eslint`, `typescript-eslint`.
Scripts: `dev`, `build`, `build:e2e` (`vite build --outDir dist-e2e`), `build:prod` (`vite build`), `preview`, `typecheck` (`tsc --noEmit`), `lint`, `test`, `test:coverage`, `e2e`, `verify` (typecheck + lint + test:coverage + build), `audit:assets`.
`tsconfig.json` enables `resolveJsonModule: true` (registry import) in addition to `strict` and `noUncheckedIndexedAccess`.
`vite.config.ts` includes the Vitest block (`environment: 'node'`, `coverage.provider: 'v8'`, thresholds 90 on the three required globs).
`src/game/level.ts`: `export const levelFor = (stars: number) => Math.floor(Math.max(0, stars) / 6) + 1`.
`types.ts` exports the union types and `SaveState` exactly as spec §7 (version 1).

Configure scoped architectural import restrictions in `eslint.config.js` before
running the Task 1 lint gate:

```js
// eslint.config.js — one rule per file scope; later objects must not replace it
const gameRule = ['error', { patterns: [
  { group: ['three', 'three/*', '@react-three/*'], message: 'game/ must not import three' },
  { group: ['**/../ui', '**/../engine'], message: 'game must not import ui or engine' },
]}]
const uiRule = ['error', { patterns: [
  { group: ['three', 'three/*', '@react-three/*'], message: 'ui/ must not import three' },
  { group: ['**/../engine'], message: 'ui must not import engine; read game through hooks' },
]}]
const engineRule = ['error', { patterns: [
  { group: ['**/../ui'], message: 'engine must not import ui' },
]}]
export default [
  { files: ['src/game/**'], rules: { 'no-restricted-imports': gameRule } },
  { files: ['src/ui/**'], rules: { 'no-restricted-imports': uiRule } },
  { files: ['src/engine/**'], rules: { 'no-restricted-imports': engineRule } },
]
```

- [x] **Step 4: Run tests, typecheck, lint**

Run: `npm run test -- tests/unit/game/level.test.ts && npm run typecheck && npm run lint`
Expected: 4 passing, no type or lint error.

- [x] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: bootstrap vite react three starter and level scaling"
```

## Task 2: Save model, invariants, validated store (no migration)

**Files:**
- Create: `src/game/initial.ts`, `src/game/invariants.ts`, `src/game/persist.ts`, `src/game/store.ts`
- Test: `tests/unit/game/{initial,invariants,persist,store}.test.ts`

**Interfaces:**
- Consumes: `SaveState` from T1.
- Produces: `initialSave(): SaveState`; `assertInvariants(state: SaveState): void` (throws `InvariantError`); `assertPracticeUntouched(before: SaveState, after: SaveState): void`; `sanitizeStoredSave(raw: string | null, version: number): SaveState | null`; `useGame` store with `state: SaveState`, `setSave(updater)`, `reset()`; persist `partialize: (s) => s.state` plus the matching `merge`.

- [x] **Step 1: Write the failing tests**

```ts
// tests/unit/game/store.test.ts starts with `// @vitest-environment jsdom`
// invariants: every INV in §7.1
expect(() => assertInvariants({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 2 } })).toThrow(/INV1/)
expect(() => assertInvariants({ ...initialSave(), inventory: { ...initialSave().inventory, waterings: 2 } })).toThrow(/INV2/)

// greenfield persistence: no migration, invalid/old saves are discarded
expect(sanitizeStoredSave('{bad json', 1)).toBeNull()
expect(sanitizeStoredSave(JSON.stringify({ state: { version: 99, nope: true }, version: 1 }), 1)).toBeNull()
expect(sanitizeStoredSave(JSON.stringify({ state: initialSave(), version: 1 }), 1)).toEqual(initialSave())

// rehydration lands the save under `state`, not spread across the store
localStorage.setItem('ecocrayon-save', JSON.stringify({ state: initialSave(), version: 1 }))
await useGame.persist.rehydrate()
expect(useGame.getState().state).toEqual(initialSave())
expect('player' in useGame.getState()).toBe(false)
```

- [x] **Step 2: Run tests to verify they fail**

Run: `npm run test -- tests/unit/game/invariants.test.ts tests/unit/game/persist.test.ts`
Expected: FAIL, modules missing.

- [x] **Step 3: Implement**

- `initialSave()` returns the exact §7 shape with `version: 1`, chapter `intro`, `unlockedZones: ['plaza', 'school']`, empty arrays, `certificateAt: null`, and settings defaults.
- `assertInvariants` checks INV1–INV11. INV10 uses a supplied durable snapshot through `assertPracticeUntouched`; INV11 ties `certificateAt` to `badge.master`.
- `persist.ts` implements a custom `PersistStorage`: parse the `{ state, version }` envelope, reject unknown versions or failed shape validation with `null`, and never throw. `localStorage` access is try/catch with a memory fallback for private mode/quota. `createJSONStorage` is not used because it does not validate.
- `store.ts` uses `create<Store>()(persist(...))` with `name: 'ecocrayon-save'`, `version: 1`, no `migrate`, and `partialize: (s) => s.state`, so the stored envelope is `{ state: SaveState, version: 1 }` (not a nested `{ state: { state } }`). It also supplies `merge: (persisted, current) => ({ ...current, state: persisted as SaveState })`; the default merge would spread `SaveState` fields directly onto the store. `setSave` wraps the updater in `assertInvariants` when `import.meta.env.DEV`. `reset()` clears storage and returns `initialSave()`.

- [x] **Step 4: Run tests**

Run: `npm run test -- tests/unit/game`
Expected: all pass, including corrupt JSON, version mismatch, and a mocked `QuotaExceededError` write that does not throw to the caller.

- [x] **Step 5: Commit**

```bash
git add src/game tests/unit/game && git commit -m "feat: version-1 validated save store with invariants"
```

## Task 3: Asset registry and audit

**Files:**
- Create: `src/assets/registry.json`, `scripts/audit-assets.ts`, `scripts/audit-assets.mjs`, `scripts/credits.mjs`, `src/engine/assets/registry.ts`, `src/engine/assets/useRegisteredAsset.ts`, `src/assets/CREDITS.md`, `tests/fixtures/assets-missing/**`, `tests/fixtures/assets-bad-license/**`
- Test: `tests/unit/engine/registry.test.ts`

**Interfaces:**
- Produces: `getAsset(id: string): AssetEntry` (throws `UnknownAssetError`), `assetUrl(id): string` (uses `new URL(..., import.meta.url)`); audit CLI `node scripts/audit-assets.mjs` with exit code 1 on failure; `scripts/credits.mjs` regenerates `CREDITS.md`.

- [x] **Step 1: Write the failing test**

```ts
import { audit } from '../../../scripts/audit-assets'
it('fails on an unregistered model', async () => {
  const report = await audit({ root: 'tests/fixtures/assets-missing' })
  expect(report.ok).toBe(false)
  expect(report.errors[0]!).toMatch(/missing registry entry/)
})
it('fails on an unknown licence', async () => {
  const report = await audit({ root: 'tests/fixtures/assets-bad-license' })
  expect(report.ok).toBe(false)
})
```

- [x] **Step 2: Run to fail**

Run: `npm run test -- tests/unit/engine/registry.test.ts`
Expected: FAIL.

- [x] **Step 3: Implement**

Registry entry shape per spec §11. `audit-assets.ts` walks `src/assets/models|textures|audio`, hashes with `node:crypto`, and returns `{ ok, errors, warnings }`; `audit-assets.mjs` is a thin CLI wrapper. `useRegisteredAsset` resolves in dev with a readable error. Add the palette/material-generated entries now (`generated.hero.*`, `generated.player`) so the registry is never empty and no character GLB is required. Fixture directories are created as real files.

For original project-authored generated entries only, use the internal `PROJECT-OWNED-UNLICENSED` designation per spec §11. It grants no external permission and establishes no open-source project licence; third-party assets still require their own licence and provenance.

- [x] **Step 4: Verify manually and by test**

Run: `npm run audit:assets && node scripts/credits.mjs && npm run test -- tests/unit/engine/registry.test.ts`
Expected: `ok: 0 errors`, generated `CREDITS.md`, fixture tests pass.

- [x] **Step 5: Commit**

```bash
git add src/assets src/engine/assets scripts tests/unit/engine tests/fixtures
git commit -m "feat: asset registry, generated credits, licence and hash audit"
```

## Task 4: App shell, title, avatar, HUD frame

**Files:**
- Create: `src/app/providers.tsx`, `src/app/screens.tsx`, `src/app/PanelHost.tsx`, `src/app/ErrorBoundary.tsx`, `src/ui/screens/Title.tsx`, `src/ui/screens/AvatarSetup.tsx`, `src/ui/hud/{StatsBar,ObjectiveBar,MiniMap,GuideBubble}.tsx`, `src/ui/common/{Button,Card}.tsx`, `src/styles/{base.css,hud.css}`, `src/theme.ts`, `src/game/data/copy.vi.ts`, `src/game/session.ts`
- Modify: `src/app/App.tsx`, `src/main.tsx`
- Test: `tests/unit/app/profile.test.ts`, `tests/unit/game/{copy,session}.test.ts`

**Interfaces:**
- Produces: `validateProfile(name: string, preset: number): { ok: true; name: string; preset: 0|1|2 } | { ok: false; error: string }`; screen ids `'title' | 'avatar' | 'world'`; `copy.vi.ts` is the single source of player-facing Vietnamese strings and exports typed `COPY` keys. Avatar setup writes `player.name`/`player.preset` to the store before entering the world (not local-only state).
- Produces: `Session` type and `useSession` (ephemeral, never persisted): `mode: 'quest' | 'practice'`, `panel: PanelId | null`, `frameloop: 'always' | 'never'`, `lockedAttempt: ZoneId | null`, `practice: SaveState | null`, `practiceZone: ZoneId | null`, `practicePrompt: ZoneId | null`, `practiceReturn: { sceneId: 'village' | 'factory'; position: Vec3 } | null`, and actions `openPanel`, `closePanel`, `setFrameloop`, `noteLockedAttempt`, `clearLockedAttempt`. T13A adds the practice prompt/return actions on the same type. `PanelHost` is mounted once in `App` and renders the registered panel for `session.panel`; the registry starts empty and each zone task adds its own panel. `ErrorBoundary` renders a child-safe recovery card.

- [x] **Step 1: Write the failing test**

```ts
it('trims and accepts a normal name', () =>
  expect(validateProfile('  Bin  ', 1)).toEqual({ ok: true, name: 'Bin', preset: 1 }))
it('rejects an empty name', () => expect(validateProfile('   ', 0).ok).toBe(false))
it('rejects a too-long name', () => expect(validateProfile('a'.repeat(17), 0).ok).toBe(false))
it('rejects an unknown preset', () => expect(validateProfile('Bin', 9).ok).toBe(false))
it('opens one panel at a time and freezes the frame loop', () => {
  useSession.getState().openPanel('school')
  expect(useSession.getState().panel).toBe('school')
  expect(useSession.getState().frameloop).toBe('never')
  useSession.getState().openPanel('gallery')
  expect(useSession.getState().panel).toBe('gallery')
  useSession.getState().closePanel()
  expect(useSession.getState().frameloop).toBe('always')
})
it('keeps a locked attempt only in the session store', () => {
  useSession.getState().noteLockedAttempt('garden')
  expect(useSession.getState().lockedAttempt).toBe('garden')
  expect('lockedAttempt' in initialSave()).toBe(false)
})
it('starts in quest mode', () => expect(useSession.getState().mode).toBe('quest'))
```

- [x] **Step 2: Run to fail**

Run: `npm run test -- tests/unit/app/profile.test.ts`
Expected: FAIL.

- [x] **Step 3: Implement**

Title → avatar → world switch by local state. Avatar offers three presets and a name field and commits the profile to `SaveState`. HUD renders placeholder values from the store. `theme.ts` exports the palette and spacing tokens; CSS variables are generated from it at module load. Every string shown to the player is referenced from `COPY`; a test fails on empty keys, inline Vietnamese UI literals, and guide lines over 12 words. `PanelHost` and `useSession` land here, not with the first panel, so panel mounting and `frameloop` control are architectural from Stage 1. `ErrorBoundary` wraps the app shell.

- [x] **Step 4: Verify**

Run: `npm run test -- tests/unit/app && npm run verify`
Expected: pass; `npm run dev` shows title → avatar → HUD; no `three` import in any `ui/` file (`npm run lint`).

- [x] **Step 5: Commit**

```bash
git add src && git commit -m "feat: app shell, title, avatar setup, HUD frame"
```

## Task 5: CI pipeline

**Files:**
- Create: `.github/workflows/ci.yml`, `.gitignore`
- Modify: `package.json`

**Interfaces:** no runtime exports.

- [x] **Step 1: Prove the ESLint layer rules from Task 1 work**

Run: `npm run lint` on temporary probes in `src/ui/` (three), `src/game/` (`../engine/...`), and `src/engine/` (three allowed). Expected: exactly the intended failures. Delete the probes.

- [x] **Step 2: Write the workflow**

Job: `verify` (typecheck, lint, test with coverage, build, `audit:assets`). The `e2e` job is added in T31, when `playwright.config.ts` and both project specs exist; starting it in Stage 1 would fail with no tests.

- [x] **Step 3: Verify locally**

Run: `npm run verify && npm run audit:assets`
Expected: green.

- [x] **Step 4: Commit and tag**

```bash
git add .github .gitignore package.json
git commit -m "ci: typecheck, lint, unit, build, asset audit"
git tag stage-1
```

---

# Stage 2 — World, Movement, Camera

Tasks 6–11 describe the original `stage-2` checkpoint. The subsequent approved UX refinement has its own [implementation plan](2026-12-12-ecocrayon-stage-2-ux.md).

## Task 6: Collision resolution

**Files:**
- Create: `src/engine/collision/colliders.ts`, `src/engine/collision/resolve.ts`
- Test: `tests/unit/engine/resolve.test.ts`

**Interfaces:**
- Produces: `resolveMove(from: {x:number;z:number}, delta: {x:number;z:number}, colliders: Collider[], bounds: Bounds): {x:number;z:number}`; `distanceToCollider(p, c): number`.
- `Bounds = { minX: number; maxX: number; minZ: number; maxZ: number }`; the village is 60 × 60, so `WORLD = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }`.

- [x] **Step 1: Write the failing tests**

```ts
const WORLD = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 }
const box: Collider = { kind: 'box', x: 0, z: 0, hw: 1, hd: 1 } // radius 0.4
const circle: Collider = { kind: 'circle', x: 0, z: 0, r: 1 }
it('pushes the circle out of a box from a legal start', () => {
  const p = resolveMove({ x: 1.6, z: 0 }, { x: -0.8, z: 0 }, [box], WORLD)
  expect(p.x).toBeGreaterThanOrEqual(1.4 - 1e-6) // hw 1 + radius 0.4
})
it('slides along a wall instead of stopping', () => {
  const p = resolveMove({ x: 1.5, z: 0 }, { x: -0.3, z: 0.5 }, [box], WORLD)
  expect(p.z).toBeCloseTo(0.5, 5)
  expect(p.x).toBeGreaterThanOrEqual(1.4 - 1e-6)
})
it('resolves a corner without overlap', () => {
  const p = resolveMove({ x: 1.6, z: 1.6 }, { x: -0.8, z: -0.8 }, [box], WORLD)
  expect(distanceToCollider(p, box)).toBeGreaterThanOrEqual(0.4 - 1e-6)
})
it('pushes out of a circle collider', () => {
  const p = resolveMove({ x: 1.8, z: 0 }, { x: -0.8, z: 0 }, [circle], WORLD)
  expect(Math.hypot(p.x, p.z)).toBeGreaterThanOrEqual(1.4 - 1e-6)
})
it('clamps to world bounds', () =>
  expect(resolveMove({ x: 29, z: 0 }, { x: 5, z: 0 }, [], WORLD).x).toBe(30))
it('never returns NaN', () => {
  const p = resolveMove({ x: 3, z: 0 }, { x: 0, z: 0 }, [box], WORLD)
  expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true)
})
```

- [x] **Step 2: Run to fail** — `npm run test -- tests/unit/engine/resolve.test.ts`

- [x] **Step 3: Implement**

X-then-Z resolution with a second pass; circle–AABB and circle–circle push-out; epsilon `1e-4`; never returns NaN. Distance functions live in `colliders.ts` and are reused by the camera and tests. All tests start from non-overlapping positions.

- [x] **Step 4: Run to pass** — `npm run test -- tests/unit/engine/resolve.test.ts`

- [x] **Step 5: Commit**

```bash
git add src/engine/collision tests/unit/engine/resolve.test.ts
git commit -m "feat: circle collision with wall sliding and bounds"
```

## Task 7: Player step and input mapping

**Files:**
- Create: `src/engine/player/stepPlayer.ts`, `src/engine/player/input.ts`
- Test: `tests/unit/engine/stepPlayer.test.ts`, `tests/unit/engine/input.test.ts`

**Interfaces:**
- Consumes: `resolveMove` (T6).
- Produces: `MAX_DT = 0.05`; `stepPlayer(prev: PlayerState, input: InputFrame, dt: number, colliders: Collider[], bounds: Bounds): PlayerState`; `readInput(keys: ReadonlySet<string>): InputFrame`; `shouldHandleGameKey(target: EventTarget | null, panelOpen: boolean): boolean`.

- [x] **Step 1: Write the failing tests (Review Focus #1)**

```ts
it('is frame-rate independent below the clamp', () => {
  const a = stepPlayer(S0, { moveX: 0, moveZ: 1, run: false }, 0.04, [], WORLD)
  let b = stepPlayer(S0, { moveX: 0, moveZ: 1, run: false }, 0.02, [], WORLD)
  b = stepPlayer(b, { moveX: 0, moveZ: 1, run: false }, 0.02, [], WORLD)
  expect(b.position.z).toBeCloseTo(a.position.z, 5)
})
it('clamps a 2 second delta spike to one MAX_DT step', () => {
  const spike = stepPlayer(S0, { moveX: 0, moveZ: 1, run: true }, 2.0, [], WORLD)
  const normal = stepPlayer(S0, { moveX: 0, moveZ: 1, run: true }, MAX_DT, [], WORLD)
  expect(spike.position).toEqual(normal.position)
  expect(spike.position.z).toBeLessThanOrEqual(6 * MAX_DT + 1e-6)
})
it('normalises diagonal input', () => {
  const p = stepPlayer(S0, { moveX: 1, moveZ: 1, run: false }, 0.05, [], WORLD)
  const v = Math.hypot(p.velocity.x, p.velocity.z)
  expect(v).toBeLessThanOrEqual(3.2 + 1e-6)
})
it('maps WASD, arrows and shift', () => {
  expect(readInput(new Set(['KeyW']))).toEqual({ moveX: 0, moveZ: 1, run: false })
  expect(readInput(new Set(['ArrowUp', 'ShiftLeft'])).run).toBe(true)
})
it('ignores game keys while typing or a panel is open', () => {
  expect(shouldHandleGameKey({ tagName: 'INPUT' } as unknown as EventTarget, false)).toBe(false)
  expect(shouldHandleGameKey({ tagName: 'TEXTAREA' } as unknown as EventTarget, false)).toBe(false)
  expect(shouldHandleGameKey({ isContentEditable: true } as unknown as EventTarget, false)).toBe(false)
  expect(shouldHandleGameKey({ tagName: 'BODY' } as unknown as EventTarget, true)).toBe(false)
  expect(shouldHandleGameKey({ tagName: 'BODY' } as unknown as EventTarget, false)).toBe(true)
})
```

- [x] **Step 2: Run to fail** — `npm run test -- tests/unit/engine/stepPlayer.test.ts`

- [x] **Step 3: Implement**

`MAX_DT = 0.05`; accelerate velocity toward `input * speed` at 20 or decelerate at 25; integrate with the trapezoidal average velocity, then `resolveMove`; yaw from velocity when speed > 0.1; zero velocity under 0.05. `readInput` maps both WASD and arrows. `shouldHandleGameKey` rejects input/textarea/contenteditable targets and any open panel; `Player.tsx` also ignores auto-repeat for the interact key.

- [x] **Step 4: Run to pass** — `npm run test -- tests/unit/engine`

- [x] **Step 5: Commit**

```bash
git add src/engine/player tests/unit/engine
git commit -m "feat: dt-clamped player controller with keyboard input"
```

## Task 8: Village scene, hero buildings, player in the world

**Files:**
- Create: `src/engine/World.tsx`, `src/engine/Lights.tsx`, `src/engine/village/{Village.tsx,HeroBuilding.tsx,props/Tree.tsx}`, `src/engine/player/{Player.tsx,pose.ts}`, `src/engine/worldLayout.ts`
- Modify: `src/app/App.tsx`
- Test: `tests/unit/engine/layout.test.ts` (collider/layout sanity only)

**Interfaces:**
- Consumes: `stepPlayer`, `readInput`, `shouldHandleGameKey`, `getAsset`.
- Produces: `WORLD_BOUNDS` (60 × 60, `x/z ∈ [−30, 30]`), `VILLAGE_COLLIDERS: Collider[]`, `ZONE_ANCHORS: Record<ZoneId, {x:number;z:number}>`; `Player` component that stores `PlayerState` in a ref; `getPlayerPose(): { x: number; z: number; yaw: number }` from `pose.ts`, updated once per frame without React state.

- [x] **Step 1: Write the layout test**

```ts
it('keeps the plaza free of colliders', () => {
  for (const c of VILLAGE_COLLIDERS) expect(distanceToPoint(c, { x: 0, z: 0 })).toBeGreaterThan(3)
})
it('places every zone anchor inside the bounds', () => {
  for (const a of Object.values(ZONE_ANCHORS)) {
    expect(Math.abs(a.x)).toBeLessThanOrEqual(28)
    expect(Math.abs(a.z)).toBeLessThanOrEqual(28)
  }
})
```

- [x] **Step 2: Run to fail; Step 3: implement**

Buildings from rounded primitives with a distinct silhouette per zone (school bell tower, garden gate, factory chimney, studio easel, gallery frame). The player is code-generated from the three presets (body, head, cap, simple limb bob) and registered as `generated.player`; no character GLB is required. `Player.tsx` runs `useFrame((_, dt) => { stateRef.current = stepPlayer(...) })`, writes the group transform, and updates `pose.ts` — no React state. Its key listeners call `shouldHandleGameKey(event.target, session.panel !== null)` and ignore `event.repeat` for interact.

- [x] **Step 4: Visual acceptance**

Run: `npm run dev`. Walk from the plaza to each building with WASD; the avatar turns, animates, and never passes through a wall; 60 fps in the dev overlay.

- [x] **Step 5: Commit**

```bash
git add src/engine src/app tests/unit/engine/layout.test.ts
git commit -m "feat: village scene, hero buildings, player controller wiring"
```

## Task 9: Camera clamp ladder and rig

**Files:**
- Create: `src/engine/camera/clampCamera.ts`, `src/engine/camera/CameraRig.tsx`
- Test: `tests/unit/engine/clampCamera.test.ts`

**Interfaces:**
- Produces: `clampCamera(desired: number, hit: number): CameraResult` with `{ distance, hidePlayer, mode }` exactly per spec §6 ladder; `clampCameraHeight(y: number): number` (`y ≥ 0.4`, pure); `CameraRig` consuming both with one raycast per frame.

- [x] **Step 1: Write the failing tests (Review Focus #3)**

```ts
it.each([
  [3.5, Infinity, 3.5, false, 'third'],
  [3.5, 2.0, 1.7, false, 'third'],
  [3.5, 1.5, 1.2, false, 'third'],   // inclusive top of the close rung
  [3.5, 1.2, 1.1, false, 'close'],
  [3.5, 0.9, 0.8, false, 'close'],
  [3.5, 0.7, 0.4, true, 'close'],
  [3.5, 0.4, 0.4, true, 'close'],
  [3.5, 0.3, 0.15, true, 'first'],
  [3.5, 0.15, 0.15, true, 'first'],
  [3.5, 0.149, 0, true, 'first'],
  [3.5, 0.05, 0, true, 'first'],
])('desired %s hit %s', (desired, hit, dist, hide, mode) => {
  const r = clampCamera(desired, hit)
  expect(r.distance).toBeCloseTo(dist, 2)
  expect(r.hidePlayer).toBe(hide)
  expect(r.mode).toBe(mode)
})
it('never places the camera beyond the hit', () => {
  for (const hit of [0.05, 0.1, 0.5, 2.0, 9]) {
    expect(clampCamera(3.5, hit).distance).toBeLessThanOrEqual(hit)
  }
})
it('clamps camera height to the ground floor', () => {
  expect(clampCameraHeight(0)).toBe(0.4)
  expect(clampCameraHeight(0.4)).toBe(0.4)
  expect(clampCameraHeight(1.4)).toBe(1.4)
})
```

- [x] **Step 2: Run to fail; Step 3: implement the ladder exactly**

Rig: pivot at y 1.4, raycaster against `cameraBlockers` (buildings, machines, fences), damped in 0.1 s / out 0.4 s, pitch clamp, auto-align after 0.5 s of movement, wheel distance, `clampCameraHeight` on the final camera y, vignette swap on `mode === 'first'`.

- [x] **Step 4: Visual acceptance**

Stand with the back to the school wall and walk backwards: the camera tightens, hides the avatar, and never shows the inside of the building. Drag to orbit while walking: auto-align resumes after 0.5 s.

- [x] **Step 5: Commit**

```bash
git add src/engine/camera tests/unit/engine/clampCamera.test.ts
git commit -m "feat: obstructed-camera ladder with first-person fallback"
```

## Task 10: Zone triggers and interact prompts

**Files:**
- Create: `src/engine/village/ZoneTrigger.tsx`, `src/ui/hud/InteractPrompt.tsx`, `src/game/data/zones.ts`, `src/game/world.ts`
- Test: `tests/unit/game/nearestTrigger.test.ts`, `tests/unit/game/world.test.ts`

**Interfaces:**
- Produces: `nearestTrigger(pos, yaw, triggers, maxDist = 2.2, halfAngle = Math.PI / 4): ZoneId | null`; `isUnlocked(state, zone): boolean`; `entryFor(zone): 'panel' | 'scene' | 'walk'`; pure save actions `enterZone(state, zone, fromPos, spawn?): SaveState`, `exitZone(state, sceneId, pos): SaveState`, `setScene(state, sceneId, pos): SaveState`, all writing the current scene position first; `spawn` is the destination position for a scene zone and defaults to the saved position for that scene; session actions `openPanel`, `noteLockedAttempt` from T4.
- `ZoneTrigger` reads `getPlayerPose()` from T8 and dispatches: panel zones open the panel, factory switches the scene, garden is walk-in, locked zones call `noteLockedAttempt` and never mutate the save.

- [x] **Step 1: Write the failing tests**

```ts
it('uses the 90° facing cone', () => {
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [T_AT_SOUTH], 2.2, Math.PI / 4)).toBeNull() // behind
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [T_AT_NORTH_45], 2.2, Math.PI / 4)).toBe('school')
})
it('picks the closest of two in the cone', () => {
  const nearSchool = { zone: 'school' as const, x: 0, z: 1.2 }
  const farGarden = { zone: 'garden' as const, x: 0, z: 2.0 }
  expect(nearestTrigger({ x: 0, z: 0 }, 0, [farGarden, nearSchool], 2.2, Math.PI / 4)).toBe('school')
})
it('refuses to enter a locked zone but records the attempt in the session', () => {
  const s = enterZone(initialSave(), 'garden', { x: 1, z: 2 })
  expect(s.world.sceneId).toBe('village')
  expect(s.world.positions.village).toEqual({ x: 1, y: 0, z: 2 })
  useSession.getState().noteLockedAttempt('garden')
  expect(useSession.getState().lockedAttempt).toBe('garden')
  expect('lockedAttempt' in s).toBe(false)
})
it('entering a zone never advances the quest', () => {
  const before = initialSave()
  const after = enterZone({ ...before, world: { ...before.world, unlockedZones: ['plaza','school','garden'] } }, 'garden', { x: 0, z: 0 })
  expect(after.quest.chapter).toBe(before.quest.chapter)
})
it('writes the position and destination spawn on scene change and exit', () => {
  const factory = enterZone(
    { ...initialSave(), world: { ...initialSave().world, unlockedZones: ['plaza','school','factory'] } },
    'factory', { x: 4, z: 5 }, { x: 0, y: 0, z: 4.4 },
  )
  expect(factory.world.sceneId).toBe('factory')
  expect(factory.world.positions.village).toEqual({ x: 4, y: 0, z: 5 })
  expect(factory.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
  const back = exitZone(factory, 'factory', { x: 0, z: 4.4 })
  expect(back.world.sceneId).toBe('village')
  expect(back.world.positions.factory).toEqual({ x: 0, y: 0, z: 4.4 })
})
```

- [x] **Step 2: Run to fail; Step 3: implement**

Prompt text from `copy.vi.ts`. Panels request `frameloop="never"` via the session store; closing restores the loop. A locked zone's sign text comes from the zone data. The initial save has `unlockedZones: ['plaza','school']`; plaza is always open.

- [x] **Step 4: Visual acceptance**

Walk up to the school door: the pill appears only within 2.2 m and in front. Turn away: it disappears. At the garden gate before school completion: closed gate and the "Hoàn thành bài học…" sign.

- [x] **Step 5: Commit**

```bash
git add src/engine/village src/ui/hud src/game tests/unit/game
git commit -m "feat: proximity triggers, locked gates, zone entry"
```

## Task 11: HUD completion, tutorial guide, settings, and SFX

**Files:**
- Modify: `src/ui/hud/{StatsBar,ObjectiveBar,MiniMap,GuideBubble}.tsx`, `src/styles/hud.css`
- Create: `src/ui/hud/{InventoryStrip,TutorialSequence}.tsx`, `src/ui/screens/{Pause,Settings,BagPanel,DevPanel}.tsx`, `src/ui/common/StarBurst.tsx`, `src/ui/common/useFocusTrap.ts`, `src/lib/audio.ts`
- Modify: `src/app/PanelHost.tsx`
- Test: `tests/unit/ui/{formatStats,settings,audio,devPanel}.test.ts`

**Interfaces:**
- Consumes: `levelFor`, store selectors, `useSession`. `TutorialSequence` takes an `onComplete` prop and never imports game rules.
- Produces: `formatStats(state): { stars: string; green: string; level: string }`; `formatItems(state): { seeds: string; carrot: string; box: string }`; `minimapPoints(state): { x: number; y: number; locked: boolean }[]`; `clampVolume(v: number): number`; `playSfx(id: SfxId, settings): void`; `TUTORIAL_LINES` (four explicit `COPY` keys: welcome, move, interact, objective); `isDevPanelAvailable(env): boolean` (`VITE_TEST_HOOKS === '1'`); `useFocusTrap(ref, active)`.
- `BagPanel` lists inventory, badges, and painting metadata and is opened from the HUD bag button through `session.openPanel('bag')`. `InventoryStrip` shows seeds, carrot, and crayon box counts with text labels, so every hand-off is visible.
- `Settings` owns mute, volume, reduced motion, and a confirmed **Bắt đầu lại** action that calls `reset()` and returns the player to the plaza.
- `DevPanel` is mounted only when `isDevPanelAvailable(import.meta.env)`; it shows a read-only save snapshot and closes on `Ctrl+Shift+D` or Esc.

- [x] **Step 1: Write the failing test** — stars render as `"0 ⭐"`, level as `"Cấp 1"`, items as `"Hạt giống 0"`, `"Cà rốt 0"`, `"Hộp màu 0"`; locked minimap points are flagged; `clampVolume(-1) === 0`, `clampVolume(2) === 1`; `playSfx` is a no-op when `settings.muted` is true; `isDevPanelAvailable({ VITE_TEST_HOOKS: '0' })` is false.
- [x] **Step 2: Implement the HUD** — stats, item strip, objective pill with `aria-live="polite"`, SVG minimap, guide bubble, and a four-line tutorial sequence. The sequence calls its `onComplete` prop; T13 wires that to `advance({ type: 'TUTORIAL_DONE' })`.
- [x] **Step 3: Implement settings, bag, and accessibility** — mute, volume slider, reduced-motion toggle (mirrored to `prefers-reduced-motion`), reset with confirmation, bag panel, focus trap in every overlay, visible 3 px focus ring, labelled icon buttons, and logical tab order. Five SFX wired to click, correct, wrong, harvest, stamp; no autoplay before the first click.
- [x] **Step 4: Visual acceptance** — HUD is legible at 1280×720 and 1920×1080 with no overlap; item counts update after seed/carrot/box grants; mute survives reload; reduced motion removes transitions and confetti travel; Tab never escapes an open panel; `Ctrl+Shift+D` opens the dev panel in a hooks build and does nothing in production.
- [x] **Step 5: Commit and tag**

```bash
git add src/ui src/lib src/styles tests/unit/ui
git commit -m "feat: HUD, tutorial guide, settings, and sound effects"
git tag stage-2
```

---

# Stage 3 — School and the Quest Axis

## Task 12: Rewards table and idempotent `award`

**Files:**
- Create: `src/game/rewards.ts`
- Test: `tests/unit/game/rewards.test.ts`

**Interfaces:**
- Produces: `REWARDS: Record<RewardId, RewardDef>`; `award(state: SaveState, id: RewardId): SaveState`; `awardAll(state: SaveState, ids: RewardId[]): SaveState`; `RewardDef = { stars?: number; green?: number; badge?: BadgeId; item?: 'seeds'|'carrot'|'crayonbox' }`.
- Garden ids are explicit: `gp.water.1`, `gp.water.2`, `gp.water.3` (1 green each), `item.carrot` (+3 stars), `badge.gardener` (badge). They are consumed by T16, not by a separate UI path.

- [x] **Step 1: Write the failing tests (Review Focus #4)**

```ts
it('grants stars once', () => {
  const a = award(initialSave(), 'item.carrot')
  expect(award(a, 'item.carrot')).toEqual(a)       // no state change on replay
  expect(a.rewards.stars).toBe(3)
})
it('never grants two carrots', () => {
  const a = award(initialSave(), 'item.carrot')
  expect(award({ ...a, rewards: { ...a.rewards, awarded: [] } }, 'item.carrot').inventory.carrots).toBe(1)
})
it('records every applied id', () => {
  expect(award(initialSave(), 'badge.scholar').rewards.badges).toContain('scholar')
  expect(award(initialSave(), 'badge.scholar').rewards.awarded).toContain('badge.scholar')
})
it('totals 18 stars across the MVP table', () => {
  const ids = ['lesson.name.carrot','lesson.color.match','lesson.shape.carrot','item.carrot','item.crayonbox','badge.artist','badge.master']
  expect(awardAll(initialSave(), ids).rewards.stars).toBe(18)
})
```

- [x] **Step 2: Run to fail; Step 3: implement the §14 table verbatim**

- [x] **Step 4: Run to pass; Step 5: Commit**

```bash
git add src/game/rewards.ts tests/unit/game/rewards.test.ts
git commit -m "feat: idempotent reward ledger"
```

## Task 13: Quest/world split, stage machine, objective derivation

**Files:**
- Create: `src/game/advance.ts`, `tests/unit/game/fuzz.ts`
- Modify: `src/game/world.ts`, `src/game/types.ts`, `src/app/App.tsx`
- Test: `tests/unit/game/advance.test.ts`

**Interfaces:**
- Consumes: `award` (T12).
- Produces: `advance(state: SaveState, event: GameEvent): SaveState`; `objectiveFor(state: SaveState): { text: string; zone: ZoneId }` (derived, never stored); test-only `eventFuzz(n): GameEvent[]` in `tests/unit/game/fuzz.ts`.

- [x] **Step 1: Write the failing tests**

```ts
it('tutorial moves intro → school', () =>
  expect(advance(initialSave(), { type: 'TUTORIAL_DONE' }).quest.chapter).toBe('school'))
it('is monotonic — an old event cannot move the chapter back', () => {
  const s = { ...initialSave(), quest: { chapter: 'factory' as const } }
  expect(advance(s, { type: 'TUTORIAL_DONE' }).quest).toEqual(s.quest)
})
it('three correct lessons award the school table once and unlock the garden', () => {
  let s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const)
    s = advance(s, { type: 'LESSON_ANSWERED', lessonId, correct: true })
  expect(s.quest.chapter).toBe('garden')
  expect(s.world.unlockedZones).toContain('garden')
  expect(s.inventory.seeds).toBe(1)
  expect(s.rewards.stars).toBe(6)
  expect(s.rewards.badges).toContain('scholar')
  expect(advance(s, { type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true }).rewards.stars).toBe(s.rewards.stars)
})
it('ignores an event that does not match the chapter', () => {
  const s = advance(initialSave(), { type: 'TUTORIAL_DONE' })
  expect(advance(s, { type: 'HARVESTED' })).toEqual(s)
})
it('derives the objective without storing it', () =>
  expect(objectiveFor({ ...initialSave(), quest: { chapter: 'garden' } }).text).toMatch(/khu vườn/i))
it('keeps invariants over a fuzz sequence of random events', () => {
  let s = initialSave()
  for (const event of eventFuzz(200)) {
    s = advance(s, event)
    expect(() => assertInvariants(s)).not.toThrow()
  }
})
```

- [x] **Step 2: Run to fail; Step 3: implement**

Each correct `LESSON_ANSWERED` awards `lesson.<id>` (+2 stars); the third also awards `item.seeds` and `badge.scholar` through `awardAll` before unlocking the garden. Chapter guards per stage table, implemented incrementally: T13 covers `intro` → `school` and the garden unlock; T16 adds the garden events and their rewards; T19 adds the factory branch (delegating to `applyFactoryStep`); T27 adds the painting branch (delegating to `applyPainting`); T30 adds the hang branch. An event for a chapter that is not yet implemented is ignored, so each task's tests stay green on its own. `App.tsx` now wires `TutorialSequence.onComplete` to `advance({ type: 'TUTORIAL_DONE' })`. The fuzz helper generates typed events and is reused by T16/T19/T27/T30.

- [x] **Step 4: Run to pass; Step 5: Commit**

```bash
git add src/game tests/unit/game/advance.test.ts tests/unit/game/fuzz.ts
git commit -m "feat: monotonic quest stage machine with derived objectives"
```

## Task 13A: Practice shell and per-zone reset (Stage 3, before panels)

**Files:**
- Create: `src/game/practice.ts`, `tests/fixtures/saves.ts`, `src/ui/screens/PracticeChoice.tsx`
- Modify: `src/game/session.ts`, `src/game/store.ts`, `src/game/types.ts`, `src/app/PanelHost.tsx`, `src/engine/village/ZoneTrigger.tsx`
- Test: `tests/unit/game/practice.test.ts`

**Interfaces:**
- Consumes: `SaveState` (T1), `useSession` (T4), `useGame` (T2).
- Produces: `createPractice(durable: SaveState, zone: ZoneId): SaveState` (deep clone + per-zone reset only); `activeSave(session, durable): SaveState`; `practiceHeader(session): string`; `isCompletedZone(save, zone): boolean`; `advancePractice(state, event, zone): SaveState` (zone-local replay that bypasses chapter guards but still uses `award`; `quest.chapter` and `world.unlockedZones` stay frozen at the durable values); `useActiveSave(): SaveState`; `applyActive(updater): void`; `applyActiveEvent(event): void` (routes to `advancePractice` in practice, `advance` in quest); session actions `offerPractice(zone)`, `dismissPractice()`, `enterPractice(durable, zone, returnTo)` and `exitPractice(): { sceneId; position } | null`.
- `session.practicePrompt: ZoneId | null` is set by `ZoneTrigger` only when `isCompletedZone(save, zone)`; `PracticeChoice` renders **Vào** (normal entry) and **Luyện tập** (practice) and is keyboard reachable through the normal focus order.
- `isCompletedZone` compares the fixed chapter order: school at `garden`, garden at `factory`, factory at `studio`, studio at `gallery`, gallery at `complete`. It reads progress, never the live scene.
- Per-zone reset: School `lessonsDone = []`; Garden `planted = false`, `waterings = 0`, `seeds = 1`; Factory `factoryStepsDone = []`, `carrots = 1`; Studio/Gallery clone but disable save/hang. `awarded`, badges, stars, chapter, unlocks, and all other inventory stay untouched.
- `enterPractice` stores the pre-entry `{ sceneId, position }`, clears `practicePrompt`, and `exitPractice` returns the pose so the caller restores it instead of teleporting to the plaza.
- `tests/fixtures/saves.ts` exports `completedSave()`: every zone complete, all 18 stars, 5 badges, `certificateAt` set, garden `planted: false`/`waterings: 0`/`seeds: 0`, factory complete, and two painting metadata entries. Because the garden/factory/painting branches do not exist yet at T13A, `completedSave()` starts as a synthetic, invariant-valid snapshot; T29 replaces its body with the event replay through studio (16 stars, 4 badges), and T30 finalises it with `PAINTING_HUNG` (18 stars, 5 badges, `certificateAt`) so the final fixture is fully event-built. The later `gardenReadySave()`/`factoryReadySave()`/`studioReadySave()` builders replay the real prefixed event sequence from `initialSave()` (never by hand-editing `awarded`), stopping before the zone under test. `gardenReadySave()` therefore has 6 stars and no carrot grant, `factoryReadySave()` has the carrot and 9 stars, and `studioReadySave()` has the box and 13 stars, so each segment spec observes exactly the grants its zone owns.

- [x] **Step 1: Write the failing tests**

```ts
it('resets only the entered zone in the clone', () => {
  const durable = completedSave()
  const clone = createPractice(durable, 'garden')
  expect(clone.inventory).toMatchObject({ planted: false, waterings: 0, seeds: 1 })
  expect(clone.progress.lessonsDone).toEqual(durable.progress.lessonsDone)
  expect(clone.rewards).toEqual(durable.rewards)
  expect(durable.inventory.planted).toBe(false) // original untouched
})
it('never writes the durable store or localStorage', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { setItem, getItem: vi.fn(() => null), removeItem: vi.fn() })
  useSession.getState().enterPractice(durable, 'school', { sceneId: 'village', position: { x: 3, y: 0, z: 4 } })
  applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId: 'name.carrot', correct: true })
  useSession.getState().exitPractice()
  expect(durable).toEqual(before)
  expect(setItem).not.toHaveBeenCalledWith('ecocrayon-save', expect.anything())
})
it('restores the pre-entry scene and position', () => {
  useSession.getState().enterPractice(completedSave(), 'factory', { sceneId: 'village', position: { x: 3, y: 0, z: 4 } })
  expect(useSession.getState().mode).toBe('practice')
  expect(useSession.getState().exitPractice()).toEqual({ sceneId: 'village', position: { x: 3, y: 0, z: 4 } })
  expect(useSession.getState().mode).toBe('quest')
})
it('labels practice in the HUD', () =>
  expect(practiceHeader({ mode: 'practice' } as Session)).toMatch(/Luyện tập/))
it('offers practice only for a completed zone', () => {
  const save = completedSave()
  expect(isCompletedZone(save, 'garden')).toBe(true)
  expect(isCompletedZone(initialSave(), 'garden')).toBe(false)
  useSession.getState().offerPractice('garden')
  expect(useSession.getState().practicePrompt).toBe('garden')
  useSession.getState().dismissPractice()
  expect(useSession.getState().practicePrompt).toBeNull()
})
```

- [x] **Step 2: Run to fail; Step 3: implement**

`createPractice` uses `structuredClone` and a pure per-zone reset table. `useActiveSave` is the only selector components use; `applyActive` routes writes to `session.practice` when present, otherwise to the durable store. `applyActiveEvent` uses `advancePractice` in practice so a completed chapter's guards do not block a replay, while `award` still blocks duplicate stars, badges, and items; `advancePractice` never changes `quest.chapter` or `world.unlockedZones`. T13A ships the school dispatch arm and the full reset table; T16 adds the garden arm and T19 the factory arm, so practice replay is complete by the stage that owns each zone. The persist middleware remains attached only to `useGame`; the session store is never persisted. Practice entry is offered only for a completed zone, otherwise normal quest entry runs. Studio save and gallery hang are disabled while `session.practice` exists.

- [x] **Step 4: Run to pass; Step 5: Commit**

```bash
git add src/game src/ui tests/unit/game/practice.test.ts tests/fixtures
git commit -m "feat: practice shell with per-zone reset and active-save routing"
```

## Task 14: School panel with keyboard answer paths

**Files:**
- Create: `src/game/data/lessons.ts`, `src/game/lessons.ts`, `src/ui/zones/SchoolPanel.tsx`, `src/ui/zones/school/{LessonCard,ColorMatch,SilhouettePick}.tsx`
- Modify: `src/app/PanelHost.tsx`, `src/game/data/copy.vi.ts`
- Test: `tests/unit/game/lessons.test.ts`

**Interfaces:**
- Produces: `LESSONS: Lesson[]` (3 entries; content references `COPY` keys, no inline Vietnamese); `answer(state: SaveState, lessonId, choiceId): { state: SaveState; feedback: 'correct'|'retry' }`; `DraftAnswer = { lifted: string|null; target: string|null }`; `resolveDrop(item: string, target: string): boolean`.
- `PanelHost` registers `school` here. The panel reads `useActiveSave()`, so answers in practice never touch the durable save; the header shows `practiceHeader(session)`.

- [x] **Step 1: Write the failing tests**

```ts
it('a wrong answer gives a retry hint and no penalty', () => {
  const r = answer(initialSave(), 'name.carrot', 'beet')
  expect(r.feedback).toBe('retry')
  expect(r.state.rewards.stars).toBe(0)
  expect(r.state.progress.lessonsDone).toEqual([])
})
it('a correct answer marks the lesson once', () => {
  const a = answer(initialSave(), 'name.carrot', 'carrot').state
  expect(answer(a, 'name.carrot', 'carrot').state.progress.lessonsDone).toEqual(['name.carrot'])
})
it('keyboard lift/drop recognises a correct pair', () => {
  expect(resolveDrop('carrot', 'orange')).toBe(true)
  expect(resolveDrop('carrot', 'purple')).toBe(false)
})
```

- [x] **Step 2: Run to fail; Step 3: implement**

Three lessons exactly as spec §9. `answer` is a view-model wrapper over `advance`; it never mutates stars or inventory itself. Colour match is click/tap select then target select; keyboard is `Enter` to lift, arrows to change target, `Enter` to drop. This is the approved select-target simplification, not a drag gesture (§2.1). Silhouette is a 3-button choice. No penalties, no timers. The panel traps focus and announces feedback through `aria-live="polite"`.

- [x] **Step 4: Visual acceptance + verify**

Open the panel at 1280×720: all three cards, 56 px targets, focus ring visible after Tab, focus cannot leave the dialog, feedback is announced, speaker button hidden when `speechSynthesis` is unavailable. Re-enter a completed school in practice and confirm the header reads "Luyện tập".

- [x] **Step 5: Commit**

```bash
git add src/game src/ui/zones tests/unit/game/lessons.test.ts
git commit -m "feat: three keyboard-accessible school lessons"
```

## Task 15: First-loop E2E, full journey to the garden

**Files:**
- Create: `playwright.config.ts`, `src/app/testHooks.ts`, `src/test-hooks.d.ts`, `tests/e2e/helpers/walk.ts`, `tests/e2e/helpers/fixtures.ts`, `tests/e2e/journey-school.spec.ts`
- Modify: `src/app/App.tsx`, `package.json` (`build:e2e`, `build:prod`, `e2e`)

**Interfaces:**
- Produces: `installTestHooks(api): void` (no-op unless `VITE_TEST_HOOKS === '1'`); read-only `window.__ECOCRAYON__` with `playerPosition(): Vec3`, `cameraYaw(): number`, `snapshot(): SaveState`, `chapter(): Chapter`; `walkTo(page, target, opts?)`, `waitForChapter(page, chapter)`, `pressInteract(page)`, `openPanel(page, panel)`, `seedSave(page, save)`.
- `tests/fixtures/saves.ts` is created in T13A (`completedSave()`); later segment tasks add their own builder (`gardenReadySave` in T17, `factoryReadySave` in T25, `studioReadySave` in T28).
- Two Playwright projects: `chromium-hooks` (`testMatch: /journey-school|garden|factory|studio|full-journey|revisit|persistence|a11y-keyboard/`) against a hooks build on 4173; `production` (`testMatch: /prod-hooks/`) against a normal build on 4174. Each project has its own `webServer` entry and `baseURL`; the top-level config sets `use.reducedMotion: 'reduce'` and `timeout: 30_000`.
- `seedSave` writes the exact `{ state: SaveState, version: 1 }` envelope through `addInitScript`; it is used only by segment specs, never the full journey.

- [x] **Step 1: Write the config, hooks, and steering helper**

```ts
// playwright.config.ts (shape)
timeout: 30_000,
use: { reducedMotion: 'reduce' },
projects: [
  {
    name: 'chromium-hooks',
    testMatch: /journey-school|garden|factory|studio|full-journey|revisit|persistence|a11y-keyboard/,
    use: { baseURL: 'http://127.0.0.1:4173' },
    webServer: {
      command: 'VITE_TEST_HOOKS=1 npm run build:e2e && npm run preview -- --outDir dist-e2e --port 4173',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: !process.env.CI,
    },
  },
  {
    name: 'production',
    testMatch: /prod-hooks/,
    use: { baseURL: 'http://127.0.0.1:4174' },
    webServer: {
      command: 'VITE_TEST_HOOKS= npm run build:prod && npm run preview -- --outDir dist --port 4174',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: !process.env.CI,
    },
  },
]
```

`testHooks.ts` attaches the frozen read-only API only when the env flag is set; `test-hooks.d.ts` declares it for TypeScript.

```ts
export async function walkTo(
  page: Page,
  target: { x: number; z: number },
  opts: { timeout?: number } = {},
) {
  const timeout = opts.timeout ?? 20_000
  const deadline = Date.now() + timeout
  let last: { x: number; z: number } | null = null
  const keys = new Set<string>()
  try {
    while (true) {
      const state = await page.evaluate(([tx, tz]) => {
        const api = window.__ECOCRAYON__
        if (!api) return null
        const p = api.playerPosition()
        return { x: p.x - tx, z: p.z - tz, yaw: api.cameraYaw() }
      }, [target.x, target.z])
      if (!state) throw new Error('test hook missing')
      last = { x: state.x + target.x, z: state.z + target.z }
      if (Math.hypot(state.x, state.z) < 0.9) break
      if (Date.now() > deadline) {
        throw new Error(
          `walkTo timed out after ${timeout} ms toward (${target.x}, ${target.z}); ` +
          `last position (${last.x.toFixed(2)}, ${last.z.toFixed(2)})`,
        )
      }
      const desired = Math.atan2(-state.x, -state.z) // world direction to target
      const rel = Math.atan2(Math.sin(desired - state.yaw), Math.cos(desired - state.yaw))
      const sector = Math.round(rel / (Math.PI / 4)) // 0 fwd, ±1 diagonal, ±2 side, ±3 diagonal, ±4 back
      const next = new Set([
        Math.abs(sector) <= 1 ? 'KeyW' : '',
        Math.abs(sector) >= 3 ? 'KeyS' : '',
        sector === 1 || sector === 2 || sector === 3 ? 'KeyA' : '',
        sector === -1 || sector === -2 || sector === -3 ? 'KeyD' : '',
      ].filter(Boolean))
      for (const k of keys) if (!next.has(k)) await page.keyboard.up(k)
      for (const k of next) if (!keys.has(k)) await page.keyboard.down(k)
      keys.clear(); for (const k of next) keys.add(k)
      await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => r())))
    }
  } finally {
    for (const k of keys) await page.keyboard.up(k)
  }
}
```

The helper reads the camera yaw each tick and steers with the W/A/S/D quadrant; it yields on `requestAnimationFrame`, does not assume one key or a fixed duration, and all gameplay waits remain predicates. The default 20 s deadline throws a diagnostic with the target and last position instead of hanging; `opts.timeout` raises it for long routes only. `waitForChapter` polls `window.__ECOCRAYON__.chapter()`; `pressInteract` presses `KeyE` and waits for the panel/zone predicate; `openPanel` waits for the dialog role.

- [x] **Step 2: Write the failing spec**

Clean save → title → avatar "Bin" → tutorial → `walkTo` the school door → `pressInteract` → answer all three lessons through the keyboard path → close panel → assert HUD seeds `1` and objective mentions the garden.

- [x] **Step 3: Run and fix until green**

Run: `npm run build:e2e && npx playwright test --project=chromium-hooks tests/e2e/journey-school.spec.ts`
Expected: pass. No `waitForTimeout` for gameplay; no stage jump or teleport in this spec.

- [x] **Step 4: Commit and tag**

```bash
git add playwright.config.ts src/app/App.tsx src/app/testHooks.ts src/test-hooks.d.ts tests/e2e package.json
git commit -m "test: closed-loop e2e from title to garden unlock"
git tag stage-3
```

---

# Stage 4 — Garden

## Task 16: Garden reducer and 3D plot

**Files:**
- Create: `src/game/garden.ts`, `src/engine/village/GardenPlot.tsx`
- Modify: `src/game/advance.ts`, `src/game/practice.ts`, `src/engine/village/Village.tsx`
- Test: `tests/unit/game/garden.test.ts`

**Interfaces:**
- Produces: `applyPlant(state: SaveState)`, `applyWater(state: SaveState)`, `applyHarvest(state: SaveState)`; `growthStage(state): 0|1|2|3`.
- `applyWater` calls `award(state, \`gp.water.${nextWatering}\`)`; `applyHarvest` calls `awardAll(state, ['item.carrot', 'badge.gardener'])`. Replays are blocked by `awarded`, so practice cannot duplicate a green point, star, or badge.

- [x] **Step 1: Write the failing tests**

```ts
it('plants by consuming the seed', () => {
  const s = applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } })
  expect(s.inventory.planted).toBe(true)
  expect(s.inventory.seeds).toBe(0)
})
it('cannot water an empty bed', () =>
  expect(applyWater(initialSave())).toEqual(initialSave()))
it('needs three waterings to harvest and awards the garden table', () => {
  let s = applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } })
  for (let i = 0; i < 3; i++) s = applyWater(s)
  expect(s.inventory.waterings).toBe(3)
  expect(s.rewards.greenPoints).toBe(3)
  const harvested = applyHarvest(s)
  expect(harvested.inventory.carrots).toBe(1)
  expect(harvested.rewards.stars).toBe(3)
  expect(harvested.rewards.badges).toContain('gardener')
  expect(() => assertInvariants(s)).not.toThrow()
})
it('does not harvest before ready', () => {
  const s = applyWater(applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } }))
  expect(applyHarvest(s)).toEqual(s)
})
it('awards each green point and the harvest once, even on replay', () => {
  const ready = applyWater(applyWater(applyWater(applyPlant({ ...initialSave(), inventory: { ...initialSave().inventory, seeds: 1 } }))))
  const harvested = applyHarvest(ready)
  expect(applyHarvest(harvested)).toEqual(harvested)
})
```

- [x] **Step 2: Run to fail; Step 3: implement**

`GardenPlot` renders four stage meshes (mound, sprout, leafy, ready) selected by `growthStage`; a 0.6 s scale pop on change; a carrot mesh arcs to the HUD on harvest. Prompts come from T10. `advance` adds the `PLANTED`, `WATERED`, and `HARVESTED` branches, delegating to these functions; no UI component mutates inventory directly.

- [x] **Step 4: Visual acceptance**

Plant, water three times watching each stage appear, harvest, then replay in practice (T13A): HUD green points, stars, and badge do not change on exit; no pop-in, no missing-stage frame.

- [x] **Step 5: Commit**

```bash
git add src/game src/engine/village tests/unit/game/garden.test.ts
git commit -m "feat: 3d garden growth loop with harvest"
```

## Task 17: Garden E2E

**Files:**
- Create: `tests/e2e/garden.spec.ts`
- Modify: `tests/fixtures/saves.ts` (add `gardenReadySave()`)

- [x] **Step 1: Write the spec** — `seedSave(page, gardenReadySave())` from `tests/fixtures/saves.ts`, walk to the bed, plant, walk to the can, water ×3 (each followed by a `waitForFunction` on `waterings`), harvest, assert HUD carrot `1`, green points `3`, stars increased by `3`, badge `gardener`, and objective mentions the factory.
- [x] **Step 2: Run** — `npx playwright test --project=chromium-hooks tests/e2e/garden.spec.ts`
- [x] **Step 3: Commit and tag**

```bash
git add tests/e2e/garden.spec.ts tests/fixtures/saves.ts && git commit -m "test: garden planting to harvest e2e" && git tag stage-4
```

---

# Stage 5 — Factory

## Task 18 (F1): Factory room shell

**Files:**
- Create: `src/engine/factory/FactoryRoom.tsx`, `src/engine/factory/roomColliders.ts`
- Modify: `src/engine/World.tsx`, `src/engine/player/Player.tsx`, `src/ui/hud/ObjectiveBar.tsx`
- Test: `tests/unit/engine/factoryColliders.test.ts`

**Interfaces:**
- Produces: `FACTORY_BOUNDS = { minX: -7, maxX: 7, minZ: -5, maxZ: 5 }`, `FACTORY_COLLIDERS`, `FACTORY_SPAWN = { x: 0, z: 4.4, yaw: Math.PI }`.
- The room is 14 wide (x ∈ [−7, 7]) × 10 deep (z ∈ [−5, 5]); the door alcove is at z = 5, so the spawn at 4.4 is inside the room by 0.6 and outside every station collider. Yaw is set to π on door entry and is not persisted; only the position survives a reload.
- The room mounts on first factory entry and stays mounted but hidden after exit for instant re-entry (spec §6). Only the Stage 10 performance fallback may unmount it on exit.

- [x] **Step 1: Test** — the spawn point is inside bounds and clear of every collider by ≥ 0.6; the door trigger is reachable; entering from the village writes `FACTORY_SPAWN` to `world.positions.factory`; a mid-factory reload restores the saved `positions.factory`.
- [x] **Step 2–3: Implement** — 14 × 10 room, eight station stands in a line, door back to the village, same camera rig. A door entry calls `enterZone(state, 'factory', fromPos, FACTORY_SPAWN)`; boot with `sceneId === 'factory'` restores `world.positions.factory` unchanged.
- [x] **Step 4: Visual acceptance** — enter, walk the line, exit; camera rungs still correct indoors.
- [x] **Step 5: Commit**

```bash
git add src/engine/factory src/engine tests/unit/engine
git commit -m "feat: factory room shell with colliders and spawn"
```

## Task 19 (F2): Station framework and process data

**Files:**
- Create: `src/game/data/factoryProcess.ts`, `src/game/factory.ts`, `src/engine/factory/Station.tsx`, `src/ui/common/ProgressDots.tsx`
- Modify: `src/game/practice.ts`
- Test: `tests/unit/game/factory.test.ts`

**Interfaces:**
- Produces: `FACTORY_STEPS: FactoryStep[]` (8, ordered); `nextStep(state: SaveState): FactoryStepId | null`; `applyFactoryStep(state: SaveState, step): SaveState`.

- [x] **Step 1: Write the failing tests**

```ts
it('enforces the prefix', () => {
  const s = withCarrot(initialSave())
  expect(applyFactoryStep(s, 'cut')).toEqual(s)            // cannot skip receive
  expect(nextStep(s)).toBe('receive')
})
it('marks receive complete and moves the prefix to wash', () => {
  const s = applyFactoryStep(withCarrot(initialSave()), 'receive')
  expect(s.progress.factoryStepsDone).toEqual(['receive'])
  expect(nextStep(s)).toBe('wash')
})
it('ignores a duplicate press', () => {
  const s = applyFactoryStep(withCarrot(initialSave()), 'receive')
  expect(applyFactoryStep(s, 'receive')).toEqual(s)
})
it('stops at pack without granting its hand-off', () => {
  /* run seven steps; pack is the last step and its grant is owned by F6/T23 */
  expect(nextStep(sevenStepsDone())).toBe('pack')
})
```

`withCarrot` and `sevenStepsDone` are local test helpers. The receive consumption and the pack grant are deliberately not asserted here; T20 and T23 own those behaviours.

- [x] **Step 2: Run to fail; Step 3: implement** — `Station` shows the station name, an enabled/disabled state and the "Chưa tới bước này" label.

- [x] **Step 4: Visual acceptance** — eight dots; exactly one station glows.

- [x] **Step 5: Commit**

```bash
git add src/game src/engine/factory src/ui/common tests/unit/game/factory.test.ts
git commit -m "feat: factory station framework with prefix-enforced process"
```

## Task 20 (F3): Stations 1–2 — receive and wash

**Files:**
- Create: `src/engine/factory/MachineFx.tsx`
- Modify: `src/engine/factory/{FactoryRoom,Station}.tsx`, `src/game/factory.ts`, `src/game/data/factoryProcess.ts`
- Test: `tests/unit/game/factoryEarly.test.ts`

- [x] **Step 1: Write the failing tests** — receive consumes the carrot exactly once; wash is locked until receive completes; pressing receive twice is a no-op.
- [x] **Step 2–3: Implement** — receive (carrot drops on tray) and wash (spray). `applyFactoryStep` in `src/game/factory.ts` owns the one-time carrot consumption for `receive`; the reducer only receives discrete completions, and no UI code mutates inventory.
- [x] **Step 4: Visual acceptance** — carrot lands on the tray, spray plays once, step 2 stays locked until step 1 completes.
- [x] **Step 5: Commit**

```bash
git add src/engine/factory src/game tests/unit/game/factoryEarly.test.ts
git commit -m "feat: factory receive and wash stations"
```

## Task 21 (F4): Stations 3–4 — cut and dry

**Files:**
- Create: `src/game/dryBar.ts`
- Modify: `src/engine/factory/{Station,MachineFx}.tsx`, `src/game/data/factoryProcess.ts`
- Test: `tests/unit/game/{dryBar,factoryDry}.test.ts`

**Interfaces:**
- Produces: `startDry(): DryTimer`; `pressDry(timer: DryTimer): DryTimer`; `tickDry(timer, dt): DryTimer`; `isDryComplete(timer): boolean`. A pure state machine, not component state, so the "press again during the bar" rule is testable in the node test environment. `pressDry` starts an idle timer, ignores a running or complete timer, and returns the same object in the ignored case.
- [x] **Step 1: Write the failing tests** — `tickDry` reaches complete at 2 s and is frame-rate independent below the clamp; `pressDry` on a running timer returns the same timer and does not restart it; only `complete` emits the `dry` completion.
- [x] **Step 2–3: Implement** — cut (slices appear) and dry (2 s bar driven by `dryBar.ts`). `Station` renders the bar from the pure timer; rapid presses cannot skip it.
- [x] **Step 4: Visual acceptance** — slices appear, the bar fills smoothly, and mashing E does not advance the step early.
- [x] **Step 5: Commit**

```bash
git add src/game/dryBar.ts src/engine/factory src/game/data/factoryProcess.ts tests/unit/game
git commit -m "feat: factory cut and dry stations with pure dry timer"
```

## Task 22 (F5): Stations 5–6 — grind/filter and wax mix

**Files:**
- Modify: `src/game/factory.ts`, `src/game/data/factoryProcess.ts`, `src/engine/factory/{Station,MachineFx}.tsx`
- Test: `tests/unit/game/factoryMix.test.ts`

**Interfaces:**
- Produces: `canStartStation(step: FactoryStepId, ui: { colour: string | null }): boolean`. Colour is transient UI state and is never added to `SaveState` or `factoryStepsDone`; it only changes the pot/machine animation.

- [x] **Step 1: Write the failing test** — `canStartStation('mix', { colour: null })` is false; with `{ colour: '#F58220' }` it is true; `applyFactoryStep` after mix still advances the fixed prefix without a colour field.
- [x] **Step 2–3: Implement** — grind/filter powder, wax mix with three colour pots. The pot choice is local/session UI state; the save never records it.
- [x] **Step 4: Visual acceptance** — powder falls, a colour pot is selected, the mix animation reflects that colour, and a reload returns the station to "choose a colour" without corrupting progress.
- [x] **Step 5: Commit**

```bash
git add src/game src/engine/factory tests/unit/game/factoryMix.test.ts
git commit -m "feat: factory grind, filter and transient colour mix"
```

## Task 23 (F6): Stations 7–8 — pour/cool and pack

**Files:**
- Modify: `src/game/factory.ts`, `src/game/data/factoryProcess.ts`, `src/engine/factory/{Station,MachineFx}.tsx`
- Test: `tests/unit/game/factoryPack.test.ts`

- [x] **Step 1: Write the failing test** — pour and cool complete in order; `pack` grants `crayonBoxes = 1`, `badge.maker`, and `+4` stars exactly once; studio is unlocked; replaying `pack` changes nothing.
- [x] **Step 2–3: Implement** — pour/cool, then pack. The box arcs to the HUD; the factory branch already routes `FACTORY_STEP` through `advance` (T19). Pack is the single owner of the box/badge grant (T19 only verifies the prefix).
- [x] **Step 4: Visual acceptance** — mold fills, box closes, HUD box appears, studio unlock is announced.
- [x] **Step 5: Commit**

```bash
git add src/game src/engine/factory tests/unit/game/factoryPack.test.ts
git commit -m "feat: factory pour, cool and pack hand-off"
```

## Task 24 (F7): Factory polish, process copy, framing

**Files:**
- Modify: `src/engine/factory/*`, `src/game/data/copy.vi.ts`, `src/game/data/factoryProcess.ts`
- Test: `tests/unit/game/factoryCopy.test.ts`

- [x] **Step 1: Write the failing test** — every station has a `COPY` key, no inline Vietnamese, each educational line is ≤ 16 words; the eight-step list is unchanged.
- [x] **Step 2: Implement** — accepted-press SFX and copy audit pass; particles and per-station camera framing are deferred to Stage 8/9 per the Stage 5 scope ruling and registered as VD-24. The education line is surfaced in the HUD. No process step is removed or reordered.
- [x] **Step 3: Visual acceptance** — full eight-station playthrough under 3 minutes, dots advance, no console error, studio unlocked.
- [x] **Step 4: Commit**

```bash
git add src/engine/factory src/game/data tests/unit/game/factoryCopy.test.ts
git commit -m "feat: factory polish, copy and station framing"
```

## Task 25 (F8): Factory E2E and performance sample

**Files:**
- Create: `tests/e2e/factory.spec.ts`, `scripts/perf-sample.mjs`
- Modify: `tests/fixtures/saves.ts` (add `factoryReadySave()`)

- [x] **Step 1: Write the spec** — `seedSave(page, factoryReadySave())`, closed-loop walk through all eight stations, asserting the step index after each; ends with the box in the HUD and studio unlocked.
- [x] **Step 2: Add the perf sample** — collects rAF deltas over the factory route, writes `perf-report.json`; the script prints the numbers and never exits non-zero on a slow frame (release target, not a CI gate).
- [x] **Step 3: Run** — `npx playwright test --project=chromium-hooks tests/e2e/factory.spec.ts` and `node scripts/perf-sample.mjs`
- [x] **Step 4: Commit and tag**

```bash
git add tests/e2e/factory.spec.ts tests/fixtures/saves.ts scripts/perf-sample.mjs src
git commit -m "test: factory e2e with perf sampling" && git tag stage-5
```

The task checkpoint committed the E2E/fixtures/perf script; `stage-5` is tagged
by the controller after the stage gate and whole-stage review (AGENTS §9).

---

# Stage 6 — Studio

## Task 26: Canvas core — stroke lifecycle, undo, keyboard stamp

**Files:**
- Create: `src/ui/zones/studio/strokes.ts`
- Test: `tests/unit/ui/strokes.test.ts`

**Interfaces:**
- Produces: `createSketch(): Sketch`; `beginStroke(sketch, p, brush, color)`; `addPoint(sketch, p)`; `endStroke(sketch)`; `undo(sketch)`; `drawTo(ctx: Ctx2D, sketch, size)`; `moveCursor(cursor, dx, dy, size)`; `stamp(sketch, cursor, color, brush)`.
- A snapshot is taken only in `endStroke`; `addPoint` extends the live stroke. `stamp` is one completed stroke.

- [x] **Step 1: Write the failing tests (Review Focus #5)**

```ts
it('takes one snapshot per completed freehand stroke', () => {
  const s = createSketch()
  beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
  addPoint(s, { x: 20, y: 20 }); addPoint(s, { x: 30, y: 30 }); endStroke(s)
  expect(s.history.length).toBe(1)
  expect(s.strokes.length).toBe(1)
})
it('undo restores the previous stroke set after a freehand stroke', () => {
  const s = createSketch(); beginStroke(s, { x: 10, y: 10 }, 6, '#F58220')
  addPoint(s, { x: 20, y: 20 }); endStroke(s)
  undo(s)
  expect(s.strokes.length).toBe(0)
})
it('undo also removes a keyboard stamp', () => {
  const s = createSketch(); const c = moveCursor({ x: 450, y: 300 }, 1, 0, { width: 900, height: 600 })
  stamp(s, c, '#F58220', 26)
  expect(s.strokes.length).toBe(1)
  undo(s)
  expect(s.strokes.length).toBe(0)
})
it('clamps points to the canvas', () => {
  const s = createSketch(); beginStroke(s, { x: -50, y: 9000 }, 6, '#F58220')
  expect(s.strokes[0]!.points[0]).toEqual({ x: 0, y: 600 })
})
it('caps history at 20 completed strokes', () => {
  const s = createSketch()
  for (let i = 0; i < 30; i++) stamp(s, { x: 10, y: 10 }, '#F58220', 6)
  expect(s.history.length).toBe(20)
})
```

- [x] **Step 2: Run to fail; Step 3: implement** with a `Ctx2D` interface so tests run without a real canvas. History stores completed stroke sets, not per-point snapshots.

- [x] **Step 4: Commit**

```bash
git add src/ui/zones/studio tests/unit/ui/strokes.test.ts
git commit -m "feat: sketch model with stroke undo and keyboard cursor"
```

## Task 27: Studio panel, palette, and separated painting storage

**Files:**
- Create: `src/ui/zones/StudioPanel.tsx`, `src/ui/zones/studio/{StudioCanvas,Toolbar}.tsx`, `src/game/paintings.ts`
- Modify: `src/game/types.ts`, `src/game/advance.ts`, `src/game/store.ts`, `src/app/PanelHost.tsx`, `src/game/data/copy.vi.ts`
- Test: `tests/unit/ui/painting.test.ts`, `tests/unit/game/paintings.test.ts`

**Interfaces:**
- Produces: `PAINTING_KEY = 'ecocrayon-paintings-v1'`; `encodePainting(canvas, quality = 0.8): { dataUrl: string; bytes: number }`; `isWebpDataUrl(dataUrl): boolean`; `assertPaintingSize(bytes): void` (throws over 400 000); `writePainting(id, dataUrl, bytes): void` (separate key, quota-safe, rejects non-WebP and oversize); `readPainting(id): string | null`; `prunePaintings(keepIds: string[]): void` (delete image data for dropped ids); `applyPainting(state: SaveState, meta: PaintingMeta): SaveState` (metadata only, idempotent by painting id, cap 2, oldest replaced); `PaintingMeta = { id; title; createdAt }`.
- `advance` handles `PAINTING_SAVED` by delegating to `applyPainting` and awarding `badge.artist` once; `applyPainting` itself never awards. Save is disabled in practice. `PanelHost` registers `studio`; the panel reads `useActiveSave()`.

- [x] **Step 1: Write the failing tests**

```ts
// withStudio(save) sets chapter 'studio', unlocks studio, and adds the box; meta(id) builds PaintingMeta.
it('re-encodes once and rejects an encoded image over 400 KB', () => {
  const encoded = encodePainting(fakeCanvas({ initialBytes: 600_000, encodedBytes: 300_000 }))
  expect(encoded.bytes).toBeLessThanOrEqual(400_000)
  expect(() => assertPaintingSize(400_001)).toThrow(/400/)
})
it('keeps metadata for at most two paintings and replaces the oldest', () => {
  let s = initialSave()
  for (let i = 0; i < 3; i++) s = applyPainting(s, meta(`p${i}`))
  expect(s.paintings.map((p) => p.id)).toEqual(['p1', 'p2'])
})
it('writes image data to the painting key, never the save', () => {
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { setItem, getItem: vi.fn(() => null), removeItem: vi.fn() })
  writePainting('p1', 'data:image/webp;base64,x', 128)
  expect(setItem).toHaveBeenCalledWith(PAINTING_KEY, expect.any(String))
  expect(setItem).not.toHaveBeenCalledWith('ecocrayon-save', expect.anything())
})
it('rejects a non-webp or oversize image before writing', () => {
  expect(isWebpDataUrl('data:image/png;base64,x')).toBe(false)
  expect(isWebpDataUrl('data:image/webp;base64,x')).toBe(true)
  expect(() => writePainting('p1', 'data:image/png;base64,x', 128)).toThrow(/webp/i)
  expect(() => writePainting('p1', 'data:image/webp;base64,x', 400_001)).toThrow(/400/)
})
it('prunes image data for metadata that fell out of the cap', () => {
  writePainting('p0', 'data:image/webp;base64,x', 128)
  writePainting('p1', 'data:image/webp;base64,x', 128)
  prunePaintings(['p1'])
  expect(readPainting('p0')).toBeNull()
  expect(readPainting('p1')).toBe('data:image/webp;base64,x')
})
it('awards the artist badge once and treats a repeated painting id as a no-op', () => {
  const start = withStudio(initialSave())
  const first = advance(start, { type: 'PAINTING_SAVED', meta: meta('p1') })
  const replay = advance(first, { type: 'PAINTING_SAVED', meta: meta('p1') })
  const second = advance(replay, { type: 'PAINTING_SAVED', meta: meta('p2') })
  expect(replay).toEqual(first)
  expect(second.rewards.badges.filter((b) => b === 'artist')).toEqual(['artist'])
  expect(first.rewards.stars).toBe(start.rewards.stars + 3)
  expect(second.rewards.stars).toBe(first.rewards.stars)
})
```

The fake canvas exposes only `toDataURL` and a configured byte count; `encodePainting` is tested as the real wrapper, not by pretending a stub can re-encode itself.

- [x] **Step 2: Run to fail; Step 3: implement**

Eight palette swatches, brushes 6/14/26, eraser, clear, undo, arrow-key cursor + Space stamp, save button. On save, derive the next metadata with `applyPainting` as a pure preview (for the kept-id list), write the WebP to `PAINTING_KEY`, call `prunePaintings` with the kept ids, then dispatch `advance(state, { type: 'PAINTING_SAVED', meta })` through the durable store; that branch applies the metadata and awards `badge.artist` once. The panel never calls `applyPainting` or `award` directly. `reset()` now calls `prunePaintings([])` after clearing the save, so a reset removes both metadata and image data. Quota failure path: catch, keep in memory, do not advance metadata, show "Không lưu được tranh, thử lại nhé!". Practice shows "Luyện tập — không lưu" and disables the button.

- [x] **Step 4: Visual acceptance** — draw with the mouse; draw with arrows and Space; undo; save; the painting appears in the gallery metadata without a page reload; a second save replaces the oldest image; practice save is disabled.

- [x] **Step 5: Commit**

```bash
git add src/ui src/game tests/unit/ui tests/unit/game/paintings.test.ts
git commit -m "feat: studio canvas with separated painting storage"
```

## Task 28: Studio E2E and keyboard-only drawing

**Files:**
- Create: `tests/e2e/studio.spec.ts`
- Modify: `tests/fixtures/saves.ts` (add `studioReadySave()`)

- [x] **Step 1: Spec A** — `seedSave(page, studioReadySave())`, mouse draw + save + gallery unlock; assert painting metadata and that `ecocrayon-paintings-v1` holds the image.
- [x] **Step 2: Spec B** — keyboard only: focus canvas, arrow keys, Space ≥ 10 times, save. Asserts a painting exists and the artist badge appears.
- [x] **Step 3: Spec C** — seed `studioReadySave`, save one painting to complete the studio, exit, then re-enter in practice: confirm the save button is disabled and the durable save/painting key are unchanged after exit.
- [x] **Step 4: Run and commit and tag**

```bash
npx playwright test --project=chromium-hooks tests/e2e/studio.spec.ts
git add tests/e2e/studio.spec.ts tests/fixtures/saves.ts && git commit -m "test: studio mouse, keyboard and practice drawing" && git tag stage-6
```

---

# Stage 7 — Gallery, Practice, Completion

## Task 29: Practice replay audit across all zones

**Files:**
- Modify: `src/game/practice.ts`, `src/game/session.ts`, `src/game/store.ts`, `src/ui/hud/ObjectiveBar.tsx`, `tests/fixtures/saves.ts`
- Test: `tests/unit/game/practiceReplay.test.ts`

**Interfaces:**
- Consumes: `createPractice`, `enterPractice`, `exitPractice`, `useActiveSave`, `applyActiveEvent` from T13A.
- Produces: a matrix test proving each completed zone can replay its local flow from the reset clone while the durable save, rewards, unlocks, chapter, and storage remain unchanged. `completedSave()` is rebuilt here from the real event replay through studio with two painting saves (16 stars, 4 badges); T30 adds the hang grant and certificate.

- [x] **Step 1: Write the failing tests (Review Focus #4)**

```ts
const returnPose = { sceneId: 'village' as const, position: { x: 3, y: 0, z: 4 } }
it('replays school lessons without changing durable rewards', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  useSession.getState().enterPractice(durable, 'school', returnPose)
  for (const lessonId of ['name.carrot', 'color.match', 'shape.carrot'] as const)
    applyActiveEvent({ type: 'LESSON_ANSWERED', lessonId, correct: true })
  expect(useSession.getState().practice?.progress.lessonsDone).toEqual(['name.carrot', 'color.match', 'shape.carrot'])
  expect(useSession.getState().practice?.quest).toEqual(durable.quest)
  useSession.getState().exitPractice()
  expect(durable).toEqual(before)
})
it('replays the full garden and factory loops without duplicating a grant', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  useSession.getState().enterPractice(durable, 'garden', returnPose)
  for (const event of [
    { type: 'PLANTED' }, { type: 'WATERED' }, { type: 'WATERED' },
    { type: 'WATERED' }, { type: 'HARVESTED' },
  ] as const) applyActiveEvent(event)
  useSession.getState().exitPractice()

  useSession.getState().enterPractice(durable, 'factory', returnPose)
  for (const step of FACTORY_STEPS) applyActiveEvent({ type: 'FACTORY_STEP', step: step.id })
  useSession.getState().exitPractice()
  expect(durable).toEqual(before)
})
it('never writes the durable store or the save key', () => {
  useGame.setState({ state: completedSave() })
  const before = structuredClone(useGame.getState().state)
  const write = vi.spyOn(useGame, 'setState')
  const setItem = vi.fn()
  vi.stubGlobal('localStorage', { setItem, getItem: vi.fn(() => null), removeItem: vi.fn() })
  useSession.getState().enterPractice(before, 'factory', returnPose)
  applyActiveEvent({ type: 'FACTORY_STEP', step: 'receive' })
  useSession.getState().exitPractice()
  expect(useGame.getState().state).toEqual(before)
  expect(write).not.toHaveBeenCalled()
  expect(setItem).not.toHaveBeenCalledWith('ecocrayon-save', expect.anything())
  write.mockRestore()
})
it('enters and exits practice for every zone without touching the durable save', () => {
  const durable = completedSave()
  const before = structuredClone(durable)
  for (const zone of ['school', 'garden', 'factory', 'studio', 'gallery'] as const) {
    useSession.getState().enterPractice(durable, zone, returnPose)
    expect(useSession.getState().practiceZone).toBe(zone)
    expect(useSession.getState().exitPractice()).toEqual(returnPose)
  }
  expect(durable).toEqual(before)
})
it('shows the practice label instead of the objective', () => {
  expect(practiceHeader({ mode: 'practice' } as Session)).toMatch(/Luyện tập/)
})
```

- [x] **Step 2: Run to fail; Step 3: implement** any missing reset branch or active-save route found by the matrix. Persist remains attached to the durable store only; studio save and gallery hang are disabled in practice.

- [x] **Step 4: Visual acceptance** — replay school, garden, and factory in practice; HUD stars/green/badges do not move; exiting returns to the pre-entry scene and position, not the plaza. Open the studio and gallery in practice and confirm the save and hang actions are disabled.

- [x] **Step 5: Commit**

```bash
git add src/game src/ui/hud tests/unit/game/practiceReplay.test.ts
git commit -m "test: practice replay matrix for every completed zone"
```

## Task 30: Gallery, achievements, certificate

**Files:**
- Create: `src/ui/zones/GalleryPanel.tsx`, `src/ui/screens/{Achievements,Certificate}.tsx`
- Modify: `src/game/advance.ts`, `src/ui/hud/*`, `src/app/PanelHost.tsx`, `src/game/data/copy.vi.ts`, `tests/fixtures/saves.ts`
- Test: `tests/unit/game/hang.test.ts`

**Interfaces:**
- Produces: `applyHang(state: SaveState, title: string, at: number): SaveState`; `markCertificateSeen(state: SaveState): SaveState`; `badgeProgress(state): { id: BadgeId; earned: boolean }[]`; `SYSTEM_PAINTINGS` generated from palette art (no external asset).
- `advance` handles `PAINTING_HUNG` by delegating to `applyHang`; T30 adds that branch.
- `applyHang` requires painting metadata, writes the title to the newest painting, sets `badge.master`, `cert.maker`, `flags.certificateAt = at` once, and completes the chapter. `at` is injected so the rule stays deterministic; the panel passes `Date.now()`. `markCertificateSeen` sets `flags.certificateSeen` when the certificate is first viewed. Hang is disabled in practice. INV11 ties `certificateAt` to `badge.master`.

- [x] **Step 1: Write the failing tests**

```ts
const AT = 1_700_000_000_000
// withPainting(save) sets chapter 'gallery', unlocks gallery, and adds one painting meta.
it('requires a painting and a title of 1–24 chars', () => {
  const empty = initialSave()
  expect(applyHang(empty, 'Khu vườn của em', AT)).toEqual(empty) // no painting
  const s = withPainting(initialSave())
  expect(applyHang(s, '', AT)).toEqual(s)
  expect(applyHang(s, 'a'.repeat(25), AT)).toEqual(s)
})
it('awards master and certificate exactly once, stamps the date and title', () => {
  const s = advance(withPainting(initialSave()), {
    type: 'PAINTING_HUNG', title: 'Khu vườn của em', at: AT,
  })
  expect(s.rewards.badges).toContain('master')
  expect(s.rewards.awarded).toContain('cert.maker')
  expect(s.flags.certificateAt).toBe(AT)
  expect(s.paintings.at(-1)!.title).toBe('Khu vườn của em')
  expect(advance(s, { type: 'PAINTING_HUNG', title: 'Lần hai', at: AT + 1 })).toEqual(s)
})
it('marks the certificate seen only when viewed', () => {
  const hung = applyHang(withPainting(initialSave()), 'Khu vườn của em', AT)
  expect(hung.flags.certificateSeen).toBe(false)
  expect(markCertificateSeen(hung).flags.certificateSeen).toBe(true)
})
it('completes the chapter', () => {
  const s = applyHang(withPainting(initialSave()), 'Khu vườn của em', AT)
  expect(s.quest.chapter).toBe('complete')
})
```

- [x] **Step 2: Run to fail; Step 3: implement** the frame wall, two code-generated system sample paintings, title field, hang action, achievements grid, certificate view with name and `certificateAt` date. `PanelHost` registers `gallery`; the panel reads `useActiveSave()`. The hang button dispatches `{ type: 'PAINTING_HUNG', title, at: Date.now() }` through `applyActiveEvent`; in quest that reaches `advance`, which delegates to `applyHang`. Opening the certificate calls `markCertificateSeen` through `applyActive`. `tests/fixtures/saves.ts` finalises `completedSave()` by applying the same `PAINTING_HUNG` event, so T31's completion assertions use an event-built fixture.
- [x] **Step 4: Visual acceptance** — hang the painting; confetti; certificate readable at 1280×720; achievements show 5 badges; reopening the certificate does not reset the date.
- [x] **Step 5: Commit**

```bash
git add src tests/unit/game/hang.test.ts
git commit -m "feat: gallery hang, achievements, dated certificate"
```

# Stage 8 — 3D Asset and Art Direction Overhaul

**Goal:** replace the temporary 3D presentation with the approved art direction
while preserving gameplay, saves, collision, camera behavior, and copy.

**Entry:** `stage-7` tag. **Exit:** `stage-8` tag after both-size visual review
and the full functional regression.

**Work packages** (detailed TDD plan required at stage start):

| ID | Deliverable | Required proof |
|---|---|---|
| A1 | Art-direction lock and replacement inventory: map every placeholder to an asset ID, authored/generated source, licence, and final stage target. Define which meshes, materials, animations, and lighting are replaceable without touching gameplay. | Registry and licence audit; no gameplay imports; documented replacement map. |
| A2 | Player character and animation: three presets with authored silhouette, rig, idle/walk/run/harvest/paint reactions; preserve the code-generated fallback until the replacement passes. | Gameplay state and camera tests unchanged; animation runs from refs with frame delta; no save fields. |
| A3 | Village and hero buildings: plaza composition, school, garden gate, factory, studio, gallery, and props; authored massing, materials, grounding, and environmental composition. | Colliders and zone anchors unchanged; camera obstruction and movement regression at both sizes; visual review. |
| A4 | Vegetation, terrain, lighting, and materials: instanced foliage, ground treatment, palette-consistent materials, key/fill lighting, fog/distance treatment, and optional approved shadow trial. | Draw-call/triangle/transfer budgets; asset-cost report; palette and art-direction review. Final frame-time certification belongs to Stage 10. |
| A5 | Factory, garden, and interactive visuals: machine/station models, process animations and effects, garden growth/harvest animation, and hand-off feedback. | Existing reducers and E2E segment tests unchanged; no station colour in the save; visual review. |
| A6 | Asset pipeline and Stage 8 acceptance: register every model/texture/audio/font with source, licence, attribution, and SHA-256; replace or keep fallbacks; run the asset audit gate. | `npm run audit:assets`, bundle/asset budgets, both-size visual review, and full functional suite green. The final licence audit remains a Stage 10 exit criterion. |

**Hard rules:** do not change `src/game/**` contracts, rewards, copy, save
schema, INV1–INV11, collider geometry, zone anchors, input mapping, or camera
ladder. Gameplay must not read mesh names, material names, animation clips, or
other renderer-only data. Visual components consume the same state/events and
registered asset IDs; keep primitive fallbacks until replacements pass.

# Stage 9 — UI/UX and Visual Polish

**Goal:** finish interface consistency, accessibility, feedback, transitions,
and final presentation without adding or changing gameplay mechanics.

**Entry:** `stage-8` tag. **Exit:** `stage-9` tag after both-size visual review
and the functional/accessibility regression.

**Work packages** (detailed TDD plan required at stage start):

| ID | Deliverable | Required proof |
|---|---|---|
| U1 | Visual-debt and design-system audit: resolve every open item in `docs/design/VISUAL-DEBT.md`; finalize tokens, typography, spacing, colour pairs, and any approved locally hosted font. | Debt register closed or explicitly deferred beyond MVP; contrast/focus checks; no external font call without approval. |
| U2 | HUD, menus, panels, and presentation: final layout, hierarchy, icon/glyph consistency, panel/cover composition, and copy fit at 1280×720 and 1920×1080. | Same-size visual review; no clipping/overlap; existing copy and native controls preserved. |
| U3 | Feedback, motion, and accessibility: visible focus, keyboard paths, focus traps/restoration, `aria-live`, reduced motion, 200% zoom where approved, and consistent feedback across states. | Accessibility spec, keyboard-only traversal, reduced-motion path, and both-size visual review. |
| U4 | Final visual and regression acceptance: re-run the approved journey, production-hooks check, and screenshot comparison; record remaining debt only if explicitly accepted. | Full functional and visual gates green; no gameplay or save changes. |

**Hard rules:** no new mechanics, rewards, copy, save fields, or dependency
changes; UI reads through the existing selectors and writes through
`applyActive`/`applyActiveEvent`; keep the reduced-motion path; do not regress
the approved functional journey to gain a cosmetic result.

# Stage 10 — Demo and Hardening

## Task 31: Credits, full E2E, performance gates, hardening

**Files:**
- Create: `src/ui/screens/Credits.tsx`, `tests/e2e/{full-journey,revisit,persistence,a11y-keyboard,prod-hooks}.spec.ts`, `tests/unit/game/advanceMatrix.test.ts`, `scripts/check-bundle.mjs`, `scripts/benchmark.mjs`, `docs/perf-report.md`
- Modify: `src/app/App.tsx`, `README.md`, `playwright.config.ts`, `.github/workflows/ci.yml`

- [x] **Step 1: Full journey spec** — no shortcuts, one continuous run with closed-loop navigation through all five zones, asserting inventory at each hand-off and the certificate at the end. No `waitForTimeout`, no `page.evaluate` mutation. Open the Credits screen once from the pause menu; assert the registry lines render and `flags.creditsSeen` is set once through `applyActive`.
- [x] **Step 2: Revisit spec** — after completion, replay a lesson, a garden loop, and a full factory run in practice; assert `stars`, green points, `badges`, `inventory`, and `quest.chapter` unchanged (deep-equal via the read hook), and the exit pose is the pre-entry pose.
- [x] **Step 3: Persistence spec** — reload mid-garden and mid-factory; assert counts and positions survive; painting metadata survives while image data stays in `ecocrayon-paintings-v1`; reset (Settings → confirm) returns to the plaza with a fresh save and clears the painting image key.
- [x] **Step 4: Accessibility spec** — keyboard-only Tab order through school, studio, and gallery; focus ring visible; focus trap enforced; `aria-live` objective announced; every icon button has a text label.
- [x] **Step 5: Production-hooks spec** — run only in the `production` project on 4174; assert `window.__ECOCRAYON__` is `undefined` and `Ctrl+Shift+D` opens nothing.
- [ ] **Step 6: Performance and budget gates** — `scripts/check-bundle.mjs` fails on > 6 MB gzipped total or > 1.5 MB per GLB; `scripts/benchmark.mjs` drives the fixed benchmark scene once through Playwright and writes `renderer.info.render.calls` plus asset sizes to `docs/perf-report.md`; the threshold is a warning above 80 calls, never a flaky frame-time gate. Run `scripts/perf-sample.mjs` on the reference machine for the release-target table.
  - Automated bundle/benchmark gates are implemented and green. The reference-machine
    `scripts/perf-sample.mjs` run was not available in this environment; the
    software-GL sample and the unverified reference targets are recorded in
    `docs/perf-report.md` and `docs/OVERNIGHT-REPORT.md` §8.
- [x] **Step 7: Advance event matrix and CI e2e job** — `tests/unit/game/advanceMatrix.test.ts` calls `advance` with one instance of every `GameEvent` variant at its legal chapter plus an out-of-chapter instance; a new union variant without a handler fails the TypeScript exhaustiveness check and the matrix. In `.github/workflows/ci.yml`, keep the T5 `verify` job and add an `e2e` job that runs after it: install Chromium (`npx playwright install --with-deps chromium`), run `npx playwright test`, and upload the HTML report with trace/screenshot artifacts on failure. The e2e job is intentionally added only now, when both Playwright projects have specs.
- [x] **Step 8: Run everything**

Run: `npm run verify && npx playwright test && npm run audit:assets && node scripts/check-bundle.mjs`
Expected: all green; the two Playwright projects both pass; coverage ≥ 90% on the three gated globs.

- [x] **Step 9: Commit and tag**

```bash
git add -A && git commit -m "test: full journey, practice replay, a11y, prod hooks, perf gates" && git tag stage-10
```

---

## Risk Mitigation and Fallbacks

| Stage | Risk | Fallback |
|---|---|---|
| 1 | Zustand persist storage throws on private mode | Memory storage adapter; game still playable, banner says progress will not be saved |
| 2 | Asset packs unavailable or mismatched | Primitive-built props from the palette; registry entries as `generated.*`; no download |
| 2 | Camera raycast cost | Blockers limited to ~30 boxes; if measured > 1 ms, update at 30 Hz with interpolation |
| 3 | Lesson copy too long for 6–10 reading level | Copy audit pass, ≤ 12 words per guide line, icon-only support |
| 4 | Growth animation jank on low-end GPU | Drop the scale pop, swap meshes instantly; no gameplay change |
| 5 | Factory room too heavy | Hide station detail meshes beyond 6 m; if still heavy, unmount the room on exit |
| 5 | Eight stations too slow | Animations shortened to 0.4 s; the process order is never reduced |
| 6 | Canvas memory | Undo cap 20 completed strokes, 2-painting cap, WebP q0.8; IndexedDB is a future option, not built |
| 7 | Practice replay drift | Per-zone reset matrix and byte-identical durable assertion; exit restores the pre-entry pose |
| 8 | Asset style clash or licensing failure | Keep the registered placeholder; replace only assets with known licence/source; palette lock and fixed-route review |
| 8 | Art replacement changes collision/camera behavior | Colliders and anchors stay data-owned; run the functional regression before accepting the visual replacement |
| 9 | Visual polish regresses function or accessibility | Full E2E/keyboard/reduced-motion gate; revert the cosmetic change, not the acceptance |
| 10 | E2E flakiness | Closed-loop helpers only; retries 1 in CI; a failure attaches the trace and screenshot |
| 10 | Frame targets missed | Release-target report decides: quality defaults or recorded acceptance with reason |

## Self-Review

**Spec coverage.** Every approved section maps to a task:

| Spec | Tasks |
|---|---|
| §2.1 simplifications and deferrals | 11, 14, 16, 24, 27, 30 |
| §3 stack, deps | 1, 5 |
| §4 architecture, layer rule | 1 (scoped lint enforcement), 5 (rule probes and CI) |
| §5 location vs quest, unlocks, revisit, practice reset | 10, 12, 13, 13A, 29 |
| §6 village, factory room, movement, camera ladder | 6–9, 18 |
| §7 state, INV1–INV11, rewards, persistence, paintings | 2, 12, 13A, 16, 27, 29 |
| §8 HUD, input matrix, accessibility | 4, 7, 11, 14, 26–28, 30, 31; U2–U3 |
| §9 zones, 8 stations, budgets | 14, 16, 19–25, 27, 30 |
| §10 performance targets and CI budgets | 5, 25, 31; A4/A6 |
| §11 asset registry | 3, 31; A1/A6 |
| §12 tests, closed-loop E2E, prod hooks | 15, 17, 25, 28, 31 |
| §13 stages, F1–F8, visual stages | 18–25; A1–A6; U1–U4; 31 |
| §14 rewards table | 12, 16, 23, 27, 30 |
| §15 REQUIREMENTS conformance | all MVP items; deferred items listed in §2.1 |
| §7.3/§9 practice drawings and hang not saved | 27, 29, 30 |

**Coverage gaps found and closed during self-review:** the dt spike now has a clamp test separate from the frame-rate test (T7); the 2-painting cap and oldest replacement are pinned with metadata-only saves (T27); production-hook absence runs in its own project (T15/T31); `pack` has one grant owner (T23); garden rewards are asserted at the reducer and E2E (T16/T17); practice replay is a matrix across school, garden, and factory (T29).

**Type consistency check.** `SaveState`, `Chapter`, `ZoneId`, `LessonId`, `FactoryStepId`, `BadgeId`, `RewardId`, `PanelId`, `PlayerState`, `InputFrame`, `Collider`, `CameraResult`, `Session` are defined once in T1/T4 and referenced by the same names everywhere. `advance` is the only quest mutator; `award` the only reward mutator; `useActiveSave`/`applyActive` are the only practice-aware read/write route; `resolveMove`, `stepPlayer`, `clampCamera`, `nearestTrigger` keep their signatures across tasks. `applyPlant/applyWater/applyHarvest`, `applyFactoryStep`, `applyPainting/applyHang` are the only inventory/painting mutators.

**Chosen implementation details not fixed by the spec:** `MAX_DT = 0.05`; the dry bar is a pure 2 s state machine; station colour is transient UI state and is not persisted; the practice clone is a `structuredClone` in a non-persisted session store with a per-zone reset; painting image data lives under `ecocrayon-paintings-v1` while metadata lives in `SaveState`; the 400 KB cap applies per encoded image; `d < 0.15` returns camera distance `0`. Each has a test above.

**Proportion.** 31 numbered functional tasks plus T13A (32 work units), one to three assertions each, no transcribed bodies beyond the ones the signatures and tests do not determine (`clampCamera` rungs, `resolveMove` order, `walkTo`). The Stage 8–9 work packages stay at deliverable/proof level; their detailed TDD plans are written at stage start as required by the sequencing amendment.

---

## Verification Commands

```bash
npm run typecheck          # tsc --noEmit
npm run lint               # includes the three-layer import rule
npm run test               # Vitest
npm run test:coverage      # 90% gate on game/collision/camera
npm run build              # production bundle
npm run build:e2e          # build with VITE_TEST_HOOKS=1
npm run build:prod         # build with hooks unset
node scripts/check-bundle.mjs  # 6 MB total / 1.5 MB per GLB gates
npx playwright test        # both projects: hooks journey + production hooks
npm run audit:assets       # registry, licence, hash
npm run verify             # typecheck + lint + test:coverage + build
```

## Git Checkpoints

`stage-1` foundation · `stage-2` world/camera · `stage-2-visual-ui` presentation
checkpoint · `stage-3` school+quest+practice · `stage-4` garden · `stage-5`
factory F1–F8 · `stage-6` studio · `stage-7` gallery/practice audit/completion ·
`stage-8` 3D asset/art-direction overhaul · `stage-9` UI/UX/visual polish ·
`stage-10` demo/hardening (original Stage 8 acceptance).
Each task is its own commit; each stage tag is a rollback point.
