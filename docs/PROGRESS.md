# Implementation progress

## 2026-12-11 — Stage 1 preflight

- Read `AGENTS.md`, the original brief, the approved v0.4 design, the Stage 1 plan, and the correction report. Starting point: `83a643c` on `master`, clean documentation-only checkout, no stage tags.
- Blocker: Task 1 requires `npm run lint`, and Task 4 requires `npm run verify` and UI import-boundary enforcement. The plan first creates `eslint.config.js` in Task 5.
- Proposed correction: create the working ESLint configuration with its scoped layer rules in Task 1; keep the rule probes and CI workflow in Task 5. Preserve every verification gate.
- The Context7 ESLint lookup returned `ECONNREFUSED`; dependency compatibility is still unverified.
- No implementation or verification commands ran; no task checkbox, commit, or tag was created.
- Resume after approval: create the isolated Stage 1 worktree, verify Task 1 dependency compatibility, and dispatch the Task 1 implementer for the red/green cycle and checkpoint.

## 2026-12-11 — Stage 1 resumed

- User approved the plan correction. The plan now puts ESLint setup and scoped rules in Task 1 and keeps probes and CI in Task 5.
- Isolated branch `ecocrayon-stage-1` created. The original checkout's uncommitted progress log and ignored ledger were copied and left intact.
- Context7 retry returned `ECONNREFUSED`. Fallback sources: [ESLint flat config](https://eslint.org/docs/latest/use/configure/configuration-files), [typescript-eslint compatibility](https://typescript-eslint.io/users/dependency-versions/), [Vite Node requirements](https://vite.dev/guide/), [Vitest coverage configuration](https://vitest.dev/config/coverage), [React Three Fiber installation](https://r3f.docs.pmnd.rs/getting-started/installation), and public npm registry `engines` and `peerDependencies` metadata. Select compatible pinned ranges and verify the installed tree before the Task 1 checkpoint.

## 2026-12-11 — Stage 1 Task 1

- Bootstrapped the React entry point, TypeScript/Vite/Vitest configuration, scoped ESLint layer rules, shared version-1 save and event types, and `levelFor`.
- Used the approved official-docs/registry fallback above, plus [React `createRoot`](https://react.dev/reference/react-dom/client/createRoot), [TypeScript 6.0](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html), and [npm overrides](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#overrides). Verified resolved versions and peers with `npm view` and `npm ls --all`.
- An engine-strict check on Node 20.19.0 found that Drei's default `camera-controls@3.1.2` requires Node 22. A Drei-scoped override selects `3.1.0`, within its requested range. On Node 20.19.0 / npm 10.8.2, `npm ci --engine-strict` and `npm run verify` passed on the final lockfile. Install reported zero vulnerabilities and a jsdom transitive deprecation (`whatwg-encoding@3.1.1`).
- Red: `npm run test -- tests/unit/game/level.test.ts` failed with `Cannot find module '../../../src/game/level'` before implementation. Green on Node 22.23.5: focused and full unit suites each passed all four tests; typecheck, lint, and both build variants passed. The Node 20.19.0 verification also reported 100% coverage for the executable game code present.
- No Task 1 blockers. Next: begin Task 2 with its failing persistence test. Task 3 owns the asset audit implementation; Task 4 owns browser acceptance; Task 5 owns the architectural lint probes and CI.

## 2026-12-11 — Stage 1 Task 1 review fixes

- Replaced fixed-depth cross-layer import patterns with depth-independent globs. The original nested game-to-engine import passed lint (exit 0); it now reports `no-restricted-imports` (exit 1). Transient stdin checks covered seven blocked cases and four allowed cases across all three layers. Formal probes remain Task 5.
- Corrected the Node 20.19.0 minimum from the first checkpoint. The original `npm ci --dry-run --engine-strict` failed on Node 20.0.0 with `EBADENGINE`. On the final lockfile, both Node 20.0.0 / npm 9.6.4 and Node 22.23.5 / npm 12.2.3 passed `npm ci --engine-strict`, focused and full unit suites (4/4 each), `npm run verify` (including lint, typecheck, and coverage), and both build variants.
- Approved fallback sources: [Vite 6 guide](https://v6.vite.dev/guide/), [ESLint 8.57.1 rule source](https://github.com/eslint/eslint/blob/v8.57.1/lib/rules/no-restricted-imports.js), [typescript-eslint 7.18.0 TypeScript support](https://github.com/typescript-eslint/typescript-eslint/blob/v7.18.0/packages/typescript-estree/src/parseSettings/warnAboutTSVersion.ts), and npm registry engine/peer/dependency metadata. The final versions are Vite 6.4.6, ESLint 8.57.1, typescript-eslint 7.18.0, TypeScript 5.5.4 and Drei 10.4.4 with camera-controls 2.10.1; the camera-controls override was removed.
- Full npm audit lists 12 moderate dev-only entries in the compatible lint toolchain; `npm audit --omit=dev` reports zero. npm 12 warns that it skipped esbuild's install script; both builds passed with the installed platform package. Next: controller reviews the Task 1 fix checkpoint.

## 2026-12-11 — Stage 1 Task 2

- Added fresh version-1 save defaults, snapshot and durable transition assertions, a validating storage adapter with memory fallback, and the durable store. Missing or invalid data hydrates a fresh `initialSave()` even on manual rehydrate. Reset clears the main key after updating state; Task 27 owns painting storage and its reset hook.
- Context7 returned `ECONNREFUSED` on the original Zustand lookup and approved retry. Used the official [Zustand `persist` reference](https://zustand.docs.pmnd.rs/reference/middlewares/persist) and verified direct dependency `zustand@5.1.0` via `npm ls zustand`, `node_modules/zustand/package.json`, `middleware/persist.d.ts`, and `esm/middleware.mjs`. The installed implementation passes `undefined` to `merge` when storage returns no usable data and writes after store setters.
- Baseline: 4/4 game tests. Both initial red commands failed on the missing Task 2 modules. A second red run caught lost fallback data when browser storage became unreadable and a watering-count regression; both passed after their fixes. Final focused and full unit runs: 78/78 each. Standalone typecheck/lint and `npm run verify` passed on Node 22.23.5; game coverage reached 100% statements/functions/lines and 99.07% branches.
- No Task 2 blockers. Next: controller reviews this checkpoint; if accepted, begin Task 3 (asset registry and audit) with its failing tests.

## 2026-12-11 — Stage 1 Task 2 review fixes

- Validated the exact save shape before publishing normal store updates in both environments; painting metadata carrying an image is rejected without changing live state or storage. Updaters work on an isolated draft and unchanged saves skip notifications and disk writes.
- Durable snapshots require an open plaza and a recorded carrot grant after receive. Dev transition checks additionally require a held seed for planting and the matching new grant and point for each watering. Pure snapshot checks remain usable for practice and synthetic fixtures.
- Pending writes and removals now retry on storage access. Memory-only changes still cannot survive closing/reloading the tab before a retry succeeds.
- Regression red: the three affected suites produced 9 failures and 72 passes; green: 81/81 before the final production-mode and sparse-array cases. The sparse-array case separately failed before the validator rejected holes. Final game and full unit suites passed 89/89 each; standalone typecheck, lint, and `npm run verify` passed with 100% game coverage in all four metrics. Context7 also returned `ECONNREFUSED` for Vitest; verified `vi.stubEnv` in the official reference and installed Vitest types.
- Next: controller reviews the Task 2 fix checkpoint.

## 2026-12-11 — Stage 1 Task 2 review fixes, round 2

- Validate the actual serialized v1 envelope before publishing its decoded plain-data state or writing to browser storage. A prototype `toJSON` can no longer add image data to the save. Rejected and unchanged updates leave live state and storage alone.
- Retry pending writes/removals only if readable browser bytes still match the last confirmed bytes. A changed value or external deletion takes precedence; if reads are blocked, keep the same-tab fallback. A previously unobservable key retries only when first read as empty.
- Focused red: 6 failures, 57 passes. Focused green: 63/63. Final game and full unit suites passed 96/96 each. Typecheck, lint, and `npm run verify` passed; game coverage was 100% statements/functions/lines and 99.30% branches.
- Next: controller reviews the round 2 fix checkpoint.

## 2026-12-11 — Stage 1 Task 3

- Registered the five procedural hero silhouettes and player using SHA-256 of their checked-in descriptors. `PROJECT-OWNED-UNLICENSED` is a reserved marker for these project-owned entries; no public licence or imported production media is declared. The registry resolves descriptors and uses Vite's literal recursive globs for nested imported asset URLs. The audit checks registry coverage, licence, hash, and the per-GLB size budget; credits are generated from the same registry.
- Context7 refused the original requests and approved retry with `ECONNREFUSED`. Used [Vite 6 static asset URLs](https://v6.vite.dev/guide/assets.html#new-url-url-import-meta-url), [glob imports](https://v6.vite.dev/guide/features#glob-import), [Vite build API](https://v6.vite.dev/guide/api-javascript.html#build), the [TypeScript Compiler API](https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API#a-simple-transform-function), and Node docs for [`node:module`](https://nodejs.org/docs/latest-v20.x/api/module.html), [ESM on 20.0.0](https://nodejs.org/download/release/v20.0.0/docs/api/esm.html#data-imports), and [`node:crypto`](https://nodejs.org/docs/latest-v20.x/api/crypto.html#cryptocreatehashalgorithm-options). Checked installed Vite 6.4.6 asset-transform source and declarations, TypeScript 5.5.4 `transpileModule` declarations, and Vitest 4.1.12 via `npm ls`.
- Red: the focused test initially failed on the missing audit module. An isolated mutation run confirmed each missing/unknown/hash test and the nested production URL test failed when its check was broken. Green: focused 7/7 and full 103/103 on Node 22.23.5 and Node 20.0.0. `npm run verify` passed typecheck, lint, coverage (100% statements/functions/lines; 99.30% branches), and build. The plain Node 20.0.0 audit CLI exited 0 on production and 1 for each negative fixture with its specific diagnostic. Repeated `node scripts/credits.mjs` produced byte-identical output on both runtimes.
- No Task 3 blockers. Next: controller reviews the Task 3 checkpoint before starting Task 4.

## 2026-12-11 — Stage 1 Task 3 review fixes, round 1

- Added `src/assets/fonts` to audit discovery, registered-path validation, and Vite URL lookup. A synthetic fixture exercises rejection of unregistered font bytes, acceptance with a matching hash, and resolution to a hashed production URL.
- Focused red: 3 failures, 6 passes (unregistered font skipped, registered path rejected, bundled font URL missing). Focused green: 9/9. Full suite: 105/105 on Node 22.23.5 and Node 20.0.0. `npm run verify` and production audit passed; regenerated credits were byte-identical. The plain Node 20.0.0 CLI exited 0 for the registered font and 1 for the unregistered copy.
- Blocker: §11 calls for the project licence, but the repo has no licence file or stated grant. Licence handling is unchanged; the controller is seeking approval for the reserved project-owned marker or a named licence. Task 3 Steps 3–5 remain open. Next: apply the approved licence decision and reverify Task 3 before advancing.

## 2026-12-11 — Stage 1 Task 3 review fixes, round 2

- The user approved `PROJECT-OWNED-UNLICENSED` only as an internal designation for original project-authored generated assets. Aligned spec §11, `AGENTS.md` §8, the Task 3 plan, all six registry entries, and generated credits. The designation grants no external permission and establishes no open-source project licence. Audit requires project source and author metadata for it; external licence, source, attribution, and hash requirements are unchanged.
- Focused red: 2 failures, 10 passes; generated entries with declared third-party authorship or source incorrectly passed. Focused green: 12/12; full 108/108 on Node 22.23.5 and Node 20.0.0. `npm run verify` passed typecheck, lint, coverage and build. Production asset audit reported `ok: 0 errors` on both runtimes; credits regenerated byte-identically.
- Existing Task 1 npm audit evidence: 12 moderate dev-only findings in the lint tree; production audit reported zero. No dependency changes or npm audit fixes in this checkpoint.
- Licence blocker resolved; Task 3 Steps 3–5 rechecked. Next: controller reviews the follow-up checkpoint.

## 2026-12-11 — Stage 1 Task 3 review fixes, round 3

- Allowed root-level `project:` source filenames such as `project:README.md`. Absolute paths and leading or nested traversal are still rejected; nested repository sources still pass.
- Focused red: 1 failure, 15 passes; the root-level source was rejected. Focused green: 16/16 on Node 22.23.5 and 20.0.0. `npm run verify` passed typecheck, lint, 112/112 coverage tests, and build. The production audit and Node 20.0.0 fixture audit reported `ok: 0 errors`. Two credits regenerations left `src/assets/CREDITS.md` unchanged.
- Next: controller reviews the root-level source fix.

## 2026-12-11 — Stage 1 Task 4, browser acceptance

- Implemented the title, accessible three-preset avatar form, durable profile submit and Continue flow, HUD frame, and static village ground/plaza. `PanelHost` has one mount and an empty registry; its ephemeral session supplies the canvas frame mode. Recovery offers a reload without clearing the save.
- Context7 original request and approved retry returned `ECONNREFUSED`. Used official React [root](https://react.dev/reference/react-dom/client/createRoot), [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) and [act](https://react.dev/reference/react/act) docs, the [R3F Canvas](https://r3f.docs.pmnd.rs/api/canvas) reference, and Zustand [create](https://zustand.docs.pmnd.rs/reference/apis/create) and [persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist) docs. Cross-checked `npm ls` and installed Canvas/configuration, React DOM client, Zustand React/persist, and Three geometry declarations. The copy guard uses the TypeScript Compiler API already used by Task 3.
- Baseline store and invariant tests passed 53/53. The four new suites failed on the missing Task 4 modules before implementation; with the recovery card in place, the real app test still failed on the starter's missing Start button. Final focused run passed 17/17; prescribed app tests passed 10/10. Full unit run and `npm run verify` passed 129/129; configured coverage reported 100% on all metrics. `npm run audit:assets` reported `ok: 0 errors`. The Node Canvas integration logs the dependency's `THREE_CJS_DEPRECATED` warning; the Vite build logs its large chunk warning (JS 325.40 kB gzip).
- Browser acceptance (Playwright MCP, dev server on localhost:5173, reduced motion, 1280×720 and 1920×1080): Start focused; Enter opened the avatar with the `Tên trong trò chơi` field focused; Back (`Quay lại`) returned to the title with initial action focus; an empty submit showed `Nhập tên của em nhé!` and restored input focus; Tab/Arrow moved preset selection to `Mặt trời` (preset 2); submitting the name `  Bin  ` trimmed to `Bin` and entered the world (heading `Quảng trường`, HUD name `Bin`, preset `Mặt trời`, stars 0, green points 0, minimap, and objective live region `Mục tiêu: Khám phá làng Ecocrayon`). Reload from the world showed a `Tiếp tục` action, and Continue restored `Bin`/preset 2 in the HUD and persisted avatar `Nhân vật: Mặt trời`. Zero console errors; warnings were the Three Clock deprecation and Chromium GPU readback; no favicon request (the inline data-URI icon removed the starter 404).

## 2026-12-11 — Stage 1 Task 4 review fixes, round 1

- Escape uses the avatar setup Back route and returns focus to Start without saving. The handler leaves already handled events and active input composition alone.
- The copy guard now rejects hardcoded text with or without accents in JSX content and text-bearing attributes, including accessibility labels. Synthetic cases confirm it still catches accented messages and permits dynamic `COPY` references, technical attributes, identifiers, and numeric or graphical notation.
- Node 22.23.5, npm 12.2.3. Red: `npm run test -- tests/unit/app/shell.test.tsx tests/unit/game/copy.test.ts` exited 1 with `Test Files 2 failed (2)` and `Tests 10 failed | 8 passed (18)`: the avatar remained open and nine unaccented literals went undetected. Green: same command exited 0 with `Test Files 2 passed (2)` and `Tests 18 passed (18)`. `npm run verify` passed typecheck, lint, 142/142 tests, 100% configured coverage on all four metrics, and production build. `npm run audit:assets` reported `ok: 0 errors`; `git diff --check` passed.
- Context7 served [React DOM keyboard event documentation](https://react.dev/reference/react-dom/components/common#keyboardevent-handler) and indexed TypeScript 5.7.3 as the closest release. The compiler checks used the project's installed TypeScript 5.5.4 and passed its typecheck. Next: controller reviews the focused checkpoint.

## 2026-12-11 — Stage 1 Task 4 review fixes, round 2

- The copy guard treats native submit, button, and reset input values as labels when the type is written as a literal. Tests exercise accented and unaccented labels, dynamic `COPY` labels, and radio values that remain technical.
- Node 22.23.5, npm 12.2.3. Red: `npm run test -- tests/unit/game/copy.test.ts` exited 1 with `Tests 6 failed | 15 passed (21)`; all six hardcoded button labels went undetected. Green: the same command passed `21 passed (21)`. `npm run typecheck`, `npm run lint`, and `git diff --check` passed; `npm run test` passed 148/148. The controller separately rechecked Escape in Playwright after round 1.
- Both independent round 2 reviews passed. The controller confirmed in Playwright that Enter focuses the avatar name field and Escape returns to the title with Start focused. After the latest fix (`781c33f`), the controller reran the focused copy suite (21/21), `npm run verify` (148/148 and 100% configured coverage), and `npm run audit:assets` (0 errors).

## 2026-12-11 — Stage 1 Task 5

- `npm run lint` exited 1 with exactly two `no-restricted-imports` errors (UI → Three and game → engine); engine → Three passed in the same run. A separate probe produced exactly one `no-restricted-imports` error (engine → UI). After deleting the probes, lint exited 0.
- Added one GitHub Actions `verify` job: lockfile install on Node 22, then typecheck, lint, coverage, build, and asset audit in spec §12 order. It runs on push and pull request with read-only contents access and pinned checkout/setup actions. Reused Task 1 scripts as approved and added ignores for dependency, build, coverage, and browser artifacts.
- On Node 22.23.5 / npm 12.2.3, `npm run verify && npm run audit:assets` passed: 10 suites, 148 tests, 100% configured coverage on all four metrics, production build, and `ok: 0 errors`. A fresh `npm ci` and the workflow's commands also passed with `CI=true` in a temporary copy. Local workflow validation with actionlint v1.7.11 passed.
- Fresh `npm audit` found 12 moderate development-only findings in the lint dependency tree; `npm audit --omit=dev` reported zero. The lockfile was unchanged. Existing Three deprecation and bundle-size warnings remain.
- Task 5 checkpoint `eb38e1f` passed independent specification and code-quality review. Local validation covered the workflow syntax and all job commands; no hosted workflow was run.

## 2026-12-11 — Stage 1 exit

- The final cross-task review found no release blockers. The reviewer independently ran 30 app-shell and invariant tests, the asset audit, and the diff check.
- The controller's Stage 1 gate passed: `npm run verify` (148 tests, 100% configured coverage, production build), `npm run audit:assets` (0 errors), and local `actionlint` validation. The built files total 327,131 bytes gzipped, and there are no GLB assets. Stage 1 has no committed Playwright specs; browser acceptance confirmed the empty village and HUD at both viewport sizes, profile recovery after reload, and keyboard focus.
- Stage 1 ends at `stage-1` on `ecocrayon-stage-1`. The worktree remains unmerged; Stage 2 awaits approval.

## 2026-12-11 — Stage 1 approved and integrated into `master`

- Manual browser inspection confirmed the Stage 1 Foundation scope: empty village and plaza, player profile, HUD, minimap, and objective. The earlier reload and invariant checks satisfy the remaining spec §13 criteria. Movement, hero buildings, and interaction prompts are assigned to Stage 2; quest gameplay starts in Stage 3.
- Fast-forwarded local `master` from `83a643c` to the approved Stage 1 commit `92aaa55`. The previous untracked progress log matched the opening section of this file byte for byte and was backed up before integration. The existing local review ledger was left in place.
- On integrated `master`, `npm ci`, `npm run verify` (148 tests, 100% configured coverage, production build), and `npm run audit:assets` (0 errors) passed. The `stage-1` tag remains at `92aaa55`; the Stage 1 branch and worktree are retained. Stage 2 has not started.

## 2026-12-11 — Stage 2 Task 6

- Added the pure collision module: `resolveMove` (X-then-Z with a second pass, circle–AABB and circle–circle push-out, epsilon `1e-4`, never NaN), `distanceToCollider`, and `distanceToPoint` in `src/engine/collision/`. `Bounds` is exported from the collision module for the village layout.
- Node v22.23.5, npm 12.2.3. Red: `npm run test -- tests/unit/engine/resolve.test.ts` failed on the missing module. Green: focused 10/10, full suite 158/158, typecheck, lint, and `git diff --check` passed; collision branch coverage 97.22% (gate ≥ 90%). Checkpoint `c8fcb9e`.
- The independent review approved the task (spec compliant, no Critical or Important findings). Deferred minors: the report undercounts its added tests (four, not three); a defensive non-finite guard in `clamp` is the only uncovered statement; sequential per-collider push-out is not a multi-collider fixpoint — Task 8's layout must keep colliders non-overlapping on any single axis; the report's coverage table omits the fully-covered `colliders.ts` row; the pre-existing `THREE_CJS_DEPRECATED` test warning remains.

## 2026-12-11 — Stage 2 Task 7

- Added the pure movement core: `stepPlayer` (MAX_DT 0.05 clamp inside the function, 20/25 u/s² accel/decel toward walk 3.2 / run 6.0, trapezoidal integration, `resolveMove`, yaw `atan2(vx, vz)` above 0.1 speed, velocity zeroed under 0.05) and `readInput`/`shouldHandleGameKey` in `src/engine/player/`.
- Node v22.23.5, npm 12.2.3. Red: focused stepPlayer suite failed on the missing module. Green: engine suite 42/42, full suite 174/174, typecheck, lint, verify (coverage 99.56%), and `git diff --check` passed. Checkpoint `b176d5e`.
- The independent review approved the task (spec compliant, no Critical or Important findings). Deferred minors: the trapezoid is exact only for a constant rate within a step (plan-mandated design, mm-scale); the ±30 `WORLD` constant is test-local until Task 8 exports `WORLD_BOUNDS`; `shouldHandleGameKey` covers exactly INPUT/TEXTAREA/contenteditable per the brief — extend only if a Task 8 focus leak surfaces. Yaw convention `atan2(vx, vz)` (0 = +Z) is now the standing convention for Task 8's pose and camera work.

## 2026-12-11 — Stage 2 Task 8

- Built the village scene: 60×60 layout in `src/engine/worldLayout.ts` (`WORLD_BOUNDS`, `VILLAGE_COLLIDERS`, `ZONE_ANCHORS`, hero footprints, garden fence/gate, deterministic trees), five hero buildings with distinct silhouettes, instanced trees, plaza/walkways, world fence, lighting, and the code-generated player wired to `stepPlayer` with per-frame refs and `pose.ts`. `World` replaces `EmptyVillage` in `screens.tsx`; `frameloop` panel freeze and the Stage 1 HUD/flow are preserved.
- Node v22.23.5, npm 12.2.3. Red: layout suite failed on the missing `worldLayout`. Green: layout 7/7, full suite 181/181, typecheck, lint, `npm run verify` (coverage 99.56%/99.44%, build ok), `npm run audit:assets` (0 errors), `git diff --check`. Checkpoint `2a5b45b`.
- Browser acceptance via Playwright MCP at 1280×720 and 1920×1080 (real WebGL): title → avatar "Bin" → world; plaza spawn; A-turn movement; wall stop at the gallery east face; Shift-run stop at the school door; HUD, minimap, guide, objective intact; 0 console errors (known THREE.Clock and Chromium readback warnings only). Frame sampling in headless software GL measured 19.2 fps — not the reference machine; the spec's 60 fps target belongs to the Stage 8 perf report. The static Stage 1 camera cannot frame the south factory/studio buildings; Task 9's follow camera now owns that visual check.
- The independent review approved the task (no Critical or Important findings). Deferred minors: the layout test does not assert each solid hero collider individually (all five are present on inspection); `WALK_SPEED = 3.2` is duplicated in `Player.tsx` for bob normalisation; the visual boundary fence at ±30.2 can be overlapped by ~0.29 m because the player centre clamps at ±30 (no wall penetration; cosmetic); decorative roof/chimney extents are hard-coded while walls/fences derive from footprints; the brief's `App.tsx` mount line is superseded by the ruled `screens.tsx` substitution.

## 2026-12-11 — Stage 2 Task 9

- Added the camera ladder and rig: pure `clampCamera`/`clampCameraHeight` in `src/engine/camera/`, `stepCameraDistance` (one damped stage toward the ladder target, τ 0.1 s in / 0.4 s out, hard cap only at the actual raycast hit, NaN/−Infinity pivot fallback), and `CameraRig` with a 1.4 m pivot, one raycast per frame, pitch −10°…55°, wheel and `-`/`=` zoom, drag orbit, 0.5 s movement auto-align, first-person avatar hide plus vignette, and Ctrl/Cmd/Alt+wheel passthrough. `World` primes the true third-person spawn view; `Player` consumes the camera visibility flag.
- Node v22.23.5, npm 12.2.3. Checkpoints `e01edd7`, `9e5dab6`, `8368182` (two review fix rounds). Focused camera tests 24/24 with 100% `clampCamera` coverage; full suite 205/205; typecheck, lint, `npm run verify` (99.58% statements / 99.47% branches, build ok), `npm run audit:assets` (0 errors), and `git diff --check` all passed.
- Browser acceptance via Playwright MCP at 1280×720 and 1920×1080 (real WebGL): spawn frames the south factory/studio; back-to-school-wall tightens to first person, hides the avatar, and shows no interior faces at max pitch; `=`/`-` zoom is smooth inward and outward; plain wheel zooms while Ctrl+wheel is left to the browser; drag orbit auto-aligns behind movement; 0 console errors (known THREE.Clock/GPU warnings only).
- Independent review: first round "with fixes" (inward distance snapped; modified wheel swallowed), the second round flagged a double-lag from the two-stage fix, and the final scoped re-review resolved with no Critical/Important/Minor findings. Deferred by design: close/first rungs ignore `desired` (spec-literal); one-frame avatar-hide lag (`Player` runs before `CameraRig`); 0.5 s movement plus 2 s drag suppression (spec §6 exact). Stage 2 E2E arrives in Task 13; the stage tag still needs the full Stage 2 gate.

## 2026-12-11 — Stage 2 Task 10

- Implementation `cc26358` adds directional triggers, the HUD pill, the locked garden gate and position-preserving zone transitions. On resume, `npm test -- tests/unit/game/nearestTrigger.test.ts tests/unit/game/world.test.ts` passed 26/26. The original independent review stopped at the provider quota; its replacement reproduced an out-of-range `E` press opening the school on a later frame and flagged the engine invoking the factory transition directly.
- Fix `0454455` expires unmatched input, clears queued input across session transitions, and gives factory entry a guarded game-store action. The scoped independent review cleared both findings. `npm run verify` passed 242 tests, typecheck, lint, coverage and build; `npm run audit:assets` found zero errors. The reviewer noted that a stale `exitZone` caller could supply the wrong scene ID; Stage 2 has no live exit caller.
- Browser exploration with Playwright MCP and held-key Chromium checks at 1280×720 and 1920×1080: the school pill appeared only in range and facing the door, then disappeared on turn-away; an out-of-range E press did not open it later. The centered approach hit the closed garden bar and showed the locked message. A locked E attempt left the persisted save byte-identical. Zero console errors. Next: Task 11 HUD, settings, tutorial and sound.

## 2026-12-11 — Stage 2 Task 11

- Implementation `47456ac` adds HUD, tutorial, panels, focus handling, settings and sound. `npm run verify` passed 264 tests, typecheck, lint, coverage and build. Playwright MCP confirmed HUD layout at both desktop sizes, tutorial and map controls, Pause, Settings focus wrapping, mute/volume persistence, and the dev shortcut on the hooks build and its absence in production. Seeded browser fixtures displayed the seed, carrot, and crayon-box counts in both HUD and bag.
- Fix `b94354b` routes Enter to active zone prompts without overriding focused controls, uses the effective saved or OS reduced-motion preference, and expires non-overlapping star effects. The targeted suites passed 56/56; scoped independent review cleared the three required fixes. At both desktop sizes, held-key browser tests confirmed the school Enter/Escape path, Settings freeze, cancel and physical reset to plaza with a cleared save and fresh tutorial. Playwright MCP confirmed the system preference removed UI transitions without changing the saved toggle. Inventory browser checks use seeded saves because grant gameplay arrives later. Next: full Stage 2 integration review and gates, then the tag.

## 2026-12-12 — Stage 2 final verification

- The independent integration review found a garden camera clip. Fix `9364175` shares the rendered arch, gate and sign dimensions with the camera blockers. The arch blocks both gate states; the gate and sign block only while locked. The scoped independent review approved the fix.
- `npm run verify` exited 0: 282 tests in 25 files, 99.67% statement coverage, 99.61% branch coverage and 100% function and line coverage for the gated code. Typecheck, lint and production build passed; `npm run audit:assets` reported zero errors, and `git diff --check` passed. Compiled hooks and production builds confirmed the dev shortcut is available only in the hooks build.
- Real WebGL checks at 1280×720 and 1920×1080 passed with zero console errors. The high orbit stopped at the garden arch in both states, while the mid and low orbits kept the full 2 m arm through the open gate. Keyboard traversal stopped at x=11.45 when locked and crossed the doorway when unlocked. The same browser gate covered school prompt range/facing, stale E, Enter/Escape, unchanged save on a locked attempt, school-wall camera obstruction, pointer release on Pause, Settings freeze and reset to the plaza.
- Stage 2 is ready for `stage-2`. School content and committed browser E2E arrive later; the unlocked garden and inventory checks used seeded saves. Non-blocking review notes: the hooks-only dev panel may scroll to Close on opening, an unlocked walk-in prompt can claim Enter, and `exitZone` has no live Stage 2 caller. Next: wait for approval before merging or starting Stage 3.

## 2026-12-12 — Stage 2 UX refinement

- Manual playtest led to an approved [design amendment](superpowers/specs/2026-12-12-ecocrayon-stage-2-ux-design.md) and [implementation plan](superpowers/plans/2026-12-12-ecocrayon-stage-2-ux.md). The original `stage-2` tag remains at `f17ab85`. Baseline `npm test`: 282 passed. Task 1 `d9c2d35` added camera-relative movement, manual orbit retention and eased facing. Independent spec and code-quality review passed; 108 engine tests passed. Playwright WebGL checks passed at both desktop sizes for view-relative controls at cardinal and oblique angles, orbit while moving, and zoom.
- Task 2 `6363687` derives the minimap from the shared village layout and samples the avatar pose. Both browser sizes passed checks for landmark positions, live marker and facing, unchanged marker during idle orbit, reopening and reset. Independent spec and code-quality review passed; 19 focused tests and 304 full tests passed.
- Task 3 `cabb0bc` clarified proximity prompts with an E keycap for actionable doors, a mounted polite status, and a persistent controls reminder. Independent task and integration reviews passed. `npm run verify` exited 0 with 310 tests in 27 files, typecheck, lint, coverage and production build. Coverage for the gated code was 99.67% statements, 99.61% branches and 100% functions and lines. `npm run audit:assets` and `git diff --check` exited 0; the audit found zero errors.
- Both final Playwright/Chromium WebGL batches (1280×720 and 1920×1080) exited 0 with zero console errors. Checks covered W/A/D at cardinal and oblique headings, orbit while moving, stable yaw and pitch after drag, zoom and pitch limits, Shift diagonals, school-wall sliding and obstruction, the garden arch and locked/unlocked passage, live minimap and HUD layout, E/Enter/Escape, Pause and Settings, and physical reset to the plaza. Controlled saves verified the populated HUD and bag, a badge and painting metadata, and actual mute/volume changes surviving reload. Screenshots are in `.playwright-mcp/stage2-ux-hud-*.png` and `/tmp/opencode/stage2-ux-shots/`.
- Stage 2 UX is ready for manual playtest at `stage-2-ux`; `stage-2` remains at `f17ab85`. The unlocked garden and inventory checks used seeded saves; school gameplay is still a later-stage placeholder. Real screen-reader speech and subjective control feel were not verified by the automated checks. No merge or Stage 3 work.

## 2026-12-12 — Stage 2 UX v2

- Approved after manual playtest: [UX v2 amendment](superpowers/specs/2026-12-12-ecocrayon-stage-2-ux-v2-design.md) and [implementation plan](superpowers/plans/2026-12-12-ecocrayon-stage-2-ux-v2.md). Original tags remain at `f17ab85` and `942b4da`. Baseline school/reset/controls suites passed 66 tests.
- Real Chromium capability probe confirmed trusted capture to the canvas, trusted relative mouse events, and actual unlock via an app-handled Escape. That is an environment check only. The final app must pass both real-browser viewport checks.
- Tasks 1 and 2 passed independent reviews. `07849a4` adds safe fallback dialogs without writing progress; `2fe7d02` preserves profile and preferences on restart; `89f78bc` clears painting images on full reset. The Task 2 re-review passed 110 focused and 336 full tests.
- Task 3 implementation `f4019f4` adds optional camera preferences to v1 saves and exposes both settings without triggering capture. Focused settings/persistence/store tests passed 100/100, typecheck and lint passed, and the independent spec and quality review passed. Next: Task 4, connecting explicit browser capture to the shared camera orbit.
- Recovered the temporary browser runner at `/tmp/opencode/stage2-ux-v2-browser.mjs` after the server restart. On `f4019f4`, both viewport sizes passed school, all three seeded unfinished doors, and restart/reload for all three avatars (exit 0). The school obstruction recheck passed separately at both sizes (exit 0). A headed Chrome capability probe also verified native X11 Escape releases an actual canvas lock without an app key handler (exit 0); the final game still needs that check after Task 4.
- Task 4 engine `428d645` and HUD `47ad3ff` implement explicit capture and Escape routing. TDD follow-up `2ff9385` fixed lock retries, held-input cleanup and shortcuts on focused HUD buttons; independent re-review passed. The final integration fixes in `e81ce54` suppress held Enter on fallback dialog return and serialize legacy requests across canvas replacement; the scoped final re-review passed.
- On `e81ce54`, `npm run verify`, `npm run audit:assets` and diff checks exited 0: 378 tests, successful typecheck/lint/build, 99.7% statement, 99.63% branch and 100% function/line coverage in the gated code, and no asset errors. The existing Three.js CommonJS and Vite chunk-size warnings remained. Stage 2 has no committed E2E specs; the planned browser scenarios were run against the game.
- Final browser batch exited 0 at 1280×720 and 1920×1080. Headed Chrome on an isolated X11 display confirmed actual capture, relative motion without a held button, shared sensitivity, native and app-handled Escape, subsequent Pause, explicit recapture, release on Pause/Bag/Settings, and camera settings after reload. WebGL checks also covered camera-relative movement, zoom, school-wall obstruction and recovery, held Enter in the school dialog, unchanged saves at unfinished destinations, and all three avatars, inventory and painting cleanup through restart and reload. The earlier recapture refusal was isolated to Chromium's brief cooldown after native Escape; the test honored the cooldown before its next explicit click.
- Screenshots and the browser runner are in the worktree's ignored `.superpowers/sdd/2026-12-12-ecocrayon-stage-2-ux-v2/browser/` directory. Both prior tags' save validators still require the original settings shape; use a separate profile or pre-camera save backup to test those builds. Next: manual playtest at `stage-2-ux-v2`; leave `ecocrayon-stage-2` in place.

## 2026-12-12 — Stage 2 Village Notebook UI

- Approved [visual direction](design/ART-DIRECTION.md), [design system](design/DESIGN-SYSTEM.md) and [implementation plan](superpowers/plans/2026-12-12-ecocrayon-stage-2-visual-ui.md) at `7f777ed`. Full product baseline: 378 tests passed. Next: Task 1, the DOM HUD and shared presentation foundation; 3D and asset pipeline are out of scope.
- Task 1 HUD implemented at `da2bc7a`: 381 tests passed, focused HUD/shell/format suite 36/36, copy gate 21/21, typecheck and lint clean. Independent spec/code-quality review passed. The first visual review blocked on the 1920 camera strip; `ad0636b` resolved it with a 70 px single row at 1920 and the approved 110 px two-row layout at 1280. The recovered reviewer report records PASS at both sizes, with a content-driven width change accepted at 1920. Browser checks after the fix covered HUD bounds, 56 px targets, keyboard order, proximity and objective, long-nickname wrapping, and native Pointer Lock/Escape at both sizes. Task 1 was checked off in `7b728ea`; the temporary browser captures were lost on restart, but the report and original 1280 captures survived in the SDD workspace.
- Task 2 Settings accepted at `bc0f9fd` and `1601326`. Recovered the expected 11 red failures; 50 focused and 386 full tests passed, with typecheck, lint and diff checks clean. Independent spec/code review passed after strengthening focus, capture and restart-disarm tests. Independent visual review compared both desktop sizes and passed after a keyboard focus outline clipped at the dialog's scroll edge was corrected and verified at a 640×360 CSS viewport. Recovered headed Chromium also passed real Pointer Lock and native Escape at both sizes. Evidence and the restored browser runner are under the ignored visual UI SDD workspace. Next: Task 3 menus, inventory and portraits.
- Task 3 menus, inventory and portraits implemented at `ddfff02`: title cover, three shape-distinct avatar silhouettes, paper bag slots, and stamped Pause/school/fallback boards. Red phase produced 16 expected failures; 52 focused and 394 full tests passed, with clean typecheck, lint and diff. Independent spec/code and screenshot reviews both passed at 1280×720 and 1920×1080. Accepted divergences: the live title caps display type at 80 px and the cover is flat SVG without the mockup's grain/tagline, adding no new copy.
- Task 4 whole-pass source review passed at `ddfff02`; its two open browser-evidence gaps were closed without product changes. A real sandbox-denied Pointer Lock request now shows the failed status, drag fallback and a repeatable retry at both sizes. The HUD bounds check now includes the proximity pill, and the runner also holds into the locked gate, rotates while the Pause action is focused, and confirms camera-only orbit leaves the minimap player marker unchanged. The full headless suite and a native X11 Escape run on Xvfb `:94` passed both desktop sizes. The final integrated vision review recorded PASS at both sizes; the reviewer session's closing message hit a provider quota, but its complete report was written first. A later pixel-only confirmation attempt without image viewing claimed the avatar focus ring was missing; fresh post-commit captures at 09:09 show the 3 px `#215988` ring at 1280 (`x=542–544/735–737`) and 1920 (`x=1055–1057`), and direct inspection confirms it, so that claim is refuted. The tracked progress file overwritten by that agent was restored.

## 2026-12-13 — Functional-first roadmap and visual freeze

- Stage 2 functional audit: Tasks 6–11 have no unchecked steps, `stage-2` resolves to `f17ab85`, and the earlier stage gate at `ec88deb` passed 394 tests, coverage, typecheck, lint, production build, and the asset audit. No remaining Stage 2 functional requirement was identified. `stage-2-visual-ui` (`ec88deb`) remains a presentation-only checkpoint; product code has not changed since `ddfff02`, and the worktree is preserved.
- Approved sequencing revision recorded in the [master plan](superpowers/plans/2026-12-10-ecocrayon-world-plan.md): functional Stages 1–7 keep their scope; Stage 8 is now the 3D asset and art-direction overhaul; Stage 9 is UI/UX and visual polish; the original Stage 8 demo/hardening acceptance is preserved unchanged as Stage 10. The plan now lists the A1–A6 and U1–U4 work packages, entry/exit tags, and the rule that visual work may not change `game/` contracts, rewards, copy, saves, collision, zone anchors, input mapping, or the camera ladder.
- Synced the [spec](superpowers/specs/2026-12-10-ecocrayon-world-design.md) stage table, CI wording, licence gate, performance gate, and risk row to the new numbering. Updated [AGENTS.md](../AGENTS.md) so stage gates and tags use `stage-10`, and added the Stages 3–7 visual freeze.
- Created [docs/design/VISUAL-DEBT.md](design/VISUAL-DEBT.md) as the single register for accepted placeholder baselines, known deferred defects, and verification debt. Updated [VISUAL-REFINEMENT.md](design/VISUAL-REFINEMENT.md), [ART-DIRECTION.md](design/ART-DIRECTION.md), and [DESIGN-SYSTEM.md](design/DESIGN-SYSTEM.md) to mark the current UI/3D as frozen placeholders and assign each item to Stage 8, 9, or 10.
- Verification: `git diff --check` passed; a local-link check across the seven changed documentation files resolved every relative link. This checkpoint changes documentation only, so the `ec88deb` code-gate result remains the product baseline; no tests or product code were rerun or changed.
- Blocker: none. Next: the user reviews the revised roadmap and chooses subagent-driven or native execution for Stage 3 (School and the Quest Axis, Tasks 12–15 + T13A).

## 2026-12-13 — Stage 3 Task 12: Rewards table and idempotent `award`

- Added `src/game/rewards.ts` with `REWARDS` covering all 19 `RewardId` members from spec §14 (including the deferred `badge.ecohero` and four certificate placeholders) plus pure `award`/`awardAll`; `award` returns the state untouched when the id is already in `rewards.awarded`, caps 0/1 items at 1, and never duplicates a badge.
- TDD: `tests/unit/game/rewards.test.ts` failed first with `Cannot find module '../../../src/game/rewards'`; after implementation 11/11 focused tests pass. The brief's 18-star test needed one local `RewardId[]` annotation to satisfy strict typecheck; test behaviour is unchanged.
- `npm run typecheck` and `npm run lint` passed. Full suite with coverage: 405 tests in 29 files passed; gated coverage 99.71% statements, 99.64% branches, 100% functions/lines. No new copy, save, or invariant changes.
- Next: Task 13, wiring `award`/`awardAll` into the pure `advance` quest router.

## 2026-12-13 — Stage 3 Task 13: Quest router and derived objectives

- Added `src/game/advance.ts` with `advance` (only `TUTORIAL_DONE` and `LESSON_ANSWERED` in this task; every other event returns the same reference) and `objectiveFor` for all seven chapters. Correct lessons award `lesson.<id>`; the third also awards `item.seeds` and `badge.scholar`, unlocks the garden through the new monotonic `unlockZone` in `src/game/world.ts`, and moves the chapter to `garden`. `Objective` was added to `types.ts`, objective copy keys to `copy.vi.ts`, the objective pill now reads durable state, and the tutorial completion writes through `useGame.setSave`.
- Added `tests/unit/game/fuzz.ts`: deterministic `eventFuzz(n)` whose opening prefix covers every `GameEvent` variant and payload in quest order, then repeats type-valid events pseudo-randomly. The module is reusable unchanged by T16/T19/T27/T30.
- TDD: `tests/unit/game/advance.test.ts` failed first with `Cannot find module '../../../src/game/advance'` (0 tests collected); after implementation the focused suite passed 15/15. Adjacent advance/world/copy/shell/settings suites passed 103/103. `npm run typecheck` and `npm run lint` passed.
- Full suite with coverage: 420 tests in 30 files passed; gated `src/game` coverage 99.67% statements, 99.61% branches, 100% functions/lines. `advance.ts` is 96.29% statement and 95.23% branch covered; the only uncovered line is the unreachable runtime guard for a lesson id outside the closed `LessonId` union. No save schema, persistence, `initialSave`, or `invariants.ts` changes.
- Next: Task 13A, the practice shell and per-zone reset.

## 2026-12-13 — Stage 3 Task 13A: Practice shell and per-zone reset

- Added `src/game/practice.ts` with pure `createPractice` (deep clone plus School/Garden/Factory resets; Studio/Gallery clone-only), `activeSave`, `practiceHeader`, `isCompletedZone`, and `advancePractice` (stages the zone's natural chapter, restores the input `quest`/`world.unlockedZones`, and returns the input reference on a no-op).
- `src/game/session.ts` now owns `offerPractice`, `dismissPractice`, `enterPractice`, and `exitPractice`, clears every practice field on `resetWorld`, and exports `useActiveSave`, `applyActive`, and `applyActiveEvent`. The tutorial completion now dispatches through `applyActiveEvent` instead of committing `advance` directly.
- Migrated `StatsBar`, `InventoryStrip`, `BagPanel`, `MiniMap`, `InteractPrompt`, and `ObjectiveBar` to `useActiveSave`; settings, profile, providers, and the dev panel stay on the durable store.
- Added presentational `PracticeChoice` and wired it through `PanelHost`; completed zones now offer practice from `ZoneTrigger`, while normal entry and walk-in zones keep their existing behavior. Practice entry captures the pre-entry scene/pose and returns it on exit.
- Added `tests/fixtures/saves.ts` with the synthetic invariant-valid `completedSave()`: 18 stars, 3 green points, 5 badges, the exact 15-grant ledger, two paintings, and a certificate timestamp.
- TDD: `tests/unit/game/practice.test.ts` failed first with a missing `src/game/practice` module; after implementation 19/19 focused tests pass. Full suite with coverage: 440 tests in 31 files passed; gated coverage 99.08% statements, 97.94% branches, 100% functions/lines. Typecheck and lint passed. No `SaveState`, persistence, `initialSave`, `store.ts`, or `types.ts` changes.
- Plan checkboxes checked. Next: Task 14, the school panel and keyboard answer paths.

## 2026-12-13 — Stage 3 Task 14: School panel with keyboard answer paths

- Added `src/game/data/lessons.ts` with the three spec §9 lessons (`name.carrot`, `color.match`, `shape.carrot`), all player-facing labels resolved through new `copy.vi.ts` keys, and `src/game/lessons.ts` with pure `answer`, `isCorrectChoice`, `resolveDrop`, and the exported `DraftAnswer` shape. `answer` previews `advance` and reports `correct`/`retry`; it never commits and never mutates rewards itself.
- Added the school UI: `SchoolPanel` reads `useActiveSave()` and writes only through `applyActiveEvent`; the header is `practiceHeader(session)` in practice. `LessonCard` (four-choice English name plus an optional native speaker), `ColorMatch` (click item then target; `Enter` lifts, arrows change target, `Enter` drops, wrong drops retry), and `SilhouettePick` (three large labelled shape buttons). `PanelShell` traps focus and the panel-level `role="status" aria-live="polite"` announces feedback.
- A correct answer disables its controls, so the panel moves focus to the in-dialog status after the completed-lesson count grows; this keeps focus inside the trap instead of falling to the page behind the dialog.
- `PanelHost` now registers `school` in its panel map, reuses `isPanelZone` while keeping the explicit factory placeholder arm, and owns the practice exit: `exitPractice()`, restore the returned ground pose through `setPlayerPose`, then return focus to `#world-heading`. The panel's practice control is labelled `Thoát luyện tập`.
- Updated the shell school-trigger case to expect the real dialog (three cards, book stamp, trapped focus) while preserving trigger routing, fresh-input and unchanged-save/pose intent. Added a focused practice test for the `Luyện tập` header, the colour keyboard path, the in-dialog status focus, and pose restoration on exit.
- TDD: `tests/unit/game/lessons.test.ts` failed first with a missing `src/game/data/lessons` module, and the shell case failed against the old school fallback; after implementation the focused pair passed 46/46. Full suite: 451 tests in 32 files passed; gated coverage 99.1% statements, 97.97% branches, 100% functions/lines. Typecheck, lint and `git diff --check` passed.
- Real Chromium at 1280×720: opened the school through the actual world trigger, confirmed all three cards, 56 px targets, visible focus ring, trapped Tab cycling, live `Đúng rồi!` / `Em đã học xong ba bài!` feedback, and the native speaker button. Re-entered the completed school through the practice prompt: header reads `Luyện tập`, the clone shows `0/3`, and Escape exits to the world with the pre-entry marker position and `#world-heading` focus. Screenshots: `.playwright-mcp/task14-school-1280x720.png` and `.playwright-mcp/task14-school-practice-1280x720.png`.

## 2026-12-13 — Stage 3 Task 15: First-loop E2E, full journey to the garden

- Added `playwright.config.ts` with the two required projects (`chromium-hooks` on 4173, `production` on 4174), `timeout: 30_000`, and `use.reducedMotion: 'reduce'`. The only additions to the prescribed shape are `testDir: './tests/e2e'` (so Vitest files are not collected) and `--host 127.0.0.1` on each preview command: Vite preview otherwise bound only `localhost`, and Playwright's `127.0.0.1` health check timed out at 120 s.
- Added the read-only hooks: `src/app/testHooks.ts` (`installTestHooks(api)` no-ops unless `VITE_TEST_HOOKS === '1'`; freezes a non-configurable `window.__ECOCRAYON__`), `src/test-hooks.d.ts`, and App wiring behind a compile-time comparison. `cameraState` now carries a `yaw` snapshot written once per frame by `CameraRig`; no camera behavior changed.
- Added `tests/e2e/helpers/walk.ts` (`walkTo`, `waitForChapter`, `pressInteract`, `openPanel`), `tests/e2e/helpers/fixtures.ts` (`seedSave` with the exact `{ state, version: 1 }` envelope), and the clean-save `journey-school.spec.ts`: title → avatar `Bin` → tutorial → walk to the school door → E → all three lessons by keyboard → close → seeds `1` and the garden objective.
- TDD: first `npx playwright test --project=chromium-hooks …` failed with `Project(s) "chromium-hooks" not found` (no config/helpers). After implementation, the first green run reached `walkTo timed out … last position (0.00, 0.00)`: the Canvas mounts its input listeners after the DOM screens, so the first held key was lost and never replayed. `walkTo` now releases and replays held keys when it observes no movement; the mandated camera-relative steering math is unchanged.
- GREEN: `VITE_TEST_HOOKS=1 npm run build:e2e` then `npx playwright test --project=chromium-hooks tests/e2e/journey-school.spec.ts` → 1 passed. `NODE_OPTIONS=--no-experimental-webstorage npm test` → 452 passed in 32 files; `npm run typecheck`, `npm run lint`, and `git diff --check` passed.
- Production hook absence: `VITE_TEST_HOOKS= npm run build:prod` contains no `__ECOCRAYON__` string in `dist/assets`; a real Chromium load of the preview on 4174 reported `typeof window.__ECOCRAYON__ = undefined` with no page errors.
- Plan Steps 1–3 checked. Step 4's commit is this checkpoint; the `stage-3` tag is deliberately left to the controller after the stage gate and review.
- Cosmetic finding recorded as VD-15 in `docs/design/VISUAL-DEBT.md`: at 1280×720 the stacked cards exceed the dialog height, so the silhouette card and feedback/exit row require scrolling; the dialog scrolls and focus reaches every control. Owner Stage 9.
- No `SaveState`, persistence, `initialSave`, `store.ts`, `types.ts`, rewards or invariant changes. Next: Stage 3 exit gate and tag.

## 2026-12-13 — Stage 3 exit

- Final whole-stage review found one Important conformance gap: the spec §7.3 dev assertion after practice exit was missing. Fix `f13b109` adds the ephemeral `practiceBaseline`, asserts `assertPracticeUntouched` in `exitPractice` under `import.meta.env.DEV`, and adds a tamper regression. The same checkpoint shortened `lesson.color.help` to 12 words, recorded the missing school feedback effects as VD-16, corrected the factory-stage comment and the Task 15 next step, and added the Stage 3 execution notes (screens.tsx tutorial wiring, Playwright `--host`/timeout additions, walk-in practice exit owed to T16/T17) to the correction report.
- Scoped re-review of the fix wave: all findings addressed, no new Critical or Important breakage.
- Stage 3 gate on `f13b109`: `npm run verify` passed 453 tests in 32 files, 99.11% statements / 97.71% branches / 100% functions and lines, typecheck, lint and production build. `npx playwright test --project=chromium-hooks tests/e2e/journey-school.spec.ts` passed 1/1. `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Browser acceptance: a temporary two-viewport Playwright run (deleted before the final review) completed the clean journey at 1280×720 and 1920×1080 with zero console errors. At 1280 the school panel scrolls to the third card (VD-15); at 1920 all three cards and the close action are visible. Practice shows the `Luyện tập` header and `0/3` reset, and Escape returns to the world with `#world-heading` focused. Screenshots: `/tmp/opencode/stage3-shots/`.
- Stage 3 acceptance is met: full enter → learn → reward → return through the school, the garden unlock, and a working school practice shell. Tag `stage-3` on the verified checkpoint. The worktree remains isolated; nothing is merged or deleted.

## 2026-12-13 — Stage 4 Task 16 integration: 3D garden prompts and practice exit

- Extended `ZoneTrigger` as the village's single interact sensor: it publishes `session.nearbyGarden` from the active save at the bed `(18.3, -4.8)` and can `(13.6, -4.2)` with the existing 2.2 m / 90° cone, dispatches `PLANTED`/`WATERED`/`HARVESTED` only through `applyActiveEvent`, and still consumes unmatched edges every frame. Doors remain quest-only.
- Added `GardenPlot` over the existing decorative bed (four `growthStage` meshes, 0.6 s ref/delta pop, harvest arc, reduced-motion path), the three `prompt.garden.*` copy keys, and garden-first `InteractPrompt` precedence.
- Added the one-shot `teleportPlayer` / `consumePlayerTeleport` channel consumed by `Player`, the app-owned `exitPracticeToWorld` helper, `restoreScene` in `world.ts`, and the visible `Thoát luyện tập` HUD control for panel-free practice. Practice exit now moves the authoritative player, not just the pose snapshot.
- TDD red first: 17 focused failures (missing session field/action, `restoreScene`, teleport channel, HUD control). GREEN: 87 focused tests in 5 files; full coverage 485 tests in 34 files; `src/game` 99.28% statements / 97.92% branches / 100% functions and lines. Typecheck, lint, `npm run build` and `git diff --check` passed.
- No `SaveState`, rewards, copy meaning, collider, zone-anchor, camera, or lesson changes. Plan Task 16 checkboxes and Step 4 visual acceptance are left to the controller and Task 17 E2E; no stage tag.

## 2026-12-13 — Stage 4 Task 17: Garden E2E

- Added `gardenReadySave()` to `tests/fixtures/saves.ts` and a unit case asserting it passes `assertDurableInvariants` alongside the existing completed fixture check.
- Added `tests/e2e/garden.spec.ts`: a seeded garden-ready run plants, waters three times with per-count polling, and harvests to assert carrot `1`, green points `3`, stars `9`, the gardener badge, chapter `factory`, the factory unlock, and the matching HUD and persisted save. A second case enters garden practice from `completedSave()`, replays planting, exits through `Thoát luyện tập`, and asserts an unchanged durable snapshot and localStorage plus a return to the gate pose.
- RED first: the spec failed with `does not provide an export named 'gardenReadySave'`. A first green attempt timed out at `(11.25, -1.97)` because the direct spawn-to-bed line clips the gate post; the test now walks through the gate gap `(12, -3)` before approaching the bed. No product change.
- GREEN: garden spec 2/2; garden plus `journey-school` 3/3; focused `practice.test.ts` 22/22. `npm run typecheck`, `npm run lint`, and `git diff --check` passed. No stage tag.

## 2026-12-13 — Stage 4 Task 16/17 fix wave

- Rebuilt `gardenReadySave()` as `initialSave()` + `TUTORIAL_DONE` + three `LESSON_ANSWERED` events; the fixture test now pins chapter, inventory, lessons, 6 stars, 0 green points, scholar, garden unlock, and the exact grant ledger. `completedSave()` is unchanged.
- `GardenPlot` renders no growth on an unplanted bed, pops the mound on `planted` false → true using the existing 0.6 s ref/delta rule, and plays the harvest arc only for a planted ready bed that empties.
- Added `src/engine/village/gardenPoints.ts` and removed the duplicated bed/can coordinates from `ZoneTrigger`, `GardenPlot`, and `HeroBuilding`; `interactDistance` now rejects non-finite pose x/z/yaw.
- Garden minors: fourth-watering same-reference test; cast-free next-watering selection; clarified the harvested `carrots: 1` write. Stale advance test renamed for the remaining factory/painting branches.
- Garden E2E tightened: exact HUD stars, byte-identical raw localStorage after practice, pre-practice pose within 0.75 m, and an explicit `[data-zone="garden"]` practice prompt.
- GREEN: focused unit 119/119; typecheck, lint, `git diff --check` clean; `chromium-hooks` journey-school + garden 3/3. No tag; plan checkboxes untouched.

## 2026-12-13 — Stage 4 Garden: tasks, fix wave, and exit

- Task 16 game core `e5c2803` added `src/game/garden.ts` (`applyPlant`, `applyWater`, `applyHarvest`, `growthStage`, `gardenActionFor`), wired `PLANTED`/`WATERED`/`HARVESTED` through `advance` with a garden-chapter guard, and made harvest move `garden → factory` and unlock the factory. Focused TDD red first; 79 focused and 469 full tests passed at that checkpoint with `src/game` coverage 99.27% statements / 97.89% branches.
- Task 16 integration `ede882d` extended `ZoneTrigger` as the village’s single garden sensor (bed `(18.3, -4.8)`, can `(13.6, -4.2)`, shared engine points, active-save eligibility), added the presentational `GardenPlot` with four stages/pop/harvest arc, the three `prompt.garden.*` copy keys, and garden-first prompt precedence. It also added the `teleportPlayer` channel, pure `restoreScene`, app-owned `exitPracticeToWorld`, and the visible `Thoát luyện tập` HUD control for panel-free practice, resolving the Stage 3 walk-in practice soft-lock.
- Task 16A `ef08f16` fixed the deferred ColorMatch defect: a bare lift no longer preselects the correct orange target; arrows select a target, a bare drop is a no-op, wrong drops retry, and click-first retains the chosen target. The clean journey and practice UI paths now choose the target deliberately.
- Task 17 `d959b7f` added the event-built `gardenReadySave()`, `tests/e2e/garden.spec.ts` (seeded plant → three polled waterings → harvest → HUD/persisted rewards/objective/factory unlock, plus garden practice exit with a byte-identical durable save and restored gate pose), and the invariant fixture gate.
- Fix wave `217280c` resolved the Task 17 Important finding (fixture now replays `initialSave()` + `TUTORIAL_DONE` + three lesson answers), removed the empty-bed mound and added the planting pop, centralized the garden points/range/cone, added the finite-yaw guard, and strengthened the E2E assertions. Round 2 `ab4e05b` scoped the practice prompt assertion to the real `div[data-zone="garden"]`, added the non-null raw-save gate, and made `walkTo` settle on a stable pose. `a18c23a` added `walkToPrompt` (the final steering quadrant could leave a nearby target outside the 90° cone) and pinned Playwright to one worker because parallel headless WebGL pages contend.
- Unit/integration evidence: final `npm run verify` on the checkpoint passed 491 tests in 34 files, typecheck, lint, coverage 99.19% statements / 98.22% branches / 100% functions and lines, and the production build. Gated `src/game` coverage remained ≥ 90%.
- Browser evidence: `npx playwright test --project=chromium-hooks` passed 3/3 (garden plant/water/harvest, garden practice exit, clean school journey). A temporary two-viewport acceptance run (deleted before the checkpoint) captured empty/mound/sprout/leafy/ready/harvested and practice/restored views at 1280×720 and 1920×1080 in `/tmp/opencode/stage4-shots/` with zero console errors. `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Visual debt: VD-17 (garden plot/growth placeholders) and VD-18 (close practice camera at the gate) were registered in `docs/design/VISUAL-DEBT.md`; no polish work was done.
- No `SaveState`, persistence, collider, zone-anchor, camera, reward, lesson-content, or copy-meaning changes. The worktree remains isolated; nothing is merged or deleted. Tag `stage-4` after the final gate.

## 2026-12-13 — Stage 4 final gate rework: point-blank garden interaction

- The first final-head gate run passed `verify` (491 tests) and the asset audit but failed garden E2E once: the avatar stopped 0.07 m from the watering can facing away, and the 90° cone suppressed the prompt (`gardenAction null`). This is a real point-blank usability defect, not a state bug: the bed/can are not colliders, so the avatar can stand on them, and the direction to a point under the avatar is unstable.
- Fix: garden interaction ignores facing within `0.6 m`; zone doors keep the strict 2.2 m / 90° cone. Added two ZoneTrigger regressions (point-blank facing-away offers the action; 1.0 m facing-away still rejects) and read-only `playerYaw`/`gardenAction` E2E diagnostics. The correction report §7e records the ruling.
- Verification: focused ZoneTrigger 24/24; garden E2E 10/10 repeats; typecheck and lint pass. The final Stage 4 gate is rerun on the resulting checkpoint before tagging.

## 2026-12-13 — Stage 4 exit

- Final scoped re-review of the point-blank fix passed with no Critical or Important findings. The spec §6 Interaction text now records the 0.6 m garden-point exemption (zone doors unchanged), and the constant/comments live in `gardenPoints.ts`.
- Stage 4 gate on `f9aca15`: `NODE_OPTIONS=--no-experimental-webstorage npm run verify` exited 0 with 493 tests in 34 files, typecheck, lint, coverage 99.19% statements / 98.22% branches / 100% functions and lines, and the production build. `npx playwright test --project=chromium-hooks` exited 0 with 3/3 (garden flow, garden practice exit, clean school journey). `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Two-viewport visual acceptance evidence is in `/tmp/opencode/stage4-shots/` at 1280×720 and 1920×1080 with zero console errors. VD-17/VD-18 record the accepted placeholder and close practice camera.
- Stage 4 acceptance is met: garden plant → three waterings → harvest, carrot in the inventory, factory progression, idempotent practice replay, and a visible scene-aware practice exit. Tag `stage-4` on the verified checkpoint. The worktree remains isolated; nothing is merged or deleted.

## 2026-12-13 — Stage 5 Task 18: Factory room shell

- Added canonical `FACTORY_BOUNDS` (14 × 10, x ∈ [−7, 7], z ∈ [−5, 5]), `FACTORY_SPAWN` (`{ x: 0, z: 4.4, yaw: π }`), the door point and eight ordered station points in `src/game/factory.ts`. `src/engine/factory/roomColliders.ts` derives the station `FACTORY_COLLIDERS`, wall/stand camera blockers and re-exports the game constants.
- Added the placeholder `FactoryRoom` (floor, four walls, door, eight stands), `FactoryTrigger` (door/station proximity, quest exit through the guarded store `exitZone`, practice exit through `exitPracticeToWorld`), and the guarded `enterFactoryFromVillage` helper. The village trigger now enters the scene instead of opening the factory placeholder panel; `PanelHost` routes a completed factory's normal choice the same way.
- The active scene is the practice clone's scene before the durable scene. `World` keeps both scenes mounted (factory lazy, hidden after exit), `Player` switches colliders/bounds and restores each scene's saved pose, `CameraRig` swaps blocker sets and refreshes their matrices, and the HUD switches the location label and hides the minimap in the factory. Hidden sensors guard before consuming input.
- Practice: `createPractice(durable, 'factory')` stages the clone at the factory scene/spawn without touching durable; `exitPracticeToWorld` moved to `src/lib/practiceExit.ts` so the factory door and HUD share one exit path.
- TDD red: the first focused run failed on the missing factory/collider modules, the clone still reporting `village`, missing `activeSceneId`/store `exitZone`, and the factory sensor/player imports. A base-commit worktree run failed the updated shell/ZoneTrigger factory cases (`expected 'village' to be 'factory'`) and the missing HUD copy/session bridge. Green: 515 unit tests in 37 files, typecheck, lint, coverage 99.06% statements / 97.82% branches / 100% functions and lines, and production build.
- Real Chromium at 1280×720 and 1920×1080: seeded a valid village save at the factory door, pressed E to enter (`Xưởng bút màu`, minimap hidden), walked the station line, turned back and exited to `Quảng trường`; zero console errors. Screenshots: `/tmp/opencode/task18-{entry,walk,exit}-{1280x720,1920x1080}.png`. The close third-person arm at the doorway is recorded as VD-19; no polish work.
- Next: commit the checkpoint, then controller review before Task 19.

## 2026-12-13 — Stage 5 Task 19: Factory station framework

- Added `src/game/data/factoryProcess.ts` derived from the normative
  `FACTORY_STEP_ORDER`, with station/action/education copy keys; pure
  `nextStep`/`applyFactoryStep`/`factoryStepStatus` in `src/game/factory.ts`;
  the chapter-guarded `FACTORY_STEP` branch in `advance`; `Station`/`FactoryRoom`
  labels and status colours; the accessible `ProgressDots`/`FactoryProgress`
  HUD; truthful station prompts; and the `FactoryTrigger` practice-clone edge
  fix. Removed the dead `PanelId 'factory'`.
- TDD red: missing process/HUD modules, generic station prompt, clone change
  clearing `nearbyFactory`, and practice end leaving it set. Green: focused
  63/63; full `npm run verify` 528 tests in 39 files, typecheck, lint, coverage
  99.09% statements / 97.9% branches / 100% functions and lines, production
  build.
- Visual: temporary Playwright factory run at 1280×720 and 1920×1080 showed
  eight dots with one current, one glowing stand, and the locked prompt.
  The leftmost label clips at the initial 1280 spawn framing; recorded as VD-20.
- Next: controller review, then Task 20.

## 2026-12-13 — Stage 5 Task 19 review fixes

- Station `Html` labels now mount only while the active scene is `factory`, so
  the hidden factory room leaves no projected DOM over the village. Added a
  `FactoryRoom` regression that mounts the labels in the factory scene, returns
  the saved scene to the village while the room stays mounted, and asserts zero
  `.factory-station-label` nodes.
- Every non-current station (done or upcoming) now uses the exact spec copy
  `Chưa tới bước này`; the current station prompt shows only `Đang làm` with no
  action hint or E keycap. Removed the unapproved `Đã xong` and unused
  `Chưa tới` copy keys. Progress dots now use station-name text alternatives,
  plus the current/locked labels for state. A done-station test pins the locked
  label and the current-sector test pins `Đang làm`.
- Reordered the `FactoryTrigger` regression to queue the E edge before the
  practice-clone identity replacement; it now proves the prompt and queued edge
  both survive. A temporary revert of the clone comparison reproduced the
  expected failure (`expected null to be 'receive'`), then was restored.
- Station status text now uses `--notebook-ink` instead of the low-contrast
  `--notebook-sign`.
- Verification: focused factory/HUD/shell/advance suites 83/83; full
  `NODE_OPTIONS=--no-experimental-webstorage npm run verify` passed 530 tests in
  40 files, typecheck, lint, coverage 99.09% statements / 97.9% branches /
  100% functions and lines, and the production build.
- Browser recheck: a temporary Playwright run (deleted before commit) visited
  the factory and exited through the door at 1280×720 and 1920×1080. Labels were
  present in the factory and absent over the village at both sizes; screenshots
  are `/tmp/opencode/task19-fix-{factory,village}-{1280,1920}.png`.
- Visual debt VD-20 records the clipped leftmost station label. Next: controller
  review, then Task 20 (receive/wash).

## 2026-12-13 — Stage 5 Task 20 (F3): receive and wash

- `applyFactoryStep` now owns the one-time receive consumption: only the next
  prefix step is accepted, `receive` requires `carrots === 1` and clears it in
  the same transition, duplicates/skips/no-carrot presses return the same
  reference, and `wash` changes no inventory. The interim INV4 guard in
  `advance`'s factory branch is deleted.
- Added the shared rollout gate `FACTORY_INTERACTIVE_STEPS` /
  `isFactoryStepInteractive` (receive, wash). `FactoryTrigger` dispatches
  `FACTORY_STEP` only for the current, wired station and only with the active
  factory scene, closed panel, running loop and a consumed interact edge. The
  HUD offers E + station name + `factory.action.*` copy only for a current wired
  station; a current unwired station keeps `Đang làm` and non-current stays
  exactly `Chưa tới bước này`.
- Added `MachineFx` placeholders: the receive carrot drops onto the tray once
  and stays there; the wash spray plays once. Both use refs, `useFrame` delta
  and reduced-motion no-travel.
- TDD red/green recorded: missing consumption produced `1` instead of `0`,
  the guard refused the step (`[]`), the gate exports were absent, the trigger
  did not advance, and the HUD had no keycap/action. Focused suites and the full
  suite now pass.
- Verification: full `NODE_OPTIONS=--no-experimental-webstorage npm test` 551
  tests in 42 files; typecheck; lint; coverage 99.09% statements / 97.91%
  branches / 100% functions and lines; production build.
- Visual: temporary Playwright segment (deleted before commit) seeded the real
  factory-ready replay at 1280×720 and 1920×1080. Wash showed the locked copy
  before receive; after E the carrot rested on the receive tray, the inventory
  carrot went to 0, wash became current and completed (spray orb visible), and
  the progress advanced 0/8 → 1/8 → 2/8. Screenshots are
  `/tmp/opencode/task20-{locked,receive-prompt,received,washed}-{1280,1920}.png`.
- Next: controller review, then Task 21 (cut and dry).

## 2026-12-13 — Stage 5 Task 21 (F4): cut and dry

- Added the pure `src/game/dryBar.ts` state machine: idle → running on the first
  press, 2 s completion, 0.05 s per-frame clamp, same-reference ignores for a
  repeat press and for idle/complete ticks. `FACTORY_INTERACTIVE_STEPS` now
  covers `receive`, `wash`, `cut`, `dry` and is runtime-frozen.
- `FactoryTrigger` owns the dry timer ref. E starts an idle bar but never
  completes dry directly; frames advance it and only completion dispatches
  `FACTORY_STEP: dry` once. Panel, frameloop, scene, blur, practice and
  station-leave transitions reset the timer. A discrete `factoryDryRunning`
  session flag drives the HUD status without per-frame writes.
- `DryBar` renders the fill from the timer ref with refs + `useFrame`; `MachineFx`
  shows four carrot slices after cut with an explicit nullable elapsed value.
  The HUD keeps E + action when idle and shows running copy without a keycap
  while the bar fills.
- TDD red/green recorded: missing `dryBar` module, the four-step gate mismatch,
  and the pre-timer trigger auto-completing dry. Focused and full suites pass.
- Verification: 584 tests in 44 files; typecheck; lint; coverage 99.12%
  statements / 97.74% branches / 100% functions and lines; production build.
- Visual: temporary Playwright segment (deleted before commit) seeded cut-current
  at 1280×720 and 1920×1080. Slices were visible, the bar grew between early and
  later screenshots, E mashing stayed on 3/8, and completion advanced to 4/8.
  Screenshots are `/tmp/opencode/task21-{1280x720,1920x1080}-{cut-slices,dry-bar-early,dry-bar,dry-done}.png`.
- Next: controller review, then Task 22 (grind and wax mix).

## 2026-12-13 — Stage 5 Task 22 (F5): grind/filter and wax mix

- Added the pure `canStartStation(step, { colour })`: only `mix` requires a
  non-null colour; every other step starts unconditionally. `FACTORY_COLOURS`
  now holds the three transient pots (orange `#F58220`, red, green) with
  Vietnamese copy keys. `FACTORY_INTERACTIVE_STEPS` is exactly the first six
  stations and stays runtime-frozen.
- Added ephemeral `factoryColour` plus a change-only `setFactoryColour` to the
  non-persisted session store. It is cleared on practice enter/exit,
  `resetWorld`, scene changes, unmount, and whenever `mix` stops being current.
  Grind completes on E; mix consumes an E press as a no-op until a colour is
  chosen, then dispatches `FACTORY_STEP` through `applyActiveEvent`.
- Digit/numpad 1–3 select a pot only in the active factory scene, with no panel
  or frozen loop, while `mix` is current and the player is at the mix station;
  auto-repeat, modifier, and focused-input keys are ignored through the existing
  `shouldHandleGameKey` conventions.
- HUD: current grind shows E + action; current mix without a colour shows the
  choose-colour prompt with `1/2/3` and no E; mix with a colour shows E +
  station/action; current pour/pack stays status-only and every non-current
  station keeps the exact locked copy.
- `MachineFx`/`Station`/`FactoryRoom`: grind powder filters down once; mix shows
  three pots with the selected pot highlighted and a colour-tinted swirling vat.
  The room owns the single session-colour subscription and passes it down; all
  motion is ref-only, delta-clamped, and reduced-motion safe. No save field,
  chapter move, reward, camera, or collision change.
- TDD red: game test first failed with `canStartStation is not a function`,
  missing `FACTORY_COLOURS`, and a four-step gate; engine/HUD red added 13
  failures (`factoryColour` undefined, mix advancing without a colour, grind
  still status-only). Focused green after implementation; updated the previous
  gate/HUD/shell expectations to the first six stations.
- Verification: full `NODE_OPTIONS=--no-experimental-webstorage npm test` 606
  tests in 45 files; typecheck; lint; coverage 99.12% statements / 97.76%
  branches / 100% functions and lines; production build.
- Visual: temporary Playwright segment (deleted before commit) seeded
  grind-current and mix-current saves at 1280×720 and 1920×1080. Powder filtered
  after grind E and progress moved to 5/8; mix showed three unselected pots and
  the choose prompt; `1` highlighted the orange pot and tinted the swirling vat;
  reload returned to the choose prompt at 5/8; selecting red and pressing E
  advanced to 6/8. Screenshots are
  `/tmp/opencode/task22-{1280,1920}-{grind-prompt,grind-powder,mix-choose,mix-selected,mix-reload-choose,mix-complete}.png`.
- Next: controller review, then Task 23 (pour/cool and pack).

## 2026-12-13 — Stage 5 Task 23 (F6): pour/cool and pack

- Extended the frozen `FACTORY_INTERACTIVE_STEPS` to all eight stations in
  prefix order; no station is status-only while current.
- `applyFactoryStep(state, 'pack')` is the single hand-off owner: it accepts only
  as the next step, appends `pack`, calls
  `awardAll(['item.crayonbox', 'badge.maker'])` once, then explicitly writes
  `crayonBoxes = 1` so a practice replay whose ledger already holds the grant
  still shows the box. Replays and invalid steps return the same reference.
- `advance`'s factory branch now unlocks the studio and moves `quest.chapter` to
  `studio` exactly once after a successful pack. Pour and earlier steps stay in
  the factory; pack outside the factory chapter is a no-op. Practice restores
  the clone's quest and unlocks, so the durable hand-off stays frozen.
- Pour completes on one E press; the 1.5 s fill is `MachineFx` presentation only
  with no save field, timer, or gate. Pack closes the box lid in the same
  ref-only, delta-clamped, reduced-motion-safe path.
- HUD uses `canStartStation` for the E branch instead of duplicating the
  mix-colour check. After pack the objective derives to `objective.studio`, the
  inventory strip reads box 1, and the bag lists `badge.maker`. Non-current
  stations keep exactly `Chưa tới bước này`.
- TDD red: `factoryPack` failed on the missing pack grant, the silent chapter
  move, and the six-step gate; engine/HUD red added 16 failures across
  FactoryTrigger, InteractPrompt, shell, dry/mix/early gate expectations, and
  the practice full replay. Focused green after implementation.
- Verification: `NODE_OPTIONS=--no-experimental-webstorage npm run verify` —
  619 tests in 46 files; typecheck; lint; coverage 99.13% statements / 97.79%
  branches / 100% functions and lines; production build.
- Visual: seeded a valid mix-complete save at 1280×720. Pour E advanced 6/8→7/8
  and the mould filled; a re-seeded pack-current segment at the pack station
  showed E + pack copy, then E advanced 7/8→8/8, stars 9→13, box 0→1, level
  2→3, and the objective changed to `Vẽ bức tranh của em`; the bag showed
  `Thợ làm màu`. Screenshots are
  `/tmp/opencode/task23-shots/task23-1280x720-{pour-before,pour-after,pack-before,pack-after,pack-bag}.png`
  and the 1920×1080 `task23-1920x1080-pack-after.png`.
  The authored box-to-HUD arc remains Stage 9 visual debt (VD-23).
- Next: controller review, then Task 24 (factory polish, process copy, framing).

## 2026-12-13 — Stage 5 Task 24 (F7): factory process copy and functional polish

- Added `tests/unit/game/factoryCopy.test.ts`. It pins the eight station ids to
  the normative order, requires every `stationKey`/`actionKey`/`educationKey`
  to resolve in `COPY`, caps each educational line at 16 words, rejects extra
  inline text fields on a step, and proves the interactive gate is the same
  frozen `FACTORY_STEP_ORDER` array rather than a second list.
- `FactoryProgress` now renders the current station's education line in a
  dedicated `.hud-factory-education` paragraph with `aria-live="polite"`; the
  line follows the prefix and disappears once all eight steps are complete.
  The existing eight dots, count, and locked-copy prompts are unchanged.
- Accepted station presses now play the existing `playSfx('click', settings)`
  from `FactoryTrigger`: generic stations after the current/interactive/colour
  gates, and the dry station once when its bar starts. Locked future stations,
  spent stations, mix without a colour, repeated dry presses, panels, and
  practice boundaries stay silent. No new audio asset or library.
- Task 23 cleanups: `FACTORY_INTERACTIVE_STEPS` is now
  `Object.freeze(FACTORY_STEP_ORDER)` (single source, still runtime-frozen),
  and the unreachable current-but-not-actionable HUD branch was removed. The
  shared actionable gate plus `canStartStation` still covers mix-without-colour.
  Non-current stations keep exactly `Chưa tới bước này`.
- Scope ruling: particle systems and per-station camera framing are deferred to
  Stage 8/9 and registered as VD-24. VD-21/22/23 remain intact.
- TDD red: `factoryCopy` failed on gate identity, `factoryProgress` on the
  missing education line, and `FactoryTrigger` on the missing accepted-press
  SFX (4 failures across 3 files). Focused green: 4 files / 56 tests. Full suite:
  627 tests in 47 files.
- Verification: `npm run typecheck`, `npm run lint`, and `npm run build` passed;
  `npm run verify` rerun before commit. Real Chromium `chromium-hooks` run of a
  temporary two-viewport factory journey passed 2/2 (17.0 s at 1280×720, 25.4 s
  at 1920×1080): all eight stations advanced, dots reached 8/8, the studio
  chapter/zone unlocked, the box read 1, the objective changed to the studio,
  and the run asserted zero console errors. Screenshots:
  `/tmp/opencode/task24-shots/task24-{1280,1920}-{cut-education,after-pack}.png`.
  The temporary spec was deleted before the checkpoint.
- Next: controller review, then Task 25 (factory E2E and performance sample).

## 2026-12-13 — Stage 5 Task 25 (F8): factory E2E and performance sample

- Added `tests/e2e/factory.spec.ts` with four closed-loop segment cases: the
  full eight-station quest hand-off through the real village door and factory
  scene (receive → wash → cut → real 2 s dry → grind → colour key + mix → pour
  → pack, ending at 13 stars, box 1, maker, chapter studio, studio unlocked,
  HUD and persisted save), invalid/wrong/repeated/incomplete inputs (locked
  wash/pack, double receive consumes the carrot once, pack before the prefix,
  E-mashing during the dry bar, mix without a colour), a reload that retains
  the persisted factory scene/prefix at the saved spawn, and a factory practice
  replay through all eight stations that exits via `Thoát luyện tập` with the
  durable snapshot/raw bytes and pre-entry pose unchanged and no second grant.
- `tests/e2e/helpers/fixtures.ts` now seeds only when `ecocrayon-save` is
  absent. The init script runs again on reload; without the guard the reload
  case measured the fixture instead of the app-persisted prefix. An isolated
  Playwright probe confirmed the overwrite before the change.
- Added a staged factory walk (plaza → factory anchor `(14, 9.5)` → door) after
  the first run timed out at `(7.05, 7.06)` against a village tree; no product
  change. Station walks stage south at `z = -1.2` and face the solid stand from
  `z = -2.45`, so the approach never relies on the 0.9 m `walkTo` tolerance.
- Added `scripts/perf-sample.mjs`: self-contained Node ESM using Playwright
  Chromium, `PERF_URL` (default `http://127.0.0.1:4173`), `PERF_SECONDS`
  (default 10), `PERF_OUT` (default `perf-report.json`), and optional
  `PERF_SAVE` for restoring an exported factory-scene save in the sampler's
  fresh profile. It reports rAF average/median/p95 frame time and FPS, resumes
  only through the title's Continue control, and never fakes gameplay.
  Connection failure prints guidance, writes an `error` report, and exits 0;
  slow frames also exit 0. `/perf-report.json` is ignored.
- Unit fixture gate extended in `tests/unit/game/practice.test.ts`:
  `factoryReadySave()` pins chapter factory, carrot 1, 9 stars, 3 green points,
  scholar+gardener, the 10-grant ledger, and the exact unlock list;
  `packedFactorySave()` pins chapter studio, box 1, 13 stars, maker, the 12-grant
  ledger, all eight steps, and studio unlocked. Both pass
  `assertDurableInvariants`.
- TDD/red evidence: the first factory spec run failed 4/4 at the plaza tree
  (`walkTo (14, 12)`, last `(7.05, 7.06)`); after the staged route it passed
  3/4 and the reload case failed on the pre-first-frame pose (`4.4` from spawn),
  fixed with a polled pose assertion. The reload save-overwrite red was
  isolated with a Playwright init-script probe before the `seedSave` guard.
- GREEN: `npx playwright test --project=chromium-hooks tests/e2e/factory.spec.ts`
  4/4 (27.4 s, 31.6 s, 27.7 s, 26.5 s); whole `--project=chromium-hooks` 7/7
  (factory 4 + garden 2 + clean school 1, 2.4 min). `NODE_OPTIONS=
  --no-experimental-webstorage npm run verify` exited 0: 629 tests in 47 files,
  typecheck, lint, coverage 99.13% statements / 97.79% branches / 100%
  functions and lines, production build.
- Perf sample against the running hooks preview on `127.0.0.1:4173` with
  `PERF_SAVE` staged by the real `factoryReadySave()` + `enterZone`: 322 frames
  in 10 s, average 32.17 fps, median 30.03 fps, p95 20 fps (p95 frame 50 ms),
  5 frames over 50 ms, heading `Xưởng bút màu`. Unreachable `127.0.0.1:4999`
  exited 0 and wrote the expected `error` report.
- No product code, rewards, save schema, copy, collision, or camera changes.
  Plan Steps 1–3 checked; Step 4's commit is this checkpoint, and the `stage-5`
  tag is left to the controller after the stage gate and review.
- Next: controller Stage 5 gate, whole-stage review, and `stage-5` tag.

## 2026-12-13 — Stage 5 gate and final review prep

- Stage 5 implementation is complete across Tasks 18–25: walkable factory shell with scene switching and spawn/position restore; eight-station prefix framework; receive/wash/cut/dry/grind/mix/pour/pack; transient station-6 colour; one-time pack hand-off and studio unlock; factory practice on an isolated clone; copy audit, education line and accepted-press SFX; committed factory and practice E2E plus the perf sampler.
- Stage gate on `6c0cff3`: `NODE_OPTIONS=--no-experimental-webstorage npm run verify` exited 0 with 629 tests in 47 files, typecheck, lint, coverage 99.13% statements / 97.79% branches / 100% functions and lines, and the production build. `npx playwright test --project=chromium-hooks` exited 0 with 7/7: factory full run, invalid/repeated/incomplete inputs, reload recovery, factory practice isolation, garden planting/harvest, garden practice exit, and the clean school journey. `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Two-viewport acceptance from the task runs: factory entry/walk/exit, eight dots, receive/wash/cut/dry bar/mix choice/pour/pack, practice replay/exit, and the education line were checked at 1280×720 and 1920×1080. Screenshots are in `/tmp/opencode/task18-*`, `task19-*`, `task20-*`, `task21-*`, `task22-*`, `task23-shots/`, `task24-shots/`. The perf sample reports headless software-GL numbers only (average 32.17 fps, median 30.03 fps, p95 20 fps); these are not Stage 10 reference-machine claims.
- Visual debt: VD-19 through VD-24 record the doorway close camera, station framing/occlusion, the box-to-HUD arc, the dry-bar composition, and the deferred particles/per-station framing. No visual polish was started.
- Next: independent whole-stage review, any required fix wave, then the `stage-5` tag on the final verified checkpoint. Nothing is merged or deleted.

## 2026-12-13 — Stage 5 final review, fix wave, and exit

- Final whole-stage review on `ee111c7..29f8b71` found no Critical or Important findings and marked Stage 5 ready for the tag. Minor findings were handled in one scoped fix wave (`03cc6d4`): the binding spec now records that particles/per-station framing are deferred to Stage 8/9 (VD-24); the four local factory-ready test builders now use the shared event-replay fixtures; the post-colour mix action reads `Trộn đều hỗn hợp`; `nearestFactoryInteraction` has range/cone/nearest/non-finite tests; Shift+digit and composition are rejected for pot selection; the station colour uses `palette.ink`; the red pot is registered as VD-25; the progress section and inner list have distinct accessible names while keeping one live region; and the perf sampler selects the title control by role/name.
- Scoped re-review `29f8b71..03cc6d4`: all eight findings addressed, no new Critical/Important breakage.
- Final Stage 5 gate on `03cc6d4`: `NODE_OPTIONS=--no-experimental-webstorage npm run verify` exited 0 with 635 tests in 47 files, typecheck, lint, coverage 99.31% statements / 98.01% branches / 100% functions and lines, and the production build. `npx playwright test --project=chromium-hooks` exited 0 with 7/7 (factory full run, invalid/repeated/incomplete inputs, reload recovery, factory practice isolation, garden planting/harvest, garden practice exit, clean school journey). `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Two-viewport evidence remains the Task 18–24 runs at 1280×720 and 1920×1080; no new visual polish was added. The perf sample remains a headless software-GL report, not a Stage 10 release-target claim.
- Stage 5 acceptance is met: the factory room, eight-station process, one-time carrot/box/badge grants, transient colour, studio unlock, reload recovery, and scene-aware practice isolation all pass their unit, engine, HUD, and committed E2E evidence. Tag `stage-5` on this final verified documentation checkpoint. The worktree remains isolated; nothing is merged or deleted.

## 2026-12-13 — Stage 6 Studio implementation (Tasks 26–28)

- Recovered the verified `stage-5` checkpoint (`8db8f02`) into the isolated `ecocrayon-stage-6` worktree. All earlier worktrees, branches, and tags were left intact. Baseline before edits: 635 tests green with `NODE_OPTIONS=--no-experimental-webstorage`.
- Task 26 (`a4eb143`): added the DOM-free sketch model in `src/ui/zones/studio/strokes.ts` with live/completed stroke lifecycle, one snapshot per completed stroke, 20-snapshot undo cap plus a pre-cap base snapshot, clamped points, clear/undo/empty/revision helpers, `mapPointer`, keyboard cursor/stamp, and a minimal `Ctx2D` render path. Tests cover the plan cases plus pointer scaling/clamping, empty/clear/revision, cap-exhaustion undo, and dot rendering.
- Task 27 (`fd0231d`): added `src/game/paintings.ts` (WebP q0.8 with one lower-quality retry, 400,000-byte guard, strict WebP prefix, id→dataURL map under `ecocrayon-paintings-v1`, prune/read tolerance, metadata-only 2-cap reducer). `advance(PAINTING_SAVED)` rejects pre-studio chapters, applies metadata, awards `badge.artist` once, unlocks the gallery, and moves studio→gallery; duplicate ids are inert and gallery/complete saves keep their chapter. Added `StudioPanel`, `StudioCanvas` (900×600 logical, DPR-aware display, 900×600 offscreen export, paper background, pointer mapping, arrow cursor + Space stamp), `Toolbar` (eight swatches, 6/14/26 brushes, eraser, clear, undo, save), eight palette data entries, studio copy, and the minimal panel CSS. Save is disabled when empty/unchanged or in practice (exact `Luyện tập — không lưu`); storage failure keeps the sketch, writes no metadata, and shows the exact `Không lưu được tranh, thử lại nhé!`. `PanelHost` registers studio and shares one practice-aware close path with school. No image payload enters `SaveState`; reset continues to clear the companion key through `clearStoredPaintings()`.
- Task 28 (`0db2b01`): added `tests/e2e/studio.spec.ts` with seven committed cases: mouse draw→save→gallery, keyboard-only drawing, colour/brush/eraser/undo/clear tools, practice byte-identity + disabled save, reload recovery, companion-key quota failure with no partial progression, and 1920×1080 pointer drawing. Added `studioReadySave()` as the event-replayed `packedFactorySave()` alias. The studio route stages plaza-north → anchor `(−14, 9.5)` → door `(−14, 12)` to avoid a deterministic tree; no fixed gameplay waits were added.
- Stage 6 gate: `NODE_OPTIONS=--no-experimental-webstorage npm run verify` exited 0 with 678 tests in 51 files, typecheck, lint, coverage 99.23% statements / 97.78% branches / 100% functions and 100% lines, and the production build. `npx playwright test --project=chromium-hooks` exited 0 with 14/14 in 3.3 min (factory 4, garden 2, school 1, studio 7). `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Two-viewport visual acceptance used a temporary uncommitted spec (deleted before the checkpoint) seeded with `studioReadySave()` at 1280×720 and 1920×1080: empty canvas, sun/carrot/leaf strokes with large/small brushes, eraser, and the saved state. Screenshots: `/tmp/opencode/stage6-shots/studio-{1280x720,1920x1080}-{empty,drawn,saved}.png`. Drawing, erasing, cursor, save status and the 13→16 star update were visible at both sizes.
- Visual debt: VD-26 (studio panel/canvas placeholder chrome), VD-27 (derived studio palette shades), VD-28 (irreversible Clear), and VD-29 (panel height/scroll at 720p and 1080p) are recorded for Stage 9. No visual polish was started.
- Rulings: `PAINTING_SAVED` owns the gallery unlock/chapter move even though the Task 27 summary line omitted it (required by Task 28 and spec §5/§9); reset keeps the existing `clearStoredPaintings()` rather than a redundant `prunePaintings([])`; the initial revision-only save gate was replaced after final review by a content signature plus visible-ink/raster validation; the E2E scope adds reload, storage-failure, tools and 1920×1080 coverage on top of the plan's three named specs.
- Next: independent whole-stage review, any required fix wave, then update the final documentation checkpoint and create `stage-6` only after the stage gate and review are green. Nothing is merged or deleted.

## 2026-12-13 — Stage 6 final review, fix wave, and exit

- Whole-stage review on `8db8f02..317d485` found no Critical issues and two Important save-gating defects: (1) revision-only change detection allowed save → extra stroke → undo → save to create content-identical metadata and evict an older painting; (2) stroke-count emptiness allowed eraser-only or fully erased blank canvases to save and advance the quest. Architecture, reward ownership, separate storage, practice isolation, and Stage 7 hand-off readiness were approved.
- One fix wave (`e2299cc`) closed both: `sketchSignature` now compares saved content rather than revision; `hasVisibleInk` disables Save for eraser-only marks; the exported raster is checked with `isBlankImageData` before metadata, image write, prune, or event dispatch; and regressions cover the duplicate sequence, eraser-only blank, fully covered eraser, and all-paper raster. Scoped re-review `317d485..e2299cc` marked both findings addressed with no new Critical/Important breakage.
- Final Stage 6 gate on `e2299cc`: `NODE_OPTIONS=--no-experimental-webstorage npm run verify` exited 0 with 688 tests in 51 files, typecheck, lint, coverage 99.23% statements / 97.78% branches / 100% functions and 100% lines, and the production build. `npx playwright test --project=chromium-hooks` exited 0 with 16/16 in 3.7 min (factory 4, garden 2, school 1, studio 9). `npm run audit:assets` reported 0 errors; `git diff --check` was clean.
- Two-viewport evidence remains `/tmp/opencode/stage6-shots/studio-{1280x720,1920x1080}-{empty,drawn,saved}.png`; the save-gating fix did not change presentation. VD-26 through VD-29 remain Stage 9 debt; no visual polish was started.
- Stage 6 acceptance is met: drawing, palette/brush/eraser/clear/undo, keyboard stamping, separated WebP storage, 2-painting cap/prune, content/blank/duplicate rejection, storage-failure handling, reload recovery, practice byte-isolation, artist award, gallery unlock, and studio→gallery progression all pass unit, component, and committed browser evidence. Tag `stage-6` on this final verified documentation checkpoint. The worktree remains isolated; nothing is merged or deleted.

## 2026-12-13/14 — Stage 7 Gallery, certificate, and practice replay audit (Tasks 29–30)

- Recovered the verified `stage-6` checkpoint (`d959478`) into the isolated
  `ecocrayon-stage-7` worktree. All earlier worktrees, branches, and tags were
  left intact. Baseline before edits: 701 unit/component tests green.
- Task 29 (`1ad3e60`, fix `5586233`): rebuilt `completedSave()` as the real
  event replay through studio (gallery chapter, 16 stars, 4 badges, two
  metadata-only paintings, no certificate) and added
  `tests/unit/game/practiceReplay.test.ts` covering school, garden, factory,
  studio, and gallery replays; durable state and raw save stay byte-identical;
  exit restores the pre-entry pose; quest/unlocks stay frozen; the durable
  store is never written. Closed the deferred Stage 5 cross-zone INV4 defect:
  garden practice clears a completed factory prefix in the clone only, so a
  replayed harvest cannot hold a carrot while the factory prefix is complete.
  Wired the HUD `ObjectiveBar` to show `Luyện tập` instead of the objective in
  practice, updated the `createPractice` contract comment, and pinned durable
  object identity in the write-isolation test.
- Task 30A (`da0eb47`): added `src/game/gallery.ts` with `MVP_BADGES`,
  `badgeProgress`, `applyHang`, and `markCertificateSeen`; `advance` delegates
  `PAINTING_HUNG`. Hang requires at least one painting metadata entry, a finite
  timestamp, a trimmed 1–24 character title, and chapter ≥ gallery; it awards
  `badge.master` + `cert.maker` once, titles the newest painting, stamps
  `certificateAt`, and completes the chapter. `markCertificateSeen` is
  separate and idempotent. `galleryReadySave()` keeps the 16/4 pre-hang state;
  `completedSave()` finalises it through the same event (18 stars, 5 badges,
  `certificateAt`, complete).
- Task 30B (`c8afb2d`, fix `a3e2010`): added the gallery wall (two original
  inline SVG samples, newest player painting centred), 24-character title form,
  event-routed hang with success/confetti, five-badge achievements, dated
  certificate with one-time seen marking, and pause navigation. Gallery is
  practice-inert and closes through the shared practice exit; achievements and
  certificate return focus to the world heading. All copy lives in
  `copy.vi.ts`. The fix wave moved focus to the live status after a hang,
  scoped the sample label to the two samples, derived success from the save,
  associated the empty-title reason, memoized image reads, and added practice
  certificate isolation coverage.
- Stage 7 gate on `a3e2010`: `NODE_OPTIONS=--no-experimental-webstorage
  npm run verify` exited 0 with 720 tests in 55 files, typecheck, lint,
  coverage 99.12% statements / 97.49% branches / 100% functions / 99.82%
  lines, and the production build. `npx playwright test
  --project=chromium-hooks` exited 0 with 18/18 in 3.8 min (factory 4, gallery
  2, garden 2, school 1, studio 9). `npm run audit:assets` reported 0 errors;
  `git diff --check` was clean.
- Two-viewport acceptance: gallery pre-hang, hung/confetti, certificate, and
  achievements at 1280×720 and 1920×1080. The gallery card, primary hang and
  close actions, certificate and five badge rows are fully visible and
  readable; practice shows the exact disabled `Luyện tập — không treo`.
  Screenshots: `/tmp/opencode/stage7-shots/{1280x720,1920x1080}-{gallery-pre-hang,gallery-hung-confetti,certificate,achievements}.png`.
- Visual debt: VD-30 (gallery/achievements/certificate chrome and full-width
  hang), VD-31 (pause action hierarchy), and VD-32 (practice gallery form
  editability and the certificate's live newest-painting title) registered for
  Stage 9. Focus, live status, practice isolation and both-size reachability
  are verified and are not debt.
- Whole-stage review on `d959478..a3e2010`: READY FOR TAG, no Critical or
  Important findings. The required documentation correction (hang needs at
  least one painting, not two) is applied here. Accepted minors are recorded as
  VD-32 and in the SDD ledger; the write-isolation test is backstopped by
  durable object identity, deep equality, and a stubbed save-key write, even
  though the `setState` spy cannot observe `setSave`'s internal setter.
- Rulings: `applyHang` owns the master/certificate/date/complete hand-off;
  panels only dispatch `PAINTING_HUNG` through `applyActiveEvent`. The gallery
  fixture split keeps `galleryReadySave()` pre-hang and `completedSave()`
  event-finalised, so Stage 10's completion assertions use a real replay. The
  E2E seeds a tiny generated WebP image for the fixture painting ids; it is
  test data, not a shipped asset.
- Next: independent whole-stage review, any required fix wave, then update the
  final documentation checkpoint and create `stage-7` only after the gate and
  review are green. Nothing is merged or deleted.

## 2026-12-14 — Stage 8 3D asset and art-direction overhaul

- Recovered the verified `stage-7` checkpoint (`6746bcf`) into the isolated
  `ecocrayon-stage-8` worktree. Earlier worktrees, branches and tags were left
  intact. No gameplay, copy, save, collider, anchor, station-point, input or
  camera-ladder contract changed.
- T1 art foundation: added audited derived art tokens and shared materials,
  deterministic non-solid decor placement (bushes/flowers/stones/grass), three
  tree families, a path-strip helper, and five new project-authored generated
  descriptors. No external asset was imported. `docs/design/STAGE8-ASSET-MAP.md`
  records the replacement map and licence basis; credits/registry/audit pass.
- T2 player: replaced the box avatar with a rounded child (head, cheeks, face,
  leaf/cloud/sun silhouettes, jointed limbs, shoes, back pigment patch), idle
  breath, speed-scaled walk and a one-shot cheer driven by the pure
  `cheerSignal`. Head/face are batched; reduced motion removes bob/sway/cheer.
- T3 village: layered meadow, cobbled plaza with a cream medallion, sand paths
  with edging/stone inlays, three tree families plus instanced decor, distant
  tree line/hills, fog, body-edge fence, one tight 1024 shadow map, practical
  grounding. Path transforms are pure/tested; decor is tested against every
  route, building, anchor and tree collider.
- T4 landmarks: authored gabled school/bell tower/flag, garden picket fence and
  gate arch with raised beds/trellis/watering props, ochre factory with banded
  chimney/pipes/crates/wax sign, rose studio with rooftop easel/skylight/props,
  and a deep-green gallery with a plaza-facing sample frame, columns and bench.
  All footprints, doors, anchors and camera blockers are unchanged.
- T5 garden: authored mound/sprout/leafy/ready silhouettes, visible carrot and
  flower, 0.6 s pop, gentle sway, up-right harvest arc and reduced-motion snap.
  Pure animation curves are tested; `GARDEN_BED`/`GARDEN_CAN`/growthStage are
  unchanged.
- T6 factory: layered interior with floor runner/hazard marks, high windows,
  process band, beams/practical lights, pipes, door/awning, crates/barrels, and
  eight authored station machines. The dry gauge is a vertical station-side
  display clear of the avatar; mix/pour/pack were recomposed. All MachineFx
  timings, transient colour, prefix/collider/interaction contracts are intact.
  The factory E2E station approach now waits for the real prompt after a
  northward hold instead of relying on a final steering quadrant.
- T7 integration: added a read-only hooks-build `rendererInfo()` counter; final
  hooks-build samples report village **77 draw calls / 34,962 triangles** and
  factory **67 / 4,242**, under the 80-call warning and 150k-triangle target.
  Selected before/after evidence is committed under
  `docs/design/evidence/stage8/` (71 images, ~15 MB docs-only), including
  stage-7 before captures at the same camera positions and both-size player,
  village, garden and factory views.
- Stage 8 gate on the final code checkpoint: `NODE_OPTIONS=
  --no-experimental-webstorage npm run verify` exited 0 with 745 tests in 61
  files, typecheck, lint, coverage 99.12% statements / 97.49% branches / 100%
  functions / 99.82% lines, and the production build. Full `chromium-hooks`
  E2E passed 18/18 in 7.2 min (factory 4, gallery 2, garden 2, school 1,
  studio 9). `npm run audit:assets` reported 0 errors; `git diff --check`
  was clean. Production build: CSS 6.62 kB gzip, JS 377.01 kB gzip.
- Visual review: both sizes compared for village, five landmarks, three player
  presets, all garden stages/harvest, and the factory line/stations. Remaining
  camera/framing/HUD issues are recorded in `VISUAL-DEBT.md` for Stage 9:
  factory entry close camera (VD-19), label/HUD collisions (VD-20), mix centre
  pot occlusion (VD-22), pack-to-HUD arc (VD-23), per-station framing/richer
  particles (VD-24), plus all UI debt. VD-01–05, VD-10, VD-17, VD-21 and VD-25
  are resolved.
- Rulings: generated-only primitives were used because external assets require
  separate approval; the approved single tight 1024 shadow map was kept but
  indoor factory meshes do not cast into it; draw-call warnings were reduced by
  batching static room/station/player geometry rather than changing gameplay.
- Whole-stage review required a fix wave: the dry rack JSX had landed inside
  `useFrame` (so the dry station was empty), the factory doorway visual
  occluded the entry view, and the evidence was stale/incomplete. The dry
  rack moved into the component render with a focused component test; the door
  became a real open frame with a folded leaf; the static room/station/player
  geometry was batched to 77 village / 67 factory calls; the contact decal was
  raised above the plaza/floor; and all before/after, player, garden-stage and
  both-size factory evidence was recaptured. A focused re-review is the next
  action before the final documentation checkpoint and `stage-8` tag. Nothing
  is merged or deleted.

## 2026-12-14 — Stage 9 UI/UX and visual polish

- Recovered the verified `stage-8` checkpoint (`6b60fdd`) into the isolated
  `ecocrayon-stage-9` worktree. Earlier worktrees, branches and tags were left
  intact. No gameplay, reward, save, collider, anchor, input or camera-ladder
  change was made.
- Added a presentation-only polish layer (`src/styles/polish.css`): paper grain,
  stronger ink hierarchy, title cover recomposition, compact avatar setup, HUD
  spacing/contrast, one-primary-action pause, two-action practice choice,
  responsive school/studio/gallery/achievement/certificate panels, sticky
  primary close actions and reduced-motion overrides.
- School: desktop three-column layout, 2×2 colour targets, stacked silhouette
  choices, visible feedback and sticky close; correct/retry SFX, star burst and
  soft retry wobble, all suppressed by reduced motion.
- Studio: responsive 3:2 canvas capped by viewport height; heading, canvas,
  keyboard hint, palette/tools, status and close fit at 720p and 1080p. Clear is
  now a friendly two-step confirmation; derived palette shades use the audited
  wax tokens.
- Gallery/achievements/certificate: inline hang action, shorter responsive
  frames, practice title read-only, certificate without a mutable newest-title
  caption. Pause has one accent resume and quieter secondary actions.
- Factory: labels sit below the HUD and move inward; the two off-frame labels at
  1280 hide while all eight progress dots and the prompt remain. Added a
  reduced-motion-safe reward token that flies toward the HUD on box/badge
  hand-offs.
- Camera: reordered CameraRig before Player so the obstruction ladder resolves
  before the avatar reads `hidePlayer` (fixes the one-frame close-rung flash).
- Evidence: `docs/design/evidence/stage9/` contains 33 both-size captures of
  title, avatar, HUD, completed school (+feedback), garden, factory, reward
  hand-off, studio, gallery, achievements, certificate, pause, settings, bag,
  practice choice and the 640×360 (200%) title. The fix wave added the missing
  completed-school/garden/reward states and recaptured the 1920 factory labels.
- Gate on the final code checkpoint: `NODE_OPTIONS=--no-experimental-webstorage
  npm run verify` exited 0 with 750 tests in 63 files, typecheck, lint,
  coverage 99.12% statements / 97.49% branches / 100% functions / 99.82%
  lines, and the production build. Full `chromium-hooks` E2E passed 18/18 in
  7.0 min. `npm run audit:assets` reported 0 errors; `git diff --check` clean.
  Production build: CSS 7.94 kB gzip, JS 377.47 kB gzip (rechecked after the
  Stage 9 fix wave).
- Debt: VD-06/07/09/12/14/15/16/20/23/26–32 resolved; VD-08 (font fallback),
  VD-11 (manual screen-reader feel), VD-13 (Stage 10 reference perf), VD-18/19/
  22/24 (camera/particle contract) explicitly accepted with evidence.
- Next: independent whole-stage review, any scoped fix wave, then the final
  documentation checkpoint and `stage-9` tag; then Stage 10.


## 2026-12-14 — Stage 9 whole-stage fix wave

- Fixed the review findings: factory labels no longer collide at 1920 and the
  outer signs hide cleanly at 1280; completed school uses a footer row so the
  close never covers feedback; the school star burst is anchored to its
  feedback; studio Clear confirmation intercepts Escape, focuses the alert and
  restores focus to Clear; RewardFlight skips reduced motion, runs for 1.8 s and
  is covered by a component timer test; the certificate title has a negative
  assertion.
- Recaptured all affected evidence: completed school both sizes, school
  feedback motion, garden, factory 1280/1920, reward hand-off both sizes,
  realistic bag dates and the 640×360 title. Evidence is now 33 images; completed-school and reward captures are settled/mid-flight.
- Final fix-wave gate: 750 tests / 63 files, coverage 99.12/97.49/100/99.82,
  build CSS 7.94 kB gzip / JS 377.47 kB gzip, hooks E2E 18/18 in 7.0 min,
  audit 0, diff check clean.
- Next: scoped re-review of the fix wave, final debt/plan correction, then
  `stage-9` tag.

## 2026-12-14 — Stage 10 demo & hardening

- Added the registry-backed **Ghi công** credits screen from pause; the first
  view sets `flags.creditsSeen` through `applyActive`, later views are inert.
- Added `tests/unit/game/advanceMatrix.test.ts` (every `GameEvent` variant at a
  legal chapter and an out-of-chapter state, with an exhaustive name function).
- Added clean-save `full-journey`, `revisit`, `persistence`, `a11y-keyboard` and
  `prod-hooks` E2E specs; the new specs use closed-loop keyboard input, no
  seeded full journey, no hook mutation and no fixed gameplay waits.
- Added `scripts/check-bundle.mjs` (6 MB gzip total / 1.5 MB GLB), wired it into
  CI after the build, added the CI `e2e` job (Chromium, both projects, retries
  in CI, retained traces, report/screenshot upload), and updated README.
- Added `scripts/benchmark.mjs` and `docs/perf-report.md`; the report separates
  headless software-GL samples from the unverified reference-machine targets
  and records the 96/86 draw-call warning as accepted demo debt.
- Restored the approved badge names and the certificate name
  `Nhà sáng tạo ECOCRAYON`; added a copy regression test. Added the
  painting-metadata reload proof (images remain in `ecocrayon-paintings-v1`).
  Raised studio targets to 56 px and excluded explicit settings edits from the
  DEV practice byte-identity assertion.
- Hardened the factory E2E for the software-GL host: the door/stations use a
  real-input walk-and-press helper, the dry step waits for its timed bar, the
  factory describe timeout is 120 s, and the full journey timeout is 420 s.
- Targeted gates passed: full journey 4.0 min; factory file 4/4 in 6.9 min;
  revisit + persistence 5/5 in 3.8 min; a11y 4/4; production hooks 1/1.
  Full both-project suite, final verify, evidence, audit and tag are in progress.

### 2026-12-14 — Stage 10 full-suite fix wave

The first combined both-project run (29 tests) passed the full journey, factory,
revisit, persistence, a11y, production hooks and school specs, but the gallery,
garden and studio segment files hit their 30–60 s ceilings under the
software-GL host. The failures were harness timing, not gameplay: the gallery
door prompt was visible at the final diagnostic without a final check, and the
garden/studio helpers spent the test budget in the old prompt/tap loop.

Fix wave (no assertions weakened, no gameplay bypassed):
- `walkToPrompt` now rechecks the prompt after the final nudge and after each
  step, and returns as soon as it appears.
- Gallery and studio door entry use the real-input `walkAndInteract` helper
  already proven by the full journey and a11y specs.
- Garden quest actions use closed-loop `walkAndInteract` predicates for plant,
  three waterings and harvest; the practice path keeps prompt checks.
- Per-file ceilings: gallery 120 s, studio 120 s, garden 90 s, matching the
  software-GL host guidance used by the factory/full-journey specs.
The final both-project run is the release gate; results are appended below.

### 2026-12-14 — Stage 10 final gate

- `npm run verify`: exit 0; typecheck, lint, 757 tests in 66 files, coverage
  99.12% statements / 97.5% branches / 100% functions / 99.82% lines; production
  build CSS 8.02 kB gzip, JS 377.71 kB gzip.
- `npx playwright test`: 29/29 passed in 22.4 min across both projects
  (28 `chromium-hooks`, 1 `production`). Clean-save full journey 4.5 min;
  factory file 7.2 min on the software-GL host.
- `npm run audit:assets`: 0 errors. `npm run check:bundle`: 377.0 kB gzip total,
  no GLB. `git diff --check`: clean.
- `npm run benchmark`: 96 village / 86 factory calls, 36,818 / 4,934 triangles,
  8.7 / 9.9 software-GL FPS; explicitly not real-GPU certification.
- Stage 10 evidence: 9 captures in `docs/design/evidence/stage10/` (pause,
  credits 1280/1920/640, achievements, certificate).
- Approved copy restored; painting reload proof; studio 56 px; settings-vs-
  practice comparison; manual acceptance guide added.
- Next: final documentation commit and `stage-10` tag.

### 2026-12-14 — Stage 11A foundation fix round 1

Addressed all eight Important review findings and cheap Minors 9–14/16/17:
- Factory walls: collision and rendered slabs now share `FACTORY_WALL_RENDER_BOXES`
  (five exact wall segments); exact wall footprints, doorway clearance and
  stop/reachability tests added.
- Model audits now build independent factory camera expectations and assert every
  interaction clearance circle is free of every solid.
- Added a real practice-exit integration test proving a non-zero derived pose
  leaves `SaveState.world.positions.*.y` at 0 and durable bytes unchanged.
- Collision debug overlay is dynamically imported only in DEV/hooks builds, has a
  dev-only count legend, and is excluded from the production bundle; production
  E2E asserts `?collisionDebug=1` is ignored. Route waypoints stay deferred to
  11A.6 when the clearance graph exists.
- Debug component tests now assert descriptor counts, colours, positions and the
  player-marker frame branch.
- Step-down snaps to the highest lower surface; huge finite deltas are truncated
  to a legal substep budget; concave-corner and inside-start solver cases plus
  exact 0.30/0.3001 m and non-finite feet/body-height coverage added.
- Corrected camera/player/model authority comments and recorded that 11A.4 owns
  deriving/removing `VILLAGE_COLLIDERS` and 11B.1 owns camera model migration.
- Plan checkboxes for Tasks 11A.1–11A.3 are checked; the garden wording now says
  four walled buildings plus the fence/pillars.

Verification: `npm run typecheck`, `npm run lint`, full unit suite
(`NODE_OPTIONS=--no-experimental-webstorage`) 70 files / 806 tests; coverage
99.08% statements / 97.14% branches / 100% functions / 99.86% lines; production
Playwright project 2/2 (bundle contains no collision-debug or collisionDebug
string). Node 26 still needs the webstorage workaround for plain `npm run test`.

Fix commits: `d4469c0`, `79cd002`, `94706f2`, `da6ddcf`, `fb4bfc5`, `3741164`,
`2c4e4dd`; docs commit recorded with this entry.

### 2026-12-14 — Stage 11A.4/5 fix round 1 (C1/I1–I6)

- C1: round prop parts are now geometry-aware. `propRenderParts` uses radius on
  x/z for cylinders/cones and radii for spheres; the new `partExtents` helper
  drives containment tests. Added factory-barrel inner-wall and village-barrel
  outside-building-face audits.
- I1: added `AUTHORED_ATTACHMENTS` for all door/window trim and flower boxes,
  moved those authored parts inside the manifest, and removed the old invisible
  `factory.door.stop`. The factory doorway now has a visible closed-door
  descriptor solid, so the widened-bounds test proves the door/wall solids stop
  the body.
- I2: added `src/engine/village/doors.ts` as the single door/trigger/approach/
  step source consumed by `ZoneTrigger`, routes, descriptors and building
  components. `CLEARANCE_RADIUS`, station clearance and factory door approach
  now derive from `PLAYER_RADIUS`, station half-depth and wall thickness.
- I3: bed solids now cover the authored post/trim extents; the can solid covers
  its spout reach; the can trigger uses `GARDEN_CAN_APPROACH` like the bed.
  Routing/can staging in the garden E2E now avoids the larger solid.
- I4: measured factory negative-input E2E on base `7c5fa00` and the branch:
  both reached the final 6/8 assertion but exceeded the old 120 s ceiling
  (base ~126–132 s, branch ~126–131 s; traces on). Raised only the factory file
  ceiling to 150 s, with the comparison recorded in the spec comment; no
  assertion changed. Factory file is now 4/4.
- I5: render containment uses geometry-aware extents; exact closed-door and
  wall footprints are pinned; widened-bounds `stepPlayer` proves shell solids;
  BFS requires the exact nearest cell and free route waypoints; door approach
  test imports the real `VILLAGE_ZONE_TRIGGERS`.
- I6: plan checkboxes remain complete for 11A.4/5; 11A.6 collision/steps specs,
  before/after evidence and route-waypoint overlay are still pending.
- Minor cleanup: studio plant moved clear of the studio footprint, factory
  storage props made disjoint, threshold moved fully onto the floor, misleading
  `render: false` replaced by `{ kind: 'authored', authoredBy }`.

Verification so far: focused model/route/factory/render suites pass; full unit
suite 71 files / 841 tests with `NODE_OPTIONS=--no-experimental-webstorage`;
typecheck, lint, build, coverage (99.08% statements / 96.98% branches / 100%
functions / 99.86% lines) pass. E2E: factory 4/4, garden 2/2, persistence 4/4,
revisit 1/1. Full journey not rerun in this fix round.
- Final test commit `600816f` pins each riser's relative rise to
  `MAX_STEP_UP`, asserts the 0.32 m landing is not a direct ground step, and
  keeps the full suite at 841 tests / 71 files.

### 2026-12-14 — Stage 11A.4/5 fix round 2 (R1 + I1 open)

- R1: window attachment solids now derive from authored window y/height/frame/sill
  parts. The fixed 0.8–2.4 m slab and invisible lower lip are gone; WindowX's
  frame was pulled in to the same 0.08 m protrusion as WindowZ. Exact WindowZ and
  WindowX span/protrusion tests pin the result.
- I1: authored attachment/overhead manifests now carry world-space render parts;
  a real `AuthoredProps` consumer renders doors, windows, flower boxes, signs,
  awnings, the gallery frame and pipes. Building components no longer hold
  duplicate door/window/sign geometry. Solid bounds for attachments derive from
  `partsBounds`, so render/model misalignment is testable.
- Added/removed body-height geometry: gallery frame is a manifest solid; factory
  west pipes, door-face sun and interior pipes are overhead render entries above
  the capsule; school awning posts are raised; the locked garden gate sign is a
  locked-model solid; bed solid top matches the authored post top; door visual
  width matches its solid.
- Verification: focused worldRoutes/collision/factory/garden suites pass; full
  unit suite 71 files / 842 tests with `NODE_OPTIONS=--no-experimental-webstorage`;
  typecheck, lint, build pass; garden E2E 2/2. Factory E2E was not rerun because
  the round-2 changes do not affect factory gameplay assertions (11A.6 owns the
  full browser gate).


## 2026-12-14 — Stage 11A.6 browser collision and step evidence

- Added `tests/e2e/collision.spec.ts`, `tests/e2e/steps.spec.ts` and the frame-accurate `helpers/collision.ts`; both are in the `chromium-hooks` testMatch.
- Real keyboard/mouse routes now prove locked-gate, garden can/bed/fence, factory exterior crate, factory walls/corner/station/door, studio bench/planter, gallery bench/corner, published door routes, five door step stacks, and the factory threshold.
- Derived `playerPosition().y` is exposed read-only; durable save positions remain y=0.
- Collision debug overlay now renders cyan route waypoints from `VILLAGE_ROUTE_PATHS`/`FACTORY_ROUTE_PATHS`.
- `CAPTURE_EVIDENCE=1` produced E02/E04/E05/E09/E10/E12 after images at 1280×720 and 1920×1080; supplied human screenshots are the before set.
- Results: 13/13 new browser tests passed; full unit suite 71 files / 842 tests passed with `NODE_OPTIONS=--no-experimental-webstorage`; typecheck, lint and build passed.
- Software-GL note: the collision/steps specs run with `trace: off` because trace capture races context teardown on this host. The factory file retains its evidence-based 150 s ceiling.
- Next: independent 11A.6 review, then 11B camera.

## 2026-12-14 — Stage 11A.6 follow-up hardening

- Added console-error assertions to both new browser specs, split the published-route proof into school and factory route walks, and added a unit parity test for the serialized distance oracle.
- Shared the engine's `PLAYER_RADIUS`, `PLAYER_HEIGHT`, and `BODY_FOOT_EPSILON` with the recorder; `walkTo` now clears stale movement keys and reports yaw/focus on timeout.
- Reframed E02 and E04 after shots with a real mouse orbit; added review-scaled 1280×720 and 1920×1080 pairs for the supplied human `before` screenshots.
- Results on HEAD: new specs 14/14 passed; unit suite 72 files / 843 tests passed with `NODE_OPTIONS=--no-experimental-webstorage`; typecheck and lint passed. Garden (2/2) and factory (4/4) passed earlier on this branch; a later combined rerun on the degraded software-GL host hit intermittent movement stalls and timeouts, and full-journey still stalls in the walk helper near the garden gate.
- No gameplay code changed in this follow-up. Existing helper navigation flakiness remains a follow-up concern; browser specs use `trace: off` because trace capture races software-GL teardown on this host.

## 2026-12-14 — Stage 11A exit gate

- Independent A6 review findings addressed: `testMatch` anchored to `.spec.ts` (Playwright collection now lists 42 tests), console/page-error guards, route/debug coverage, shared engine constants + parity test, locked-gate contact, model-derived risers, wall-slide, before/after evidence pairs with explicit same-pose recapture waiver.
- Added the north-side garden dogleg to `VILLAGE_ROUTE_PATHS` and staged older E2E approach points around the new solid props/steps. `walkTo` timeout raised to 60 s for software-GL simulation headroom; factory/full-journey ceilings are evidence-based. No assertions weakened.
- Final 11A results: collision+steps 14/14 (6.2 min); factory 4/4, garden 2/2, full journey 1/1 (12.9 min combined); unit 72 files / 843 tests; `NODE_OPTIONS=--no-experimental-webstorage npm run verify` (coverage 99.09% statements, build); asset audit 0; typecheck/lint pass.
- Stage 11A verified. Next: 11B camera.

## 2026-12-14 — Stage 11B camera overhaul

- Camera blockers now project `WorldModel.cameraVolumes` plus camera-flagged solids; factory ceiling and keep-inside room volume are included.
- `CameraRig` uses a 3-ray finite-radius sweep (0.20 radius + 0.10 clearance), keeps the factory camera inside the room volume, hides the avatar below 1.8 m, and publishes read-only camera position/distance/mode for tests.
- Added `cameraVolume.ts`, unit enclosure grid (`cameraEnclosure.test.ts`, `cameraVolume.test.ts`), and `tests/e2e/camera.spec.ts` (continuous 360° orbit + representative positions/pitch extremes).
- Unit suite: 74 files / 847 tests (in progress); camera E2E 2/2 passed in 1.9 min; typecheck/lint pass.
- Next: commit 11B and proceed to 11C geometry.

## 2026-12-14 — Stage 11C geometry corrections

- School: added closed triangular gable ends (`Gable.tsx`), plaster soffit under the eaves, and kept the ridge/fascia; the attic no longer shows sky.
- Factory: added an opaque timber ceiling with beams and frosted skylight panels (`FactoryCeiling.tsx`), raised the exterior wall/roof deck to match the 4 m interior, and moved vents/belts clear of the roof plane. Camera ceiling blocker and room volume match the visible shell.
- Unit suite: 74 files / 847 tests passed; typecheck and lint passed. Geometry evidence capture continues with the 11H evidence pass.
- Next: 11D School UX.

## 2026-12-14 — Stage 11D School learning experience

- Replaced the three-column overview with one sequential lesson at a time, 1/3–3/3 progress dots, large carrot illustration/outline, short Vietnamese instructions and a completion stamp.
- Lesson 1 keeps pronunciation audio (hidden when unsupported); lesson 2 is direct colour-click fill (no lift/drop); lesson 3 uses unlabelled large silhouettes with accessible `aria-label`s.
- Added `CarrotArt`, new copy keys, `currentLessonIndex`, and stage11 school layout CSS.
- Updated school shell/unit and journey E2E tests; unit suite 74 files / 847 tests passed; journey-school E2E 1/1 (21.9s); typecheck/lint pass.
- Next: 11E factory contextual labels/tracker.

## 2026-12-14 — Stage 11E Factory contextual guidance

- Removed all persistent Drei Html station labels; stations now carry only a compact 3D accent ring (current larger/emissive; completed/upcoming smaller).
- Replaced bottom dots with a left contextual eight-row process rail: number, station name, done/current/upcoming state, current education line, `x/8 bước`, `aria-current="step"` and one polite live region.
- Updated factory progress/Station unit tests; full unit suite 74 files / 847 tests passed; typecheck/lint pass.
- Next: 11F studio workspace.

## 2026-12-14 — Stage 11F Art Studio workspace

- Reworked the studio into a two-column workspace: large responsive 3:2 canvas (target 640×427 at 720p, 900×600 at 1080p), 18 rem tool rail, and pinned footer save/close actions.
- Tools grouped into Màu sáp (4×2 labelled swatches with selected check), Cỡ cọ (visual dots + labels), and Công cụ (eraser/undo/clear). Eraser has explicit active copy; clear confirmation and save status remain.
- Logical 900×600 canvas, stroke model, undo, WebP/duplicate/blank protection and practice isolation untouched.
- Studio unit tests 10/10; typecheck/lint pass.
- Next: 11G gallery.

## 2026-12-14 — Stage 11G Art Gallery exhibition and visitor mode

- Rebuilt the gallery panel as a warm exhibition wall: dominant player frame with ribbon/plaque, smaller framed samples, compact form/actions, completion status.
- Completed gallery revisits now open the normal read-only gallery directly with `Tham quan phòng tranh`; no gallery practice clone or hang form. Other zones keep practice semantics.
- Updated gallery/interact/ZoneTrigger copy paths and unit tests; full unit suite 74 files / 847 tests passed; typecheck/lint pass.
- Next: 11H overall visual refinement and final evidence/verification.

## 2026-12-15 — Stage 11H visual refinement, review fixes and release candidate

- H1: refined child silhouette/appearance (warm skin/hair tokens, face with highlights/brows/nose, leaf/cloud/sun hats, sleeves/bare forearms, apron straps/crayon pocket, back pigment patch, rounded shoes with visible soles) and grounded distance-aware walk/idle/turn/cheer via pure `src/engine/player/motion.ts`; reduced motion snaps; `PLAYER_HEAD_HEIGHT`/presets preserved.
- H2: calmer audited ground tokens, warmer key/fill/shadow tuning, fuller varied canopies; visible window glass/crossbars and panelled doors; school gable oculus/corner/fascia trim; factory string course/pilasters/downpipes and wall head above the exit door closing the sky hole; studio fascia/wax pennants; gallery lintel/frieze/storybook mural; garden pitched arbor/vines/signpost; code-generated copy-key signboards (`LỚP HỌC`, `KHU VƯỜN`, `XƯỞNG BÚT MÀU`, `XƯỞNG VẼ`, `PHÒNG TRANH`). No collision, anchor or gameplay-model behavior edits (render-only door-head box added to the factory wall renderer).
- H3: dominant sun-paper objective, connected 56 px toolbar, quieter map/controls/player card; original station glyphs in rail/prompts, eraser/bin/speaker icons; classroom-board school header; school targets ≥64/≥160 px, wrong-colour retry beat + reduced-motion snap + happy face, focus moved to new lesson/completion with visible ring; easel-framed studio with 18/19 rem rail and 900×600 canvas at 1920; exhibition-wall gallery.
- Runtime warnings: fixed `PCFSoftShadowMap` removal warning with `shadows="percentage"`; fixed `MachineFx` key warning root cause in the test jsx-dev mock with zero-console-error assertion; remaining `THREE.Clock` deprecation is upstream R3F 9.8.2 vs three r187.
- Evidence: production `scripts/stage11-evidence.mjs` captures E01/E03/E06/E07/E08/E11/E13/E14, landmarks/player sets and E07/H1 sequences cleanly; collision/steps E2E recaptured E02/E04/E05/E09/E10/E12 with `CAPTURE_EVIDENCE=1` from the final build. Independent audit found Critical factory sky hole + Important gallery bar, school, studio, evidence and doc issues; all were addressed.
- Unit/integration: 78 files / 857 tests passed (`NODE_OPTIONS=--no-experimental-webstorage npm run verify`); typecheck/lint/coverage/build pass; coverage 99.09/96.82/100/99.86; production build JS 385.94 kB / CSS 10.67 kB gzip; asset audit 0 errors; bundle 387.6 kB gzip; benchmark 108 village / 101 factory draw calls (software GL, warning recorded); diff check clean.
- Focused E2E: studio 10/10 (including new both-size canvas/rail/footer fit test), persistence 4/4, journey-school 1/1, revisit 1/1, collision+steps 14/14 (capture run).
- Final gates on final source: `npm run verify` 78 files / 857 tests, coverage 99.09/96.82/100/99.86, production JS 385.94 kB / CSS 10.67 kB gzip; full Playwright 47/47 passed in 28.2 min (45 chromium-hooks + 2 production); evidence script 15 production sessions cleanly after final build; `npm run audit:assets` 0 errors; `npm run check:bundle` 387.6 kB gzip; `git diff --check` clean; benchmark 108 village / 101 factory draw calls (software GL, over-80 warning recorded; hooks 393.0 kB / production 387.6 kB gzip).
- Independent audit + fix round completed: C1 factory sky hole closed (render-only wall head), gallery doorway bar removed, school target/retry/focus fixed, studio 1920 900×600/19 rem rail, evidence refreshed/framing/fixture/naming fixed, persistence/revisit routes staged; re-check confirmed no remaining Critical/Important. Human aesthetic sign-off and real-GPU certification remain pending.

## 2026-12-15 — Stage 11 post-RC human-acceptance fix round

- Resolved only the six reported human-acceptance issue groups while preserving save schema v1, painting storage key, rewards/practice invariants, collision alignment, no new dependencies/assets/fonts, and copy-key-only Vietnamese content:
  1. Character body continuity, hair, idle/walk: added shared `src/engine/player/rig.ts` proportions (pelvis/shorts/belt overlap, torso hem/neck, refined limbs/shoes) and full hair shell/fringe/temple/side tufts under all hats; motion/presets/collision capsule preserved.
  2. School roof/gable holes and rear protrusion: new `schoolRoof.ts` Z-ridge slabs derived from gable slopes, eave/gable overhang, ridge cap, centered bell tower, roof-anchored flagpole, layered oculus (`SCHOOL_OCULUS`), widened classroom band clear of corner boards; old mismatched slabs/eaves/soffit removed.
  3. Garden signpost/typography: slim inset post ending at board bottom, removed protruding leaf box, Vietnamese-capable heavy fallback stack, exact-aspect `signCanvasWidth`, larger display lettering/spacing, arch foliage clear of board.
  4. Factory/barrel/building-corner/studio-door edge flicker: split door frame/recessed leaf/raised panels/handle, staggered window glass/mullions, inset barrel body under proud hoops/rims, seated parapets/abutted corners (`factoryRoof.ts`), full-depth string-course corners/proud pilasters (`factoryTrim.ts`), full-height gallery frame posts with inset bars, lowered lintel, render-only factory door-head start at 2.45 m. Original solids/bounds unchanged.
  5. Studio readability/layout: 19 rem rail at both target sizes, larger/bolder group/swatch/brush/action/hint/status type, canvas/footers still fit at 720p and 1080p.
  6. Restart/New Game: Title keeps Continue primary and adds `Chơi ván mới`; New Game and confirmed Settings restart route through prefilled `AvatarSetup`; submit commits fresh save via `restartAdventure` + `resetWorld`, preserves settings, clears progress/paintings; Back/Quay lại preserves old save and paintings. No SaveState field added; map visibility/session request kept ephemeral.
- Evidence: preserved baseline build of `2785249` produced `before/postrc/` (42 PNGs); final production capture refreshed `after/` plus `after/postrc/` (72 PNGs total: 48 stills + 24 sequence frames across 1280×720/1920×1080, including 6-frame real-drag factory and studio-door orbits). Capture completed cleanly (`captured 32 page sessions cleanly`).
- Independent review: no Critical issues, no functional/invariant defects. One Important (evidence/docs readiness) closed by completed capture and reconciliation; four Minor fixed (gallery frame corners, signboard aspect, school oculus overlap, manual step-2/Back-flow wording).
- Final local verification on current source:
  - `NODE_OPTIONS=--no-experimental-webstorage npm run verify`: typecheck, lint, 80 files / 875 tests, coverage 99.1% statements / 96.83% branches / 100% functions / 99.86% lines, production build JS 387.55 kB gzip / CSS 10.78 kB gzip.
  - Full Playwright: 48/48 passed in 13.8 min (46 chromium-hooks + 2 production) with `ECOCRAYON_CHROMIUM_CHANNEL=chromium CAPTURE_EVIDENCE=1 npx playwright test --reporter=list --trace off`; `test-results/.last-run.json` passed; no source/test/config edits after the run.
  - Focused gates also passed: Studio 10/10 (3.8 min); persistence 5/5 + garden 2/2 + journey-school 1/1 combined 8/8 (2.6 min); collision/steps targeted route checks passed.
  - `npm run audit:assets`: `ok: 0 errors`; `npm run check:bundle`: 389.3 kB gzip (max 6 MB); `git diff --check`: clean.
  - `npm run benchmark`: regenerated `docs/perf-report.md`: software-GL village 106 draw calls / 47,326 triangles, factory 101 / 7,970; hooks 394.7 kB gzip, production 389.3 kB gzip. FPS sample (1.2 / 2.1) was under heavy unrelated host CPU load (load average ~27) and is not meaningful; over-80 draw-call warning recorded, not real-GPU certification.
- Local commit created on `ecocrayon-stage-11`; original `stage-11` tag preserved at `2785249`; history not rewritten; Draft PR #1 remains open/unmerged. GitHub Actions remains enabled (`enabled: true`, CI active) with monthly quota nearly exhausted, so push/PR update was withheld to avoid triggering automatic CI; no workflows triggered/edited, no billing changes.
- Blocker: none for local handoff. Next: human aesthetic acceptance at 1280×720 and 1920×1080 (`docs/MANUAL-ACCEPTANCE.md` §3/§8), reference-machine real-GPU certification (§5), and push/update Draft PR #1 when Actions quota allows.

## 2026-12-15 — Stage 12: Step Into the Cover (release candidate)

- **Recovery/baseline:** Work stayed in the existing `ecocrayon-stage-11` worktree (branch `ecocrayon-stage-11`, baseline `b41e667`; `stage-11` tag preserved at `2785249`). Approved design/checklist and the eight human screenshots were committed at `626c777` before production edits. No master-worktree or session-log files were touched.
- **WP1 geometry:** Confirmed pilaster/dado coplanar faces at `z = -hd - 0.04`; rebuilt shaft/capital above the dado with real relief and full-shell coplanar regression. School roof/steps/collision untouched.
- **WP2 world foundation:** Neutral tone mapping; scene-specific village/factory light rigs; gradient sky dome + two-tone instanced clouds; short blue-tinted fog, colored hills, vertex-painted meadow, rounded instanced canopies/bushes/poplars. HUD secondary cards/control row compacted; avatar badges redrawn; Nunito Vietnamese self-hosted/registered.
- **WP3 characters:** Sculpted vertex-coloured BufferGeometry system with one mesh per rigid joint; prototype-first leaf avatar refined before cloud/sun. No external mesh assets/GLB/dependencies. Preserved rig anchors (`headY 1.21`), collision envelope and movement timing.
- **WP4 signs:** `fitSignText` measures actual ink bounds/diacritics, centres on ink width and redraws after font readiness; all five landmark signs fit with padding; OFL Nunito subsets vendored with license/registry/credits/audit (`OFL-1.1` allowed).
- **WP5 Studio dialog:** Centered viewport-fixed paper `alertdialog`, safe focused Hủy, distinct Xóa hẳn, inert workspace, focus trap/return, capture-level Escape cancel, scrim keeps focus; no layout shift; existing clear/undo/practice/save semantics preserved. E2E covers 1280×720, 1366×768, 1920×1080 and 640×360 (200%-zoom-equivalent).
- **WP6 mouse-look:** Missing preference resolves free-look, stored drag preserved; one-shot trusted entry intent + canvas-ready readiness; explicit click capture; Escape-native unlock guard (no Pause/recapture); releases for panels/map/blur/visibility/mode/world; unsupported/failed drag fallback. Fixed R3F Canvas separate-root timing via `onCameraReady`; deferred entry attempt by one microtask for React StrictMode. Production controls evidence (`after/controls/capture-log.json`) records actual `pointerLockElement === CANVAS` on Continue, Escape release with no Pause, idle prompt, Settings free-look without save mutation.
- **WP7 cohesion + budget pass:** Brighter storybook world/HUD and Factory interior; internal review then led to LOD/shadow optimization: avatar ≤10k tris each (asserted), cloud clusters/puffs/segments reduced, terrain/hills/poplars simplified, torso-only avatar shadow. Final benchmark: **village 97 calls / 58,772 tris**, **Factory 98 / 7,474**, production transfer **489.1 kB gzip** (JS 389.4 + CSS 11.7 + Nunito 85.8 + OFL 1.9 + HTML 0.3), audit 0 errors.
- **Evidence:** Human before set preserved; pre-LOD `after/` stills labeled historical; final-build refresh under `after/final/` (world/landmarks/Factory interior, gameplay/close avatars, signs, reported corner, Studio dialog), refreshed motion strips and production controls log; contact sheets composed.
- **Review:** One independent integrated review: no Critical; Important budget/StrictMode/reduced-motion/zoom coverage/handoff-overclaim findings and two Minor findings (avatar 1.7 m envelope, sign ink-centre math) all fixed with tests/evidence; details in `docs/STAGE-12-REPORT.md`.
- **E2E stabilization:** Full suite initially exposed test-harness (not gameplay) issues: `driveToward` could read the pre-first-frame SPAWN pose after Continue before hydrated pose publication; fixed by waiting for first published `cameraPosition().y` (cameraDistance is legitimately 0 at obstructed doors). A manual preview server on 4173 had been reused by Playwright and was killed before final runs. `walkAndInteract` approach became distance/stall-based rather than a fixed 20-frame burst now that rendering is faster; factory station helpers return to a clear lane; practice watering presses wait a frame between distinct E edges; seedSave returns the seeded state for durable-snapshot comparisons. No collision/step/camera/gameplay rules changed.
- **Final verification (final source/test revision):** `NODE_OPTIONS=--no-experimental-webstorage npm run verify` exit 0 — 82 files / **891 tests**, coverage 99.1/96.85/100/99.86, production build pass; focused factory step test 5/5 repeats, whole steps group 8/8 repeats; full Playwright **53/53 passed in 9.5 min** (51 chromium-hooks + 2 production) on fresh servers; audit 0 errors; bundle check 489.1 kB gzip; `git diff --check` clean. Final local commit/tag and remote/Actions status are recorded in `docs/STAGE-12-REPORT.md` §11.
- **Pending:** human aesthetic acceptance, real-GPU performance certification, and push/PR update only if repository Actions status permits under the CI cost policy.

## 2026-12-15/16 — Stage 12 RC2 post-human-acceptance visual fix pass

- **Scope/baseline:** Resumed on `ecocrayon-stage-11` from `stage-12-rc1` (`c871110`), preserving `stage-11` (`2785249`). Treated the new human findings as blocking visual issues; did not reopen gameplay, save schema, collision/steps, pointer-lock/camera behavior, signboards, Factory anti-glitch fix or Studio clear dialog. Work stayed in the existing `ecocrayon-stage-11` worktree.
- **Primary human references:** Copied the four new screenshots to `docs/design/evidence/stage12/before/rc2/human/` and captured matched pre-RC2 build evidence from preserved `c871110` `dist/` into `before/rc2/build/` (32 images, 14 sessions, 0 console warnings/errors).
- **Character root cause and fixes:** Descending-ring `loftGeometry` calls (arms, cuffs, elbows/hands, shorts legs, shins, socks) were inward-facing, creating hollow/see-through limbs and false seams; `loftGeometry` now auto-orients closed volumes by signed volume, with a regression test asserting positive outward volume for every limb/joint. Rebuilt arm sleeves/rolled cuffs/continuous elbow-to-mitten limbs, rounded shorts hems, cleaner rolled socks and wider boot collars; recentred extruded boots under each leg (was shifted ~+0.07 m sideways), tapered the shaft, palette toe caps, boot-shade collars; new shoe-centre regression test. Hair: leaf swept fringe/short temple/nape tufts; cloud 12 larger fused curls; sun continuous chin-length bob shell + side-swept fringe + temple strands. Slimmer bib/pockets, fabric neckerchief tails, sun front-left pouch replaced arm-overlapping hip blob. Preserved rig anchors/envelope and ≤10k tris/avatar.
- **Avatar setup previews:** Added engine `CharacterPreview` (same geometry/material, studio portrait lighting/camera, `frameloop="demand"`) composed into `AvatarSetup` via app-level `renderPreview` slot (UI→engine boundary preserved). Pastel sun/hill cards with live 3D portraits replace flat icons; native radios/focus/selected check and HUD `AvatarBadge` retained; shell test asserts distinct preview canvases.
- **Environment:** New `canopyGeometry.ts` smooth vertex-coloured geometries (4-lobe broadleaf, 3-tier lathe firs, teardrop lathe poplars, 2-lobe bushes) with baked top-light gradients, per-tree colour/rotation variation, collision spots unchanged; School/Studio sage louver shutters, Factory blue shutters + sun/wax medallion, Garden arch plinths/cream collars/lintel. Canopy reduction after first benchmark (village 60,640 >60k) brought village to 58,680 while keeping visual improvement.
- **HUD:** Stats+actions unified into one translucent paper panel; quiet location pill/player/minimap; lighter objective ribbon; compact but readable controls reminder; restyled Factory rail. All labels/live regions and 56 px interactive targets preserved; focus outlines unclipped (`hud-pocket` no overflow hidden).
- **Evidence:** Final RC2 production captures in `after/rc2/` (32 images, 14 sessions, 0 warnings/errors); `after/rc2/characters/sequences/` (18 walk/run frames, 0 warnings/errors; plaza-offset spawn keeps run frames unobstructed); before/after contact sheets for setup/HUD/world/all avatars + motion montage via `scripts/stage12-rc2-contact-sheets.py`. Updated evidence README/report/art-direction/design-system/visual-debt/manual acceptance/checklist; RC1 evidence clearly labeled historical.
- **Verification (final source):**
  - `NODE_OPTIONS=--no-experimental-webstorage npm run verify`: exit 0 — **83 files / 894 tests**, coverage **99.1% statements / 96.85% branches / 100% functions / 99.86% lines**, typecheck/lint/build pass; build JS `index-yj6QR4Dm.js` 400.67 kB gzip (1424.97 raw), CSS `index-uR7OPvBA.css` 13.41 kB gzip (74.32 raw).
  - Targeted Playwright fresh servers: **10/10 chromium-hooks in 2.1 min** (5 persistence incl. avatar reset/New Game, 4 look-controls lifecycle, 1 clean-start full journey) + **2/2 production** (6.2 s). No fixed gameplay sleeps/shortcuts added.
  - `npm run audit:assets`: `ok: 0 errors`; `npm run check:bundle`: **492.4 kB gzip** (JS 391.3 + CSS 13.1 + Nunito 85.8 + OFL 1.9 + HTML 0.3); `git diff --check` clean.
  - `npm run benchmark` (`docs/perf-report.md` regenerated): **Village 97 draw calls / 58,680 tris** (28/4.0s, 6.9 software-GL FPS sample); **Factory 98 / 7,474** (48/4.1s, 11.7 sample). Approved ≤60k/≤15k targets met; >80 draw-call warning remains documented debt; not real-GPU certification.
- **Checkpoint/remote:** Final RC2 changes committed as `fix: polish stage 12 characters, environment and HUD`; successor tag `stage-12-rc2` created preserving `stage-12-rc1` at `c871110` and `stage-11` at `2785249`. Read-only Actions API returned `enabled:false` before pushing, so branch and new tag synced to `origin/ecocrayon-stage-11` without triggering CI, and Draft PR #1 received an RC2 comment; `main` untouched.
- **Pending / limits:** Human aesthetic acceptance at 1280×720 and 1920×1080 and reference-machine real-GPU FPS/frame-time/heap certification remain pending. Residual artistic limits: rigid garment-overlap joints (no skin/cloth/foot IK), strict-profile eye protrusion, smooth sun bob shell, stylized fused cloud curls and code-generated storybook trees/buildings. No Stage 13 work started; Stage 12 not claimed finally accepted.

## 2026-12-16 — Stage 12 RC2 handoff, cross-platform audit and merge to main

- **Authorization:** The project owner manually reviewed Stage 12 RC2, accepted the game as satisfactory for project handoff, and explicitly authorized integrating the completed implementation into `main` and pushing to GitHub while preserving all commits, branches, worktrees and historical release tags. No graphics/gameplay/stage work was reopened.
- **State reviewed:** branch `ecocrayon-stage-11` at `45f92a5` (tag `stage-12-rc2`, `origin/ecocrayon-stage-11` synced); `stage-12-rc1` (`c871110`), `stage-11` (`2785249`), all Stage 1–10 branches/worktrees and tags preserved; Draft PR #1 inspected (open, draft, base `main`, head `ecocrayon-stage-11`, mergeable/clean, no branch protection); repository default branch `main`; GitHub Actions permissions `enabled:false` confirmed read-only before pushing.
- **README/docs:** Replaced the outdated English root `README.md` with a Vietnamese primary handoff README covering introduction/educational objectives, latest RC2 screenshots, features and 5-zone + 8-step progression, tech stack, supported Node `engines` (`^20 || ^22 || >=24`), Windows PowerShell/Linux/macOS installation, dev/build/preview commands, controls, localStorage save behavior, installation/WebGL troubleshooting, asset licensing/credits, known limitations, and verification; kept dev-only tooling separated and explicitly noted ordinary users do not need OpenCode/AI/API keys/MCP/agent skills/Python/Blender/backend/database. Recorded owner handoff approval in `docs/MANUAL-ACCEPTANCE.md` and `docs/STAGE-12-REPORT.md`. README image paths all tracked.
- **Cross-platform audit/fixes:** Removed Linux-only `VAR=1 npm ...` prefixes from `playwright.config.ts` by passing `VITE_TEST_HOOKS` via Playwright `webServer.env`; added `tests/setup.ts` in-memory `Storage` for jsdom on Node 24+ where experimental WebStorage shadowed jsdom `localStorage`, wired via `vite.config.ts` `setupFiles` so `npm run verify` works without `NODE_OPTIONS` on Windows/Linux/macOS; updated `scripts/benchmark.mjs` to invoke npm through `process.execPath` + `npm_execpath` with Windows `npm.cmd` fallback. Audited tracked non-historical files for absolute dev paths/Linux-only env syntax/case issues: none in runtime/install paths; package-lock includes win32/darwin/linux native optional packages. Windows/macOS commands were audited but not directly executed (verification host is Linux).
- **Final verification (working tree on Node.js 26.15.0, Linux):**
  - `npm run verify` (no NODE_OPTIONS): typecheck, lint, **83 files / 894 tests**, coverage **99.1% statements / 96.85% branches / 100% functions / 99.86% lines**, production build pass (JS `index-yj6QR4Dm.js` 400.67 kB gzip / CSS `index-uR7OPvBA.css` 13.41 kB gzip).
  - Complete Playwright suite once against final source, fresh servers: **53/53 passed in 9.5 min** (51 `chromium-hooks` + 2 `production`), including clean-start full journey, persistence/reset/New Game, school/garden/factory/studio/gallery, collision/steps/camera, accessibility, look-controls and production test-hook isolation.
  - `npm run benchmark` (with cross-platform npm spawn helper): village **97 draw calls / 58,680 triangles**, Factory **98 / 7,474**; `docs/perf-report.md` regenerated (software-GL samples only). `npm run check:bundle`: **492.4 kB gzip** (limit 6 MB). `npm run audit:assets`: **0 errors**. `git diff --check`: clean.
- **Integration:** Final documentation/compatibility changes committed on `ecocrayon-stage-11`; branch pushed without force-push; PR #1 retitled/updated for RC2 handoff, marked ready for review and merged into `main` with a merge commit (no squash/rebase, branch retained); remote `main` verified to contain the reviewed implementation, default branch confirmed `main`, existing tags/branches/worktrees preserved. Fresh clone from `main` verified for clean `npm ci`, production build and preview smoke. Exact merge commit hash is recorded in the final handoff report.
- **Remaining limits:** No automatic reference-machine GPU FPS/frame-time/heap certification; software-GL benchmark samples only; desktop-oriented keyboard/mouse experience; local-only save with max 2 WebP paintings; stylized rigid-rig/storybook art and draw calls above the 80-call warning; Windows/macOS not directly tested on those OSes; no source-code open-source license file (asset licensing recorded separately; Nunito OFL 1.1; project-owned descriptors internal designation only).
