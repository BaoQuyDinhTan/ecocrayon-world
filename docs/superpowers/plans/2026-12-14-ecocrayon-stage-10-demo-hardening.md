# ECOCRAYON WORLD — Stage 10 execution plan: demo, hardening, and final audit

**Entry:** `stage-9` tag (`641a958`). **Exit:** `stage-10` tag only after the
full both-project suite, audit, bundle/perf report, and independent project
audit. Worktree: isolated `ecocrayon-stage-10`.

## 1. Scope and hard rules

Complete the original Demo & Hardening acceptance: credits, full journey E2E,
revisit/persistence/accessibility/production-hooks specs, advance-event matrix,
budget scripts, performance evidence, CI, README, and a final requirements audit.
No new gameplay, rewards, copy meaning, save fields, dependencies, or engine/game
contracts. Only the credits screen and test/hardening infrastructure are new UI.

## 2. Tasks

### T10.1 Credits, pause navigation, advance matrix

- Add `Credits` screen rendering the generated registry (asset IDs, authors,
  licences/sources) with existing copy rules; add only `credits.title`,
  `credits.assets`, `credits.close`, `pause.credits`.
- `PanelHost` registers `credits`; Pause opens it; first mount sets
  `flags.creditsSeen` once through `applyActive`; opening again is inert.
- Add `tests/unit/game/advanceMatrix.test.ts`: every `GameEvent` variant at a
  legal chapter and at an out-of-chapter state; assert no unexpected mutation,
  invariants hold, and the exhaustive union stays TS-checked.
- Add focused component/shell tests for credits.

### T10.2 Full journey E2E (clean save, no shortcuts)

- `tests/e2e/full-journey.spec.ts`: title → avatar → tutorial → school (three
  keyboard lessons) → garden (plant/water/harvest) → factory (eight stations,
  dry bar) → studio (keyboard stamp/save) → gallery (title/hang) → certificate.
- Assert inventory/hat rewards at every hand-off, chapter/unlocks, certificate
  date/seen, credits seen, no console errors. Closed-loop only; no fixed waits,
  no hook mutation, no seeded save.
- Generous per-test timeout for the software-GL host.

### T10.3 Revisit, persistence, accessibility, production hooks

- `tests/e2e/revisit.spec.ts`: completed save → practice school, garden, factory;
  durable snapshot/raw save unchanged; exit poses restored; practice studio/gallery
  save/hang inert.
- `tests/e2e/persistence.spec.ts`: reload mid-garden/factory; metadata and
  positions survive; painting images stay in their own key; reset returns to the
  plaza, clears the main save and painting key.
- `tests/e2e/a11y-keyboard.spec.ts`: keyboard-only school, studio and gallery;
  focus ring, focus trap/restore, aria-live objective, text labels on icon
  actions; reduce-motion profile.
- `tests/e2e/prod-hooks.spec.ts`: production project only; hook undefined and
  Ctrl+Shift+D opens no dev panel.

### T10.4 Budgets, benchmark, CI, README

- `scripts/check-bundle.mjs`: gzip every dist asset; fail over 6 MB total or
  1.5 MB/GLB; report the largest files.
- `scripts/benchmark.mjs`: build/preview or attach to 4173/4174, drive the fixed
  village and factory views through Playwright, read `rendererInfo()`, record
  draw calls/triangles and asset sizes into `docs/perf-report.md`; warn above 80
  calls, never fail on frame time.
- `docs/perf-report.md`: headless software-GL samples, budgets, and the explicit
  statement that reference-machine frame-time certification was not performed.
- Add a CI `e2e` job after `verify`: install Chromium, run `npx playwright test`,
  upload HTML report/traces/screenshots on failure.
- README: install, dev, test, build, E2E, asset audit, bundle check, controls,
  known limitations/manual acceptance.

### T10.5 Full gate, independent project audit, handoff

- Run `npm run verify`, `npx playwright test` (both projects),
  `npm run audit:assets`, `node scripts/check-bundle.mjs`, `git diff --check`.
- Dispatch a fresh independent project audit against the original requirements,
  MVP scope, spec and plan; fix Critical/Important findings and rerun affected
  gates.
- Update plan checkboxes, PROGRESS, visual debt, performance report, and
  `docs/OVERNIGHT-REPORT.md` with verified results vs limitations.
- Tag `stage-10` only on the final verified documentation commit.

## 3. Acceptance checklist

- [ ] Credits renders registry/licence data and sets `creditsSeen` once.
- [ ] Full clean journey passes without shortcuts or fixed waits.
- [ ] Revisit/persistence/a11y/prod-hooks specs pass in the correct projects.
- [ ] Advance matrix covers every event variant and illegal chapter.
- [ ] Bundle/perf report and CI job exist; budgets pass; limitations explicit.
- [ ] `npm run verify`, both Playwright projects, audit, bundle, diff check green.
- [ ] Independent project audit clean (Critical/Important resolved).
- [ ] Morning handoff distinguishes verified results from unverified claims.
