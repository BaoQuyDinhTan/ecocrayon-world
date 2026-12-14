# AGENTS.md — ECOCRAYON WORLD

Project-level instructions for coding agents. Read this before touching the repo.

## 1. Project and sources of truth

ECOCRAYON WORLD is a desktop-first 3D educational web game for Vietnamese
children aged 6–10. One playthrough is 12–15 minutes:
**School → Garden → Factory → Studio → Gallery**. It is a pitch demo with a
production-shaped foundation; no accounts, backend, or personal-data collection.

Source of truth, in order:

1. `docs/superpowers/specs/2026-12-10-ecocrayon-world-design.md` — approved v0.4 design.
2. `docs/superpowers/plans/2026-12-10-ecocrayon-world-plan.md` — task order, interfaces, tests, acceptance.
3. `docs/superpowers/plans/2026-12-10-ecocrayon-world-correction-report.md` — review resolutions; explains but does not override 1–2.
4. `docs/REQUIREMENTS.md` — original brief; spec §2.1 records approved simplifications and deferrals.

Do not silently change approved architecture, scope, rewards, copy, or acceptance
criteria. If something is ambiguous or conflicting, stop and ask.

## 2. Stack and architectural boundaries

**Stack:** Vite, TypeScript (`strict`, `noUncheckedIndexedAccess`), React 19,
`@react-three/fiber` 9, `three` ≥0.156, `@react-three/drei`, Zustand + `persist`,
Canvas 2D, Vitest, Playwright. Node 20+.

| Layer | Owns | Must not |
|---|---|---|
| `src/engine/**` | three.js, scene graph, frame loop, movement/camera integration | import `ui/`; call React `setState` in `useFrame`; call `game` reducers directly |
| `src/game/**` | pure transitions, reducers, content data, save schema | import `three`, `@react-three/*`, `engine/`, or `ui/` |
| `src/ui/**` | DOM panels, HUD, accessibility, focus management | import `three`, `@react-three/*`, or `engine/`; commit reducer results or call `award` directly |

- `src/app/**` composes the three layers (providers, scene switch, `PanelHost`,
  error boundary); it must not hold game rules.
- `engine/` reaches `game/` only through store actions/events.
- `ui/` may import `game/` types, content, selectors, and actions. It reads state
  through `useGame`, `useSession`, or `useActiveSave`, and writes through
  `applyActive`/`applyActiveEvent` or an explicit store action.
- Per-frame work mutates refs and uses the frame `delta`; never React state.
- `world` (physical location) and `quest` (narrative progress) are independent.
  Unlocks are monotonic; entering a zone never advances the quest.
- Practice mode runs on a deep clone in the ephemeral session store. It never
  writes the durable store and never changes `quest.chapter` or unlocks.
- Do not add a physics engine, router, UI kit, animation-state library, or other
  library outside the approved stack without approval.

## 3. Coding conventions and game-state invariants

- Prefer small pure functions in `game/`; UI and engine call them.
- `advance(state, event)` is the only quest router. `award(state, id)` is the
  only reward mutator. Zone reducers own their local transitions:
  `applyPlant/applyWater/applyHarvest`, `applyFactoryStep`, `applyPainting`,
  `applyHang`.
- Panels never call `award` directly or commit a reducer result themselves.
  Event-driven writes go through `applyActiveEvent`; other save edits go through
  `applyActive` or a store action. A pure reducer may compute a preview, but its
  result is never written directly.
- `applyPainting` is metadata-only and idempotent by painting id. `advance`
  awards `badge.artist` once on `PAINTING_SAVED`. `applyHang` writes the title,
  awards `badge.master` and `cert.maker`, sets `certificateAt`, and completes
  the chapter.
- Save key `ecocrayon-save`, version 1, no migration. Invalid/unknown saves fall
  back to `initialSave()` without throwing. Only `SaveState` is persisted.
- Painting images use `ecocrayon-paintings-v1`, never the main save. WebP q0.8,
  max 400,000 bytes per image, max 2 paintings, prune evicted images; reset
  clears this key too.
- All player-facing Vietnamese lives in `src/game/data/copy.vi.ts`. No inline
  Vietnamese UI literals; guide lines ≤ 12 words. Content references copy keys.
- INV1–INV11 in spec §7.1 are normative. Key consequences: items are 0/1;
  planting consumes the seed; three waterings plus harvest grant the only
  carrot and reset the bed; the factory consumes the carrot at step 1 and its
  steps stay a fixed prefix; chapters and unlocks never regress; every grant is
  in `rewards.awarded`; at most 2 unique WebP paintings; practice leaves durable
  state byte-identical; `certificateAt` is set iff `badge.master` is held.
- Do not add fields to `SaveState` for transient UI state (for example factory
  station-6 colour) or practice-only state.

## 4. Superpowers workflow

- Execute the plan task-by-task using `subagent-driven-development` (recommended)
  or `executing-plans`.
- Use `test-driven-development` for every feature and bug fix: failing test →
  smallest implementation → passing test → refactor.
- Use `systematic-debugging` for any unexpected failure before proposing a fix.
- Use `verification-before-completion` before claiming a task is done.
- Use `requesting-code-review` before merging a feature branch or major task.
- Do not reopen the approved baseline with `brainstorming`. Use brainstorming
  only for genuinely new scope, and obtain approval before changing the spec or
  plan.
- During functional Stages 3–7, visual presentation is frozen at the
  `stage-2-visual-ui` placeholder. Record cosmetic findings in
  `docs/design/VISUAL-DEBT.md`; fix in place only functional or accessibility
  defects that block the approved journey. Stage 8 owns the 3D overhaul and
  Stage 9 owns UI/UX polish.
- Implement only the currently assigned task or stage. Do not start a later
  stage before the current stage tag exists.

## 5. Context7 for library APIs

Before writing code or stating facts that depend on a library, framework, SDK,
CLI, cloud service, or version, query Context7 for current documentation. This is
mandatory for API shape, options, defaults, limits, and compatibility.

Especially re-check when touching:

- Zustand `persist` / custom `PersistStorage` / `partialize` / `merge` / versioning.
- Playwright projects, `webServer`, `baseURL`, traces, and artifacts.
- React Three Fiber `Canvas`, `useFrame`, and `frameloop`.
- Vite build/preview flags, Vitest coverage, ESLint flat config.

Do not use Context7 for basic language syntax or for APIs already correctly used
in the surrounding code. If Context7 is unavailable, say so, use the project’s
pinned documentation, and record the gap.

## 6. Playwright MCP for browser and visual verification

Use the Playwright MCP server for exploratory browser checks and visual
acceptance when a running app is available:

- Prefer `browser_navigate`, `browser_snapshot`, `browser_find`, `browser_click`,
  `browser_type`, `browser_press_key`, `browser_take_screenshot`,
  `browser_console_messages`, `browser_network_requests`, and `browser_resize`.
- Snapshot first and interact via refs; take screenshots for visual claims and
  test at 1280×720 and 1920×1080 where relevant.
- Use `browser_evaluate` only for read-only diagnostics when no dedicated tool
  exists. Never use `browser_run_code_unsafe`.
- Do not use MCP to bypass or replace committed E2E tests. MCP is for
  exploration and visual verification; assertions belong in `tests/e2e/**` and
  run through `npx playwright test`.
- Never navigate to unrelated sites, execute untrusted scripts, or expose
  secrets/cookies in browser output.

## 7. Testing requirements

- **Unit (Vitest):** pure game logic, reducers, invariants, collision, camera,
  persistence, paintings, copy, and formatting. Tests live under `tests/unit/**`
  and mirror `src/`.
- **Integration (Vitest, jsdom where needed):** store hydration/reset, session
  and practice routing, panel/focus wiring, and other cross-module contracts
  that do not need WebGL. Keep these in `tests/unit/**` unless a dedicated
  integration folder is approved.
- **E2E (Playwright):** closed-loop navigation through hooks, no fixed waits for
  gameplay, no state mutation through hooks. Segment specs may seed a valid
  current-version save through `addInitScript`; the full-journey spec starts
  clean and uses no shortcuts. Keep the two projects: `chromium-hooks` on 4173
  and `production` on 4174.
- Coverage gate: ≥ 90% on `src/game/**`, `src/engine/collision/**`, and
  `src/engine/camera/clampCamera.ts`.
- Task gate: run the task’s listed tests and typecheck/lint before checking it
  off. Stage gate: `npm run verify` (typecheck + lint + coverage + build), the
  stage’s E2E specs, and `npm run audit:assets`; Stage 10 runs the full suite.
- A bug fix starts with a failing regression test. Never delete, skip, weaken, or
  loosen a test merely to make a run pass. If expected behavior changed, get
  approval and update the spec/plan and tests together.

## 8. Assets, licensing, and performance

- Every asset must be registered in `src/assets/registry.json` with source and
  SHA-256. Third-party assets require a known licence and attribution metadata.
  `PROJECT-OWNED-UNLICENSED` is an internal registry designation only for
  original project-authored generated assets. Record `ECOCRAYON WORLD` as
  author and a `project:`-prefixed repository-relative source. The designation
  grants no external permission and establishes no open-source project licence.
  `src/assets/CREDITS.md` is generated; do not hand-edit it.
- Run `npm run audit:assets` whenever assets change, at the Stage 8 asset
  overhaul gate, and as a Stage 10 exit criterion. Missing registry entries,
  unknown licences, and hash mismatches are failures.
- Prefer code-generated primitives from the palette. Any external asset, font,
  model, or audio file needs approval and a recorded source and licence.
- CI budgets: ≤ 6 MB gzipped total transfer and ≤ 1.5 MB per GLB. Draw calls
  above 80 are a warning, not a flaky gate. Frame-time and FPS numbers are
  release targets measured in Stage 10 on the reference machine after the
  Stage 8–9 visual work, reported in `docs/perf-report.md`; they are not CI
  failures.
- Keep the test profile at `prefers-reduced-motion: reduce` and preserve the
  reduced-motion path in UI work.

## 9. Git checkpoints and task completion

- Use Conventional Commits. One task = at least one focused commit.
- Complete a task only when its tests and acceptance steps pass. Then update the
  plan checkboxes and commit at the task checkpoint.
- Tag stages `stage-1` … `stage-10` only after the stage gate in §7 is green and
  the stage exit criteria are met. `stage-2-visual-ui` is a presentation-only
  checkpoint outside that sequence. Stages 8–9 are the dedicated 3D and UI/UX
  visual stages; Stage 10 preserves the original demo/hardening acceptance.
  Never tag a partially verified stage.
- Do not force-push, rewrite shared history, or commit secrets, generated junk,
  or unrelated changes.
- Do not commit before the assigned checkpoint. The current baseline is
  documentation-only; implementation starts only after the user starts a task.

## 10. Progress tracking and session recovery

- Canonical progress is the plan’s checkboxes, git log, and stage tags — not
  memory or chat history.
- At session start: read this file, the spec, the current plan task, and the
  correction report; run `git status --short`, `git log --oneline -5`, and
  `git tag --sort=version:refname`; inspect the current task’s checkboxes.
- If code exists, run the narrowest relevant tests before editing.
- Keep a short `docs/PROGRESS.md` log once implementation begins: date, task,
  what changed, commands run and results, blockers, and the exact next action.
  This log is narrative only; the spec and plan remain authoritative.
- Before stopping mid-task, record completed steps, the failing command/output,
  the blocker, and the next action in `docs/PROGRESS.md`. Leave the task
  checkbox unchecked and do not create the stage tag.
- If a blocker requires an architecture or requirement change, stop, document
  it, and ask for approval. Never “fix” it by silently weakening tests or
  expanding scope.

## 11. Stage 11 approved amendments (2026-12-14/15)

These amendments are recorded from the approved Stage 11 spec
(`docs/superpowers/specs/2026-12-14-ecocrayon-stage-11-design.md`) and remain
authoritative alongside §§1–10:

- **Movement/collision source of truth:** `src/engine/collision/worldModels.ts`
  and its descriptors/camera volumes are the single source for physical solids,
  walkables, steps, clearance and camera obstruction; `resolveMove` is
  substepped/iterative and player Y is derived at runtime. `positions.*.y` in
  `SaveState` remains the flat saved ground value (no new field, no migration).
- **Camera:** the third-person rig uses model-derived blockers, a factory
  keep-inside volume/ceiling, a 3-ray finite camera radius with clearance, and
  hides the avatar below the approved near distance; `FACTORY_SPAWN` is
  unchanged.
- **Gallery revisits:** a completed gallery opens directly into read-only
  visitor mode (`Tham quan phòng tranh`) without a practice clone, hang form or
  durable writes. School, garden, factory and studio keep practice-clone
  isolation. Other save/reward/practice invariants are unchanged.
- **World-space labels:** factory stations have no persistent Drei `Html`/text
  labels; guidance lives in the left contextual process rail and compact 3D
  beacons.
- **Visual baseline:** Stage 11H explicitly reopened the Stage 8/9 visual
  baseline for character, environment, signage, materials/lighting and HUD/panel
  refinement. 11H changes are presentation-only and must preserve collision,
  anchors, camera contracts and save behavior.
- **Evidence:** Stage 11 evidence lives under
  `docs/design/evidence/stage11/` and is captured by
  `scripts/stage11-evidence.mjs` from the production build after
  `npm run build`. The approved same-pose Stage 10 recapture waiver and the
  human/real-GPU acceptance limits are recorded in the evidence README,
  `docs/STAGE-11-REPORT.md` and `docs/MANUAL-ACCEPTANCE.md`.
