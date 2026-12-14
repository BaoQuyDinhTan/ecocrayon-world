# ECOCRAYON WORLD — overnight implementation report

**Date:** 2026-12-14  
**Branch/worktree:** `ecocrayon-stage-10` at
`/home/asamai/.local/share/opencode/worktree/stage-10/ecocrayon-stage-10`  
**Entry tag:** `stage-9` (`641a958`)  
**Exit tag:** `stage-10` (see the final commit and tag)

## 1. Executive summary

Stages 6–10 are implemented on an isolated worktree. The playable journey is
complete end to end: title → avatar → tutorial → school (three lessons) → garden
(plant, three waterings, harvest) → factory (eight steps) → studio (draw or
keyboard-stamp, save) → gallery (title, hang) → certificate, with pause,
achievements and the new credits screen. The approved architecture, reward
ledger, copy, save schema, invariants, colliders, camera ladder, input and
reduced-motion paths were preserved; no new gameplay, dependencies or save
fields were added.

The final independently audited code passed the unit/component suite, both
Playwright projects, the asset audit, the bundle budget and the production
build. Reference-machine frame-time certification and real assistive-technology
speech remain explicitly unverified; they cannot be certified from this
headless/software-GL environment and are listed in §8.

## 2. What was delivered

### Stage 6 (arrived complete)

School lessons, tutorial, HUD and the early garden flow were already tagged and
green on arrival. No Stage 6 code was changed.

### Stage 7 — gallery, certificate, achievements, practice replay

- Gallery with three frames, two samples, title validation and hang.
- Achievements panel and certificate (date, once-only issue, seen-once flag).
- Practice replay for the completed school, garden and factory with durable
  save isolation, pose restore and inert studio/gallery.
- Split into 30A (pure rules) and 30B (UI/E2E); tagged `stage-7`.

### Stage 8 — 3D visual overhaul

- Project-authored code geometry for the village, school, garden, factory,
  studio, gallery and player; no external model, texture, font or audio asset
  was imported.
- Static geometry batched with drei `Merged`; 11 generated descriptors in
  `src/assets/registry.json` with author, source, licence and SHA-256.
- Generated `src/assets/CREDITS.md`; `npm run audit:assets` clean.
- 71 evidence captures at 1280×720 and 1920×1080 in
  `docs/design/evidence/stage8/`; tagged `stage-8`.

### Stage 9 — UI/UX polish and visual-debt closure

- Paper/ink design layer, responsive panels, focus rings, live status, reward
  flight, school feedback, factory label layout, studio/gallery chrome.
- `docs/design/VISUAL-DEBT.md` records resolved items and the camera/particle
  items explicitly accepted for the MVP.
- 33 evidence captures in `docs/design/evidence/stage9/`; tagged `stage-9`.

### Stage 10 — demo and hardening

- **Credits** screen from pause, backed by the asset registry, with
  `flags.creditsSeen` recorded once through `applyActive`.
- **Advance matrix** covering every `GameEvent` variant at a legal chapter and
  at an out-of-chapter state, with an exhaustive TypeScript-checked name
  function.
- **Full journey E2E** on a clean save with no seeded state, teleports or hook
  mutation.
- **Revisit/practice isolation**, **reload persistence** (including the separate
  painting key), **keyboard/accessibility** and **production-hook** specs.
- `scripts/check-bundle.mjs` enforces the 6 MB gzip total and 1.5 MB/GLB
  budgets; it runs in CI after the production build.
- `scripts/benchmark.mjs` samples the fixed village and factory views and writes
  `docs/perf-report.md` with the software-GL caveat.
- CI `e2e` job installs Chromium, runs both Playwright projects, retries once in
  CI, retains traces on failure and uploads the report/screenshots/traces.
- README updated with install, controls, verification commands, credits policy
  and known limitations.
- Restored the approved badge names and the certificate title
  `Nhà sáng tạo ECOCRAYON`; added a copy regression test.
- Added a painting-metadata reload proof that keeps image data in
  `ecocrayon-paintings-v1`.
- Raised studio targets to the 56 px spec minimum; removed fixed gameplay waits
  from the new E2E specs.
- Stage 10 evidence in `docs/design/evidence/stage10/`: pause, credits,
  achievements and certificate at 1280×720 and 1920×1080, plus a 640×360
  credits (200%) capture.

## 3. Verified results

The final gate is recorded here after the exit run. Every number below is
reproduced by the listed command; no result is inferred from a previous stage.

| Gate | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | pass |
| Lint | `npm run lint` | pass |
| Unit/component | `npm run test:coverage` | 757 tests in 66 files; coverage 99.12% statements / 97.5% branches / 100% functions / 99.82% lines |
| Production build | `npm run build` | pass; CSS 8.02 kB gzip, JS 377.71 kB gzip |
| Full E2E, both projects | `npx playwright test` | 29/29 passed in 22.4 min (28 hooks, 1 production) |
| Asset provenance | `npm run audit:assets` | 0 errors |
| Bundle budget | `npm run check:bundle` | 377.0 kB gzip total; no GLB; 6 MB gate passes |
| Diff hygiene | `git diff --check` | clean |
| Perf sample | `npm run benchmark` | 96 village / 86 factory calls, 8.7 / 9.9 software-GL FPS; not certification |
| Evidence | `node scripts/stage10-evidence.mjs` | 9 captures in `docs/design/evidence/stage10/` |

The clean-save full journey took 4.5 min inside the suite; the factory file was
the slowest at 7.2 min. Those are software-GL harness durations, not player
session times.

## 4. Requirements coverage

| Original requirement | Evidence / status |
|---|---|
| 12–15 minute one-playthrough journey | Clean-save full-journey E2E; stage hand-offs and final certificate |
| School: three lessons, seed and scholar badge | Unit lesson tests, school E2E, full journey |
| Garden: plant, three waters, one carrot, gardener badge | Unit garden tests, garden E2E, full journey |
| Factory: eight fixed steps, carrot consumed, box and maker badge | Unit factory tests, factory E2E, full journey |
| Studio: draw/stamp, eight colours, three brushes, eraser, undo, clear confirm, WebP save, artist badge | Studio unit/E2E/keyboard specs, full journey |
| Gallery: three frames, two samples, title, hang, master badge and certificate | Gallery unit/E2E, full journey |
| 5 badges, 18 stars, level 4 | Reward ledger tests, HUD assertions, full journey |
| Replay/practice isolation | Practice unit tests, revisit E2E deep-equality and raw-save check |
| Save, reload and reset | Persistence unit/E2E, painting-key reload proof |
| Keyboard-only and accessibility | A11y E2E, focus trap/restore, live regions, reduced motion |
| Asset licensing and provenance | Registry, generated CREDITS, audit |
| Budgets and CI | Bundle check, CI e2e job, perf report |
| No external assets or accounts | No external imports; no backend or personal data |

## 5. Architecture and invariants

- Layer boundaries are enforced by ESLint and were re-read in the final audit:
  `game/` has no `three`/R3F/engine/UI import; `ui/` has no `three`/R3F/engine
  import; `engine/` never calls game reducers directly.
- `advance` remains the only quest router and `award` the only reward mutator.
  Event-driven UI writes go through `applyActiveEvent`/`applyActive`.
- INV1–INV11 hold under the unit, fuzz, persistence and practice suites.
  Practice leaves every gameplay field byte-identical; explicit settings edits
  are excluded from that comparison (they are user preferences, not progress).
- Save key `ecocrayon-save`, version 1, no migration; invalid saves fall back to
  `initialSave()`. Painting images stay in `ecocrayon-paintings-v1`.

## 6. Accessibility and visual review

- Keyboard-only title/avatar, school, studio and gallery paths are exercised.
- Focus is trapped in dialogs and restored to the opener; the a11y spec checks
  an 8-step Tab cycle and the 3 px focus ring.
- Objective changes are `aria-live="polite"`; icon-only actions have labels.
- Reduced motion suppresses the reward flight and the moving school feedback;
  the test profile runs with `prefers-reduced-motion: reduce`.
- Stage 10 captures the new pause/credits/achievements/certificate screens at
  both required sizes and a 640×360 credits capture. Stage 9 captures cover the
  rest of the journey; accepted camera/particle debt is explicit.

## 7. Asset provenance and budgets

- 11 `generated.*` descriptors, all project-authored code geometry or
  descriptors. No GLB, texture, font or audio file is shipped.
- `PROJECT-OWNED-UNLICENSED` is an internal registry designation, not an
  open-source licence; `CREDITS.md` is generated and the in-game credits read
  the same registry.
- Production transfer: CSS ~8 kB gzip, JS ~378 kB gzip, total ~377 kB gzip;
  far below the 6 MB gate.

## 8. Honest limitations and unverified claims

The following are **not** verified by the automated suite:

1. **Reference-machine frame time, FPS, heap, first-interactive, panel-open and
   long-task targets** from spec §10.1. `docs/perf-report.md` is a headless
   software-GL sample, not release certification.
2. **Draw calls.** The final sample records 96 village / 86 factory calls, above
   the spec's 80-call warning. This is recorded as optimization debt and
   accepted for the pitch demo; CI warns but never fails on it.
3. **Real screen-reader speech and subjective child feel.** Automated keyboard
   and focus checks cannot prove these; manual acceptance is required.
4. **200% layout outside the captured screens.** The title and credits have
   640×360 captures; other panels were reviewed responsively but not all at 200%.
5. **A sustained main-save write failure** is swallowed by the persistence
   adapter without the plan's "progress will not be saved" banner. The failure
   path is documented as a known hardening item.

## 9. How to run the demo

```bash
npm ci
npm run dev            # development
npm run build          # production build
npm run preview        # preview dist/
npm run verify         # typecheck, lint, coverage, build
npx playwright test    # both E2E projects
npm run audit:assets
npm run check:bundle
npm run benchmark      # rewrites docs/perf-report.md
```

The child starts at the title, chooses an avatar, completes the tutorial, and
follows the objective prompt through the five zones. The whole journey is
keyboard-completable; only freehand drawing needs a pointer. Credits are in
pause → **Ghi công**; the certificate is in pause → **Giấy chứng nhận** after
hanging a painting.

## 10. Final audit and handoff

A fresh independent audit re-read the original brief, spec, plan, correction
report, code, tests and evidence. It found no Critical defect. Its three
Important findings were fixed before the tag:

| Finding | Resolution |
|---|---|
| CI did not enforce the bundle budget | `node scripts/check-bundle.mjs` now runs in the `verify` job after the production build. |
| Badge/certificate copy diverged from the approved table | Restored the five approved badge names and the certificate name `Nhà sáng tạo ECOCRAYON`; added a copy regression test. |
| Persistence E2E did not prove painting metadata reload | Added a test that reloads with metadata and asserts images remain in `ecocrayon-paintings-v1` and never enter the main save. |

Minor findings addressed where cheap: studio targets raised to 56 px; no fixed
gameplay waits in the new specs; the CI action is SHA-pinned with retries and
traces; the perf report explains the final draw-call sample and the accepted
decision; Stage 10 evidence covers the new screens; and explicit settings edits
are excluded from the DEV practice byte-identity comparison. The main-save
failure banner remains the documented limitation in §8.

`stage-10` is tagged only after the final verified documentation commit. The
tag and final command output are the authoritative record; this report does not
replace the spec, plan or test files.
